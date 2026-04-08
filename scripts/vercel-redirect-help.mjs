console.log(`
=== SotsialAtlas: редирект после модерации (Vercel) ===

РЕЖИМ МОДЕРАЦИИ (сайт на Vercel показывает материалы)
  • В проекте Vercel не задавайте REDIRECT_TARGET_URL или удалите её.
  • Сделайте Redeploy при необходимости.

ВКЛЮЧИТЬ РЕДИРЕКТ НА ВАШ ОСНОВНОЙ САЙТ (одна «кнопка» после настройки)
  1. Vercel → ваш проект → Settings → Environment Variables
  2. Production → добавьте:
       REDIRECT_TARGET_URL = https://ваш-реальный-сайт.ru
     (без пробелов; можно с путём, например https://site.ru/blog)
  3. Deployments → последний деплой → меню «⋯» → Redeploy

Опции (тоже в Environment Variables):
  REDIRECT_PRESERVE_PATH=true   — сохранять путь (/news/foo → тот же путь на новом домене)
  REDIRECT_PERMANENT=true       — постоянный редирект 308 вместо 307

ОТКЛЮЧИТЬ РЕДИРЕКТ СНОВА
  Удалите REDIRECT_TARGET_URL → Redeploy.

Локальная проверка middleware: npx vercel dev (нужен аккаунт Vercel).
`);
