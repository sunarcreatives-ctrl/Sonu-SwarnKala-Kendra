# Sonu Swarnkala Kendra — implementation notes

This update adds the following source changes:

- Publishes `/llms.txt` from `public/llms.txt` with a real H1 and the store's verified site/contact details from the supplied project.
- Publishes both `/.well-known/ard.json` and the legacy `/.well-known/ai-catalog.json` as valid JSON catalog manifests. `entries` is intentionally empty because this website does not currently implement an MCP or A2A agent endpoint; do not advertise a service that does not exist.
- Adds HTML discovery links for `rel="ard"` and `rel="ai-catalog"`.
- Adds Vercel response headers for text/JSON content types and cache lifetimes while retaining the existing SPA fallback rewrite.
- Adds admin product checkboxes, select-all-visible, selection count, bulk delete, confirmation, and best-effort cleanup of associated Storage images. Existing single-product delete remains available.
- Adds explicit intrinsic image dimensions and lazy loading for non-hero images; the hero image is eager/high priority.
- Converts the six bundled JPEG catalogue/hero assets to WebP and updates local references.
- Lazy-loads route components so admin and secondary pages are not all included in the initial JavaScript bundle.

## Deploy

1. Upload/commit the contents of this project to the GitHub repository connected to Vercel.
2. Confirm Vercel's Root Directory is `ssk-website-fixed` if you upload the outer repository folder as-is. If you upload only the contents of `ssk-website-fixed`, use `.` as the Root Directory.
3. Keep the existing Supabase project URL and publishable key configured as Vercel Environment Variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and `VITE_SITE_URL`). Do not add a service-role key to frontend variables.
4. Deploy to Production.
5. Verify these URLs return their actual file contents, not the SPA HTML: `/llms.txt`, `/.well-known/ard.json`, and `/.well-known/ai-catalog.json`.
6. Run Lighthouse again after deployment. Agentic Browsing audits are experimental and may differ by Chrome/Lighthouse version.

## Bulk delete security

Bulk delete uses the existing Supabase client and existing product table RLS policies; it does not bypass Supabase authorization. Confirm the admin account has the existing delete permission in Supabase. Test with disposable products first. Product rows are deleted in one database operation; associated Storage file cleanup is best-effort after the database delete.

## Validation note

The JSON manifests were parsed successfully and all TypeScript/TSX files passed TypeScript transpilation syntax checks. A full `npm run build` could not be completed in this environment because `npm ci` timed out while downloading dependencies; run `npm ci` and `npm run build` in CI or locally before/after deployment.
