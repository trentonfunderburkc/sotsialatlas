/**
 * Vercel Edge Middleware: редирект всего трафика на другой сайт без смены кода в репозитории.
 *
 * Модерация: переменную REDIRECT_TARGET_URL в Vercel не задавайте (или удалите) — сайт открывается как обычно.
 * После модерации: задайте REDIRECT_TARGET_URL и нажмите Redeploy в Vercel.
 *
 * См. .env.example и npm run redirect:help
 */

export const config = {
  matcher: '/:path*',
};

/** @param {Request} request */
export default function middleware(request) {
  const raw = process.env.REDIRECT_TARGET_URL?.trim();
  if (!raw) {
    return;
  }

  let base;
  try {
    base = new URL(raw.includes('://') ? raw : `https://${raw}`);
  } catch {
    return;
  }

  const preserve =
    process.env.REDIRECT_PRESERVE_PATH === '1' || process.env.REDIRECT_PRESERVE_PATH === 'true';

  const permanent =
    process.env.REDIRECT_PERMANENT === '1' || process.env.REDIRECT_PERMANENT === 'true';

  const url = new URL(request.url);
  const basePath = base.pathname === '/' ? '' : base.pathname.replace(/\/+$/, '');

  const destination = preserve
    ? `${base.origin}${basePath}${url.pathname}${url.search}`
    : base.href;

  return Response.redirect(destination, permanent ? 308 : 307);
}
