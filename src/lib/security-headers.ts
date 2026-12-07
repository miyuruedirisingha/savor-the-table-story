// Adds safety headers to every response the website sends.

const PRIVATE_PATHS = ["/admin", "/_serverFn"];

function isPrivatePath(pathname: string) {
  return PRIVATE_PATHS.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function applySecurityHeaders(request: Request, response: Response): Response {
  const url = new URL(request.url);
  const headers = new Headers(response.headers);

  // Stops the browser from guessing a file's type (a known trick for running hidden scripts).
  headers.set("X-Content-Type-Options", "nosniff");

  // Stops other websites from showing ours inside a frame (click-jacking).
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set(
    "Content-Security-Policy",
    "frame-ancestors 'self'; base-uri 'self'; object-src 'none'; form-action 'self'",
  );

  // Sends other sites only our domain name, never the full page address.
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // The website never needs the camera, microphone, location or payments.
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()");

  // Tells browsers to always use HTTPS for this site (for 180 days). Only sent over HTTPS.
  if (url.protocol === "https:") {
    headers.set("Strict-Transport-Security", "max-age=15552000");
  }

  // Admin pages and server calls hold private data: never store them in a cache, never list
  // them in search engines.
  if (isPrivatePath(url.pathname)) {
    headers.set("Cache-Control", "no-store");
    headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
