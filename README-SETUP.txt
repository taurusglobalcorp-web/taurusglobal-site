Cloudflare Pages deployment package for Taurus Global.

What changed:
- The site visuals and content were kept intact.
- Registry submissions now post to a Cloudflare Pages Function at /api/register.
- Email records are stored in a Cloudflare D1 database binding named REGISTRY_DB.

Files added for Cloudflare:
- functions/api/register.js
- database/schema.sql
- wrangler.jsonc
- CLOUDFLARE-PAGES-STEPS.txt

How to deploy:
1. Create a Cloudflare Pages project from Git or deploy with Wrangler.
2. Create a D1 database.
3. Run database/schema.sql against that database.
4. Add a D1 binding named REGISTRY_DB to the Pages project.
5. Redeploy the project.

Where to see emails:
- Cloudflare Dashboard > Workers & Pages > D1 > your database > Console / Tables.
