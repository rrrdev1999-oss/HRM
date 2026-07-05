"""
Minimal pure-ASGI reverse proxy. NOT FastAPI/Django/Flask.
This exists ONLY because the supervisor config is read-only and hardcoded
to uvicorn server:app. All real backend logic lives in Next.js
(TypeScript Route Handlers + Server Actions) at http://localhost:3000/api.
"""
import os
import httpx

# Ensure Postgres is up before Next.js needs it
os.system("/app/bootstrap-pg.sh")

TARGET = "http://localhost:3000"
_client = httpx.AsyncClient(timeout=60.0, follow_redirects=False)


async def app(scope, receive, send):
    if scope["type"] != "http":
        return

    path = scope["path"]
    query = scope.get("query_string", b"").decode()
    url = f"{TARGET}{path}" + (f"?{query}" if query else "")

    # Collect request body
    body = b""
    more = True
    while more:
        msg = await receive()
        body += msg.get("body", b"")
        more = msg.get("more_body", False)

    headers = {k.decode(): v.decode() for k, v in scope.get("headers", [])}
    headers.pop("host", None)

    try:
        resp = await _client.request(
            method=scope["method"], url=url,
            content=body, headers=headers,
        )
    except Exception as e:
        await send({"type": "http.response.start", "status": 502,
                    "headers": [(b"content-type", b"application/json")]})
        await send({"type": "http.response.body",
                    "body": f'{{"error":"upstream unreachable: {e}"}}'.encode()})
        return

    out_headers = []
    # Use raw items to preserve duplicate headers like Set-Cookie
    for name, value in resp.headers.raw:
        low = name.decode().lower() if isinstance(name, bytes) else name.lower()
        if low in ("transfer-encoding", "content-encoding", "content-length"):
            continue
        k = name if isinstance(name, bytes) else name.encode()
        v = value if isinstance(value, bytes) else value.encode()
        out_headers.append((k, v))

    await send({"type": "http.response.start", "status": resp.status_code,
                "headers": out_headers})
    await send({"type": "http.response.body", "body": resp.content})
