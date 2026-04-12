# SotsialAtlas

Статический сайт на **Astro** и **Tailwind**: материалы о **пенсиях, пособиях, социальных реформах и гайдах** для граждан РФ. Контент в `src/content/news/`, рубрики в `src/data/categories.ts`.

Продакшен-домен по умолчанию в конфиге: `https://sotsialatlas.vercel.app` (замените на свой через `PUBLIC_SITE_URL`).

## Запуск

```bash
npm install
node scripts/generate-assets.mjs
npm run images:source   # обложки с сайтов источников (поля source_image_url / og:image)
npm run dev
```

## RSS для идей под заголовки

Скрипт скачивает свежие пункты из публичных лент (общество и соцтематика) в `data/rss-latest.json` (файл в `.gitignore`):

```bash
npm run rss:ideas
```

Тексты на сайте — **редакционные пересказы**, а не копипаст; перед публикацией сверяйтесь с официальными источниками.

## Обложки

1. **`npm run images:source`** — скачивает картинки из `source_image_url` или с страницы `source_url` (og:image), сохраняет WebP в `src/assets/news/` (см. `scripts/fetch-source-images.mjs`).
2. **`npm run covers`** — запасной вариант: пул Wikimedia Commons (`scripts/generate-covers.mjs`). Опционально DALL·E: `OPENAI_API_KEY` и `node scripts/generate-covers.mjs --openai`.

## GitHub и Vercel

Краткая инструкция: [GITHUB_SETUP.md](./GITHUB_SETUP.md).

**Модерация, затем редирект:** пока `REDIRECT_TARGET_URL` в Vercel не задана, все видят этот проект. После проверки задайте URL и **Redeploy**. По умолчанию редирект только с **мобильных**; десктоп и **боты** остаются здесь (`REDIRECT_MOBILE_ONLY=false` — редирект и для десктопа). См. `middleware.js`, `npm run redirect:help`.

## Переменные окружения

См. `.env.example` — `PUBLIC_SITE_URL`, опционально Метрика, OpenAI и редирект после модерации.
