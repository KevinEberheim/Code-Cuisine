# Code à Cuisine

AI-powered recipe generator. Users enter the ingredients they have at home, choose portions, helpers, cooking time, cuisine and diet, and receive three matching recipes. All generated recipes are saved in a public cookbook.

Learning project built as part of a web development training.

## Features

- Ingredient input with amounts and units (gram, ml, piece), edit and delete
- Preferences: portions (1-12), cooking helpers (1-4), cooking time, cuisine, diet
- Three AI-generated recipes per request (Gemini via n8n)
- Recipe view with ingredients, step-by-step directions per chef, nutrition (per portion and total)
- Likes (heart) with an extra n8n workflow
- Cookbook: most liked recipes, cuisine categories, paginated category lists (15 per page)
- Daily quota per IP (3) and system wide (12), per-minute rate limit as cost airbag
- Error pop-ups for validation, quota, rate limit and AI errors
- Responsive design (desktop, tablet, smartphone)
- Impressum page

## Tech stack

| Area | Technology |
|---|---|
| Frontend | Angular 21, TypeScript, SCSS, Signals |
| Backend / database | Supabase (PostgreSQL, one project) |
| Automation | n8n |
| AI | Google Gemini |

## Project structure

```
src/
  app/
    components/   reusable components (logo, popup, stepper, chip group, ...)
    pages/        start, generate-recipe, preferences, loading, results,
                  recipe-view, cookbook, category, impressum
    services/     ingredient list, preferences, recipe generator, results, likes, supabase
    models/       interfaces, option lists, error pop-up mapping
    guards/       ready guard for the loading page
    pipes/        amount label
  environments/   webhook and Supabase configuration
n8n/              workflow exports (JSON) and docker compose file
supabase/         schema.sql (tables, policies, functions)
public/           images, fonts, gif
```

## Architecture

```
Angular  --POST-->  n8n webhook  -->  validate  -->  rate limit  -->  daily quota
                                                                          |
Angular  <--batch_id--  save in Supabase  <--  check result  <--  Gemini (3 recipes)

Angular  --SELECT-->  Supabase (public read of recipes)
Angular  --POST-->  n8n like webhook  -->  Supabase function change_likes
```

- The browser only reads from Supabase (anon key). All writes run through n8n with the service role key.
- Input is validated in Angular and again in n8n.
- Quota and rate limit are checked atomically in Supabase functions before Gemini is called.

### Request to n8n

```json
{
  "ingredients": [{ "name": "Pasta", "amount": 200, "unit": "gram" }],
  "portions": 2,
  "helpers": 1,
  "time": "quick",
  "cuisine": "italian",
  "diet": "none",
  "language": "en-US"
}
```

Responses: `200 {"batch_id": "..."}` or an error body `{"error": "validation | insufficient | quota | rate_limit | ai_unavailable | ai_invalid | save_failed"}`.

## Setup

### Prerequisites

- Node.js and npm
- Angular CLI
- A Supabase project
- An n8n instance (n8n Cloud or Docker)
- A Google Gemini API key

### 1. Database

Run `supabase/schema.sql` in the Supabase SQL editor of an empty project.

### 2. n8n

1. Import the workflows from `n8n/`:
   - `generate-recipes.json`
   - `like-recipe.json`
   - `error-notification.json`
2. Create the credentials: Supabase API (project URL and service role key), Google Gemini API, SMTP.
3. Publish `error-notification` first, link it as error workflow in the other two workflows, then publish them.
4. Set the allowed origin (CORS) in both webhook nodes to the address of the frontend.
5. Set the mail address for error mails (`ERROR_MAIL`) as environment variable, or enter it directly in the mail nodes.

Local n8n with Docker:

```
cd n8n
cp .env.example .env     # fill in ERROR_MAIL
docker compose up -d
```

### 3. Frontend

Create `src/environments/environment.ts` and `environment.development.ts`:

```ts
export const environment = {
  webhookUrl: 'https://<your-n8n>/webhook/generate-recipe',
  likeUrl: 'https://<your-n8n>/webhook/like-recipe',
  supabaseUrl: 'https://<project>.supabase.co',
  supabaseKey: '<anon or publishable key>',
};
```

Only the anon key belongs in the frontend. Never use the service role key, the Gemini key or the SMTP password in the Angular project.

```
npm install
npm start          # http://localhost:4200
npm run build      # output in dist/
```

For static hosting, the server must deliver `index.html` for unknown paths (for example `/cookbook/italian`). On Apache use a `.htaccess` with a rewrite rule.

## Security notes

- Secrets (service role key, Gemini key, SMTP password) live only as n8n credentials.
- `.env` is not committed.
- The IP address is stored per day for the quota. The client IP is read from proxy headers, so it is only reliable behind a trusted proxy.
- Likes cannot be fully protected against repeated likes without accounts. The browser remembers liked recipes, n8n limits likes per IP and minute.

## Code conventions

- Every TypeScript function has at most 14 lines (TSDoc excluded) and is documented in English with TSDoc.
- Angular features: interpolation, event and property binding, lifecycle hooks, components, routing, pipes, injection, services, interfaces, signals, forms.
- Templates use `@if`, `@for`, `@switch`.
- Animations are plain CSS/SCSS, no Angular animations.
- Semantic HTML, minimum font size 16px (small print 14px).

## License

Learning project. See the Impressum page for contact details.