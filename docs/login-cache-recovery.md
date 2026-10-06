# Login cache recovery

The current service worker has no fetch handler and does not cache pages or API responses. Clearing browser site data can remove HTTP cache, storage, cookies and worker state, so that alone does not establish which layer caused a login failure.

Changes:
- Render the login route dynamically rather than storing it in the Next full-route cache.
- Send no-store headers for auth entry pages and the two worker scripts; include CDN/Surrogate no-store directives. Keep hashed Next static assets cacheable.
- Register the worker with updateViaCache=none. Attach controllerchange before registration/update and clean up the listener when unmounted.
- Reload once per mounted page when a new controller takes over on /login. Do not reload active exam or other pages.
- Offer Refresh login page, which performs full navigation with a fresh _refresh query parameter and preserves next/error parameters. It does not clear credentials or other saved app data.

After deployment, verify actual /login and /sw.js response headers through the reverse proxy/CDN. Any rule that overrides origin headers or caches auth HTML needs to be disabled, and already cached login HTML purged. A page already loaded from an old deployment cannot execute these new recovery controls until it loads the new version. Initially, use a fresh /login?_refresh=<timestamp> URL or clear the site's cached files if necessary.

Verification: run `node scripts/check-login-cache.cjs` with the project's TypeScript dependency installed. Focused checks cover cache header rules, activation while registering, one reload per mount, first installation, non-login pages, disposed effects, update errors, destination-preserving refresh, and source syntax. Full app build, proxy headers and device login are not verified in this change.
