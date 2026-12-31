import hashlib
import os
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.responses import PlainTextResponse, Response
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from starlette.exceptions import HTTPException
from starlette.middleware.gzip import GZipMiddleware
from starlette.middleware.trustedhost import TrustedHostMiddleware

from app.core.config import SITE

APP_DIR = Path(__file__).parent
STATIC_DIR = APP_DIR / "static"

# Hosts the app answers to. Anything else gets a 400, so a forged Host header
# can't end up in redirects. Override with a comma-separated ALLOWED_HOSTS.
ALLOWED_HOSTS = [
    host.strip()
    for host in os.getenv(
        "ALLOWED_HOSTS",
        "lookwell-arathi.fly.dev,lookwell.in,www.lookwell.in,localhost,127.0.0.1",
    ).split(",")
    if host.strip()
]

# Everything is served from this origin: no CDNs, inline scripts or inline styles.
SECURITY_HEADERS = {
    "Content-Security-Policy": (
        "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; "
        "img-src 'self' data:; base-uri 'none'; form-action 'none'; "
        "frame-ancestors 'none'; upgrade-insecure-requests"
    ),
    "Strict-Transport-Security": "max-age=31536000",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
    "Cross-Origin-Opener-Policy": "same-origin",
}

# The API docs pages are off: this is a public website, not an API.
app = FastAPI(title=SITE["name"], docs_url=None, redoc_url=None, openapi_url=None)


def _static_version() -> str:
    digest = hashlib.sha256()
    for path in sorted(STATIC_DIR.rglob("*")):
        if path.is_file():
            digest.update(path.read_bytes())
    return digest.hexdigest()[:10]


STATIC_VERSION = _static_version()

templates = Jinja2Templates(directory=APP_DIR / "templates")
templates.env.globals["site"] = SITE
templates.env.globals["asset"] = lambda path: f"/static/{path}?v={STATIC_VERSION}"



def in_sentence(items: list[str]) -> str:
    """Join treatment names as running text: only the first keeps its capital (HD, BB, Rica stay)."""
    keep = ("HD", "BB", "Rica")
    rest = [i if i.startswith(keep) else i[0].lower() + i[1:] for i in items[1:]]
    return ", ".join([items[0], *rest])


templates.env.filters["in_sentence"] = in_sentence

app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.middleware("http")
async def add_headers(request: Request, call_next):
    response = await call_next(request)
    if request.url.path.startswith("/static/") and response.status_code == 200:
        versioned = request.query_params.get("v") == STATIC_VERSION
        response.headers["Cache-Control"] = (
            "public, max-age=31536000, immutable" if versioned else "public, max-age=3600"
        )
    return response


app.add_middleware(GZipMiddleware, minimum_size=1000)
app.add_middleware(TrustedHostMiddleware, allowed_hosts=ALLOWED_HOSTS)


class SecurityHeadersMiddleware:
    """Outermost layer, so rejected and failed requests carry the headers too."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        async def send_with_headers(message):
            if message["type"] == "http.response.start":
                message["headers"] = [
                    *message.get("headers", []),
                    *((k.lower().encode(), v.encode()) for k, v in SECURITY_HEADERS.items()),
                ]
            await send(message)

        await self.app(scope, receive, send_with_headers)


app.add_middleware(SecurityHeadersMiddleware)


def page(request: Request, name: str, nav: str, status_code: int = 200):
    return templates.TemplateResponse(
        request=request, name=name, context={"active_nav": nav}, status_code=status_code
    )


@app.api_route("/", methods=["GET", "HEAD"])
async def home(request: Request):
    return page(request, "index.html", "home")


@app.api_route("/services", methods=["GET", "HEAD"])
async def services(request: Request):
    return page(request, "services.html", "services")


@app.api_route("/about", methods=["GET", "HEAD"])
async def about(request: Request):
    return page(request, "about.html", "about")


@app.api_route("/reviews", methods=["GET", "HEAD"])
async def reviews(request: Request):
    return page(request, "reviews.html", "reviews")


@app.exception_handler(HTTPException)
async def http_error(request: Request, exc: HTTPException):
    if exc.status_code == 404 and not request.url.path.startswith("/static/"):
        return page(request, "404.html", "", status_code=404)
    return PlainTextResponse(str(exc.detail), status_code=exc.status_code, headers=exc.headers)


@app.get("/robots.txt", response_class=PlainTextResponse)
async def robots_txt():
    return f"User-agent: *\nAllow: /\nDisallow: /health\n\nSitemap: {SITE['site_url']}/sitemap.xml\n"


@app.get("/sitemap.xml")
async def sitemap_xml():
    urls = "".join(
        f"<url><loc>{SITE['site_url']}{path}</loc></url>"
        for path in ("/", "/services", "/about", "/reviews")
    )
    return Response(
        '<?xml version="1.0" encoding="UTF-8"?>'
        f'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>',
        media_type="application/xml",
    )


@app.api_route("/health", methods=["GET", "HEAD"])
async def health():
    return {"status": "healthy"}
