/**
 * Vercel Edge Middleware: редирект на другой сайт без смены кода в репозитории.
 *
 * По умолчанию: редирект только у мобильных браузеров; десктоп и поисковые/служебные боты
 * остаются на SotsialAtlas (удобно для модерации и индексации).
 *
 * REDIRECT_MOBILE_ONLY=false — редирект и для десктопа (боты по-прежнему без редиректа).
 *
 * См. .env.example и npm run redirect:help
 */

export const config = {
  matcher: '/:path*',
};

/** Поисковики, превью соцсетей, мониторинг, типичные краулеры — не редиректим. */
function isLikelyBot(ua) {
  if (!ua) return false;
  const u = ua.toLowerCase();
  const hints = [
    'googlebot',
    'google-inspectiontool',
    'adsbot-google',
    'mediapartners-google',
    'feedfetcher',
    'bingbot',
    'yandexbot',
    'yandexmetrika',
    'yandexwebmaster',
    'duckduckbot',
    'baiduspider',
    'facebookexternalhit',
    'facebot',
    'twitterbot',
    'linkedinbot',
    'slackbot',
    'discordbot',
    'telegrambot',
    'whatsapp',
    'pinterest',
    'embedly',
    'applebot',
    'ahrefsbot',
    'semrushbot',
    'mj12bot',
    'petalbot',
    'dotbot',
    'ia_archiver',
    'lighthouse',
    'pagespeed',
    'chrome-lighthouse',
    'vercel',
    'uptimerobot',
    'pingdom',
    'prerender',
    'headlesschrome',
    'amazonbot',
    'bytespider',
    'gptbot',
    'anthropic',
    'claudebot',
    'perplexitybot',
    'ccbot',
    'crawler',
    'spider',
    'bot.htm',
    'preview',
  ];
  return hints.some((h) => u.includes(h));
}

/**
 * Телефоны и мелкие мобильные браузеры. Планшеты (iPad, многие Android без "Mobile") — как десктоп.
 * Учитывается Sec-CH-UA-Mobile (Chrome/Edge).
 */
function isLikelyMobilePhone(request) {
  const ch = request.headers.get('sec-ch-ua-mobile');
  if (ch === '?1') return true;
  if (ch === '?0') return false;

  const ua = request.headers.get('user-agent') || '';
  const u = ua.toLowerCase();
  if (!u) return false;

  if (u.includes('ipad')) return false;
  if (u.includes('android') && !u.includes('mobile') && !u.includes('ucbrowser')) return false;

  return (
    /iphone|ipod|android.*mobile|webos|blackberry|bb10|iemobile|opera mini|opera mobi|fennec|mobile safari|mobile\//i.test(
      ua,
    ) || (u.includes('android') && u.includes('mobile'))
  );
}

/** @param {Request} request */
export default function middleware(request) {
  const raw = process.env.REDIRECT_TARGET_URL?.trim();
  if (!raw) {
    return;
  }

  const ua = request.headers.get('user-agent') || '';
  if (isLikelyBot(ua)) {
    return;
  }

  const mobileOnly =
    process.env.REDIRECT_MOBILE_ONLY !== 'false' && process.env.REDIRECT_MOBILE_ONLY !== '0';

  if (mobileOnly && !isLikelyMobilePhone(request)) {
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
