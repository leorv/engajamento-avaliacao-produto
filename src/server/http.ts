export function hasTrustedOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (origin === null) return true;

  const url = new URL(request.url);
  // Next.js can use the internal listener address when constructing request.url.
  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0].trim() ||
    request.headers.get("host") ||
    url.host;
  const forwardedProtocol = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    .trim();
  const protocol =
    forwardedProtocol === "https" || forwardedProtocol === "http"
      ? `${forwardedProtocol}:`
      : url.protocol;
  const expectedOrigin = `${protocol}//${host}`;

  return (
    URL.canParse(expectedOrigin) && origin === new URL(expectedOrigin).origin
  );
}
