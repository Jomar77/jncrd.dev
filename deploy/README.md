# Deploying the jncrd.dev API on the homelab box

The frontend deploys to Vercel from `cd.yml`. The API and its Postgres run on
the box from `deploy/compose.prod.yml`, applied by hand. Nothing in CI touches
the box.

## First time: move the running stack onto this file

The running stack lives in `~/stacks/jncrd`, outside git. These steps check that
this file describes the same stack before anything is restarted. Run every
command here from your clone of this repo on the box.

1. Fill in the env file from the running stack:

   ```sh
   git pull
   cp deploy/.env.example deploy/.env && chmod 600 deploy/.env
   docker ps --format '{{.Names}}\t{{.Image}}' | grep -i jncrd   # API_CONTAINER, DB_CONTAINER, DB_IMAGE
   docker inspect --format '{{range .Mounts}}{{.Name}} {{.Destination}}{{"\n"}}{{end}}' <DB_CONTAINER>
                                                                  # PGDATA_VOLUME and PGDATA_MOUNT
   docker stats --no-stream $(docker ps -q --filter name=jncrd)   # set the limits ~1.5x of today's use
   ```

   Copy the secrets across from `~/stacks/jncrd/.env` (or wherever the running
   compose reads them) and set `API_TAG` to `git rev-parse --short HEAD`.

2. Compare the two stacks. Only the hardening lines should differ (`read_only`,
   `tmpfs`, `cap_drop`, `cap_add`, `security_opt`, `mem_limit`, `logging`):

   ```sh
   # config prints every secret, so diff it straight away and write no files
   diff <(cd ~/stacks/jncrd && docker compose config) \
        <(docker compose -f deploy/compose.prod.yml config)
   ```

   If the volume, its mount path, the networks, the image or the environment
   differ, fix `deploy/.env` first. Anything that `.env` can't change, fix in a
   PR to `compose.prod.yml`. The volume is `external`, so a wrong name stops compose instead of
   starting an empty database.

3. Take a fresh backup, then swap over:

   ```sh
   pg-backup.sh                  # run the nightly backup now, however it's set up
   (cd ~/stacks/jncrd && docker compose down)      # keeps the volume
   docker compose -f deploy/compose.prod.yml up -d --build
   ```

4. Check it, as in "After a deploy" below. If the API won't start read-only,
   `docker logs` names the path it tried to write; add it as a `tmpfs` and say
   which in a PR. To go back: `docker compose -f deploy/compose.prod.yml down`,
   then `(cd ~/stacks/jncrd && docker compose up -d)`.

## Deploying a new version

```sh
git pull                                  # read-only deploy key
sed -i "s/^API_TAG=.*/API_TAG=$(git rev-parse --short HEAD)/" deploy/.env
docker compose -f deploy/compose.prod.yml up -d --build api
```

Migrations run when the API starts (Alembic, `backend/main.py`).

## After a deploy

```sh
docker compose -f deploy/compose.prod.yml ps        # both healthy
docker compose -f deploy/compose.prod.yml exec api python -c \
  "import urllib.request as u; print(u.urlopen('http://localhost:8000/api/health/ready').read().decode())"
```

Readiness checks the database, the vector store and that resume chunks are
loaded. The Uptime Kuma monitor for the API should stay green.

## Backups and restore

The nightly `pg-backup.sh` on the box should dump this database. Check that it
names `DB_CONTAINER` and `POSTGRES_DB` from `deploy/.env`, since the first-time
swap keeps the container name the same.

To restore a dump made with `pg_dump -Fc`:

```sh
docker compose -f deploy/compose.prod.yml stop api
docker compose -f deploy/compose.prod.yml exec -T db \
  sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists' < /path/to/jncrd.dump
docker compose -f deploy/compose.prod.yml start api
```

Then check readiness as above. If the dump is plain SQL, use
`psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"` in the same `sh -c` instead.
