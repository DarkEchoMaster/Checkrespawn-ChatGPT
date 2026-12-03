# Check Respawn Cloudflare Pages deployment

- Production Pages project: `checkrespawn`
- Production branch: `cloudflare-d1-migration`
- Build command: `npm run build`
- Build output: `dist`
- D1 binding: `DB` → `checkrespawn-production`

## Database

Apply migrations in order from `migrations/`. The Pages API uses the `app_articles`, `app_authors`, `app_pipeline_jobs`, `app_publishing_logs`, and `app_settings` D1 tables. Bundled editorial seed content is inserted when the API first initializes an empty D1 database.

## Admin

The first administrator can configure a passcode through the existing first-run setup screen. Alternatively, set `ADMIN_PASSCODE` as a Pages Functions secret before first use.

## Migration status

Public article, author, RSS, sitemap, admin authentication, article editing, corrections, scheduling, and manual pipeline publishing APIs are implemented for Pages Functions. Automated OpenAI article/image generation and the recurring server scheduler are not yet ported; the two generation endpoints return an explicit 501 response instead of pretending generation succeeded.
