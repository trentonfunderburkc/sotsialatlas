# Новый репозиторий на GitHub и деплой на Vercel

## 1. Репозиторий на GitHub

В каталоге проекта уже есть ветка **`main`** и первый коммит. Если клонируете заново или делаете свой первый коммит с нуля, задайте автора (один раз):

```bash
git config user.name "Ваше имя"
git config user.email "ваш@email"
```

Создайте **пустой** репозиторий на GitHub (без README), затем:

```bash
git remote add origin https://github.com/ВАШ_ЛОГИН/ИМЯ_РЕПО.git
git branch -M main
git push -u origin main
```

Либо с [GitHub CLI](https://cli.github.com/): `gh repo create ИМЯ_РЕПО --public --source=. --remote=origin --push`

## 2. Проект на Vercel

1. [vercel.com](https://vercel.com) → **Add New** → **Project** → импорт репозитория.
2. **Framework Preset:** Astro.
3. **Environment Variables:** задайте `PUBLIC_SITE_URL` (ваш домен Vercel или кастомный), при необходимости `PUBLIC_ENABLE_METRIKA` и `PUBLIC_YANDEX_METRIKA_ID`.
4. Деплой: после каждого push в `main` сборка запускается автоматически.
5. **Модерация и редирект:** не задавайте `REDIRECT_TARGET_URL` до проверки. После одобрения добавьте `REDIRECT_TARGET_URL=https://ваш-сайт.ru` и **Redeploy**. По умолчанию редирект только с **телефонов**; десктоп и боты остаются на этом сайте (`REDIRECT_MOBILE_ONLY=false` — редирект и для десктопа). См. `middleware.js`, `npm run redirect:help`.

## 3. Свой домен

В Vercel: **Settings → Domains** — подключите домен и пропишите DNS по подсказкам. Затем обновите `PUBLIC_SITE_URL` и пересоберите проект.
