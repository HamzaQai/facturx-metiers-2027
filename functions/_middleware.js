/**
 * Cloudflare Pages edge middleware — canonical host enforcement.
 * - Redirects www.barometre-facturx.com -> https://barometre-facturx.com (301)
 * - Prevents indexing of *.pages.dev preview/mirror hosts via X-Robots-Tag
 */
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const host = url.hostname.toLowerCase();

  if (host === "www.barometre-facturx.com") {
    url.hostname = "barometre-facturx.com";
    url.protocol = "https:";
    url.port = "";
    return Response.redirect(url.toString(), 301);
  }

  const response = await context.next();

  if (host.endsWith(".pages.dev")) {
    const headers = new Headers(response.headers);
    headers.set("X-Robots-Tag", "noindex, nofollow");
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  return response;
}
