function normalizedPath(pathname) {
  const path = pathname.replace(/\/+$/, "");
  return path || "/";
}

function assetRequest(request, pathname) {
  const url = new URL(request.url);
  url.pathname = pathname;
  return new Request(url, request);
}

function cacheControlFor(pathname, status) {
  if (status < 200 || status >= 300) return "no-cache";
  if (pathname.startsWith("/assets/")) return "public, max-age=31536000, immutable";
  if (pathname.startsWith("/images/")) return "public, max-age=2592000";
  if (["/favicon.svg", "/favicon-32.png", "/apple-touch-icon.png", "/safari-pinned-tab.svg"].includes(pathname)) {
    return "public, max-age=604800";
  }
  if (["/robots.txt", "/sitemap.xml"].includes(pathname)) return "public, max-age=3600";
  if (pathname === "/" || pathname.endsWith("/index.html") || !pathname.includes(".")) return "no-cache";
  return "public, max-age=0, must-revalidate";
}

function withCacheControl(response, pathname) {
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", cacheControlFor(pathname, response.status));
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function fetchAsset(env, request, pathname) {
  const response = await env.ASSETS.fetch(assetRequest(request, pathname));
  return withCacheControl(response, pathname);
}

export default {
  async fetch(request, env) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return env.ASSETS.fetch(request);
    }

    const path = normalizedPath(new URL(request.url).pathname);
    if (path.includes(".")) {
      const response = await env.ASSETS.fetch(request);
      return withCacheControl(response, path);
    }

    const manifestResponse = await env.ASSETS.fetch(new Request(new URL("/route-manifest.json", request.url)));
    if (!manifestResponse.ok) return env.ASSETS.fetch(request);

    const routes = await manifestResponse.json();
    if (routes.includes(path)) {
      const pagePath = path === "/" ? "/index.html" : `${path}/index.html`;
      return fetchAsset(env, request, pagePath);
    }

    const notFound = await env.ASSETS.fetch(assetRequest(request, "/404.html"));
    const response = new Response(notFound.body, {
      status: 404,
      statusText: "Not Found",
      headers: notFound.headers,
    });
    return withCacheControl(response, path);
  },
};
