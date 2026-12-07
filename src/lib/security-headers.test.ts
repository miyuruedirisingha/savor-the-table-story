import { describe, expect, it } from "vitest";

import { applySecurityHeaders } from "./security-headers";

function run(url: string, init?: ResponseInit, body = "<html>hello</html>") {
  return applySecurityHeaders(new Request(url), new Response(body, init));
}

describe("security headers", () => {
  it("adds the standard safety headers to a normal page", () => {
    const r = run("https://savor.example/");
    expect(r.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(r.headers.get("X-Frame-Options")).toBe("SAMEORIGIN");
    expect(r.headers.get("Content-Security-Policy")).toContain("frame-ancestors 'self'");
    expect(r.headers.get("Referrer-Policy")).toBe("strict-origin-when-cross-origin");
    expect(r.headers.get("Permissions-Policy")).toContain("camera=()");
  });

  it("does not hide or cache-block the public pages", () => {
    const r = run("https://savor.example/");
    expect(r.headers.get("X-Robots-Tag")).toBeNull();
    expect(r.headers.get("Cache-Control")).toBeNull();
  });

  it("sends HSTS only over HTTPS", () => {
    expect(run("https://savor.example/").headers.get("Strict-Transport-Security")).toBe(
      "max-age=15552000",
    );
    expect(run("http://localhost:5173/").headers.get("Strict-Transport-Security")).toBeNull();
  });

  it("marks admin pages as private: no cache, no search engines", () => {
    for (const path of [
      "/admin",
      "/admin/login",
      "/admin/dashboard",
      "/admin/reservations?status=pending",
    ]) {
      const r = run(`https://savor.example${path}`);
      expect(r.headers.get("Cache-Control"), path).toBe("no-store");
      expect(r.headers.get("X-Robots-Tag"), path).toBe("noindex, nofollow");
    }
  });

  it("marks server function calls as private", () => {
    const r = run("https://savor.example/_serverFn/abc123");
    expect(r.headers.get("Cache-Control")).toBe("no-store");
  });

  it("does not treat similar public paths as admin", () => {
    expect(run("https://savor.example/administration").headers.get("Cache-Control")).toBeNull();
  });

  it("keeps the status, body and other headers unchanged", async () => {
    const r = run(
      "https://savor.example/",
      {
        status: 404,
        statusText: "Not Found",
        headers: { "content-type": "text/html; charset=utf-8" },
      },
      "missing",
    );
    expect(r.status).toBe(404);
    expect(r.statusText).toBe("Not Found");
    expect(r.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(await r.text()).toBe("missing");
  });
});
