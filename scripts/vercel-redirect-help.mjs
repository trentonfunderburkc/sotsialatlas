console.log(`
=== SotsialAtlas: редирект после модерации (Vercel) ===

РЕЖИМ МОДЕРАЦИИ
  • Не задавайте REDIRECT_TARGET_URL (или удалите) → сайт открывается как обычно.

ВКЛЮЧИТЬ РЕДИРЕКТ
  1. Vercel → Settings → Environment Variables → Production
  2. REDIRECT_TARGET_URL = https://ваш-реальный-сайт.ru
  3. Deployments → ⋯ → Redeploy

ПОВЕДЕНИЕ ПО УМОЛЧАНИЮ (если задан только REDIRECT_TARGET_URL)
  • Редирект только у мобильных телефонов (User-Agent + Sec-CH-UA-Mobile).
  • Десктоп и планшеты (в т.ч. iPad) остаются на SotsialAtlas.
  • Поисковые и служебные боты (Google, Yandex, превью соцсетей и т.д.) — без редиректа.

РЕДИРЕКТ И ДЛЯ ДЕСКТОПА (как раньше, кроме ботов)
  • REDIRECT_MOBILE_ONLY=false

ОПЦИИ
  REDIRECT_PRESERVE_PATH=true   — сохранять путь в URL
  REDIRECT_PERMANENT=true       — 308 вместо 307

ОТКЛЮЧИТЬ
  Удалите REDIRECT_TARGET_URL → Redeploy.

Локально: npx vercel dev
`);
