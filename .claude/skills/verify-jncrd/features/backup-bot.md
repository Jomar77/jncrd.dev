# Backup bot

When the API cannot be reached at all, the chat switches to a local keyword-matching backup bot: no sign-in, no question limit, a `Backup bot` badge. A 429 or 5xx is not "down": the real chat stays and shows a busy notice.

## Sub-features

- `backup-switch` switches to the backup bot when the startup health check gets no answer.
- `backup-answer` answers from the local bot with `No question limit`.
- `backup-busy` keeps the real chat and shows `The assistant is busy, try again shortly.` on 429/5xx.

## How to get to it (user POV)

- Open `/` while the API is down, accept consent, and type a question.

## Driving it with verify.sh

Preconditions:

- Stack launched; then stop only the API: `kill $(cat /tmp/verify-jncrd-state/api.pid)` (web and db keep running).

- **Switch.** Copy `scripts/drive-chat.mjs` to a new drive that keeps the webdriver override, opens `/`, clicks `Accept and continue`, and waits for text `Backup bot` and `No question limit`. The email form must not appear.
- **Answer.** Fill `Ask me anything about Jomar's resume...` with `What are your skills?`, click `Send message`; a reply bubble appears with no network call to `/api/chat/ask` (assert from the response log).
- **Busy (no API change needed).** With the API running, the repo's `frontend/tests/e2e/chat.spec.js` covers 429/503 with mocked routes; against the real API a 503 shows up after the daily budget is spent, which needs a real key.
- **Restore.** `verify.sh cleanup && verify.sh launch`.

## Gotchas

- The switch happens only on a network failure; the API answering 5xx keeps the real chat.
- Without the webdriver override the health check never runs and the page shows the email form even with the API down; the first `Send OTP` then fails over to the backup bot instead.
- `VITE_USE_BACKUP_BOT=true` forces backup mode at build time; launch does not set it.
