from fastapi import Request
from slowapi import Limiter
from slowapi.util import get_remote_address


def client_ip(request: Request) -> str:
    """The visitor's address as Cloudflare saw it.

    Behind cloudflared every request comes from the tunnel container, so the
    socket address would put all visitors in one bucket. CF-Connecting-IP can
    be forged by anyone who reaches the API directly, so the API must not
    publish a host port in production.
    """
    return request.headers.get("cf-connecting-ip") or get_remote_address(request)


limiter = Limiter(key_func=client_ip)
