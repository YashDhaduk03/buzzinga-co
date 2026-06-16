# Hostinger Deployment

This project is a Vite React static app. Host it on Hostinger as static website files by uploading the contents of the `dist/` folder.

## Recommended Hostinger Settings

- App type: static website
- Repository: connect this GitHub repository, or upload the project folder
- Project/root directory: repository root
- Install command: `npm install`
- Build command: `npm run build`
- Publish/output directory: `dist`
- Runtime/start command: none

## Why Node.js Hosting Is Required

The previous Next.js build included dynamic server routes:

- `/blog`
- `/blog/[id]`

Those routes are now handled by the client-side React app using local JSON blog data. The old API route was removed.

## Deployment Checklist

1. Run `npm install`.
2. Run `npm run build`.
3. Upload everything inside `dist/` to Hostinger's `public_html` directory, or configure Hostinger's Git deployment to publish `dist`.
4. Keep the generated `.htaccess` file in `dist/`; it lets direct links like `/projects` and `/blog/getting-started` load the React app.
5. Enable SSL for the domain.
6. Visit the live domain and check:
   - Home page
   - `/about`
   - `/projects`
   - `/blog`
   - One blog detail page
   - `/contact-buzzinga`

## Verified Locally

`npm run build` should create the static `dist/` folder.
