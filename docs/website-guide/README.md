# SPACE8 Website Guide

`SPACE8-Website-Guide.pdf` is the internal guide to every page of the website.
**Every release updates it.**

## Update it

1. Add the release's `app_versions` migration (as usual).
2. `content.py`: set `SITE_VERSION`, `UPDATED`, bump `GUIDE_VERSION`, put the new
   version first in `WHATS_NEW`, edit the pages that changed, move the `new`
   badges to them, and use `beta` for anything not public yet. A new page is one
   `page(...)` entry.
3. `version-status.json`: add the version to `beta` or `public`.
4. Re-take screenshots of changed pages (below).
5. `parts.py`: update the part names of changed pages, and re-check the numbered
   boxes of any screenshot you re-took. New terms go in `GLOSSARY` in `content.py`.
6. `python3 build.py` and `python3 build_admin.py` (`SPACE8-Admin-Guide.pdf`,
   bump `ADMIN_GUIDE_VERSION`), then look through both PDFs before committing them.

## Screenshots (demo data only, never a real database)

    python3 docs/website-guide/mock-supabase.py 54329 &
    DISABLE_SITE_GATE=1 NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54329 \
      NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy \
      SUPABASE_SERVICE_ROLE_KEY=<any unsigned JWT with role service_role> \
      npx next dev -p 3150 &
    cd docs/website-guide && python3 capture.py home m-points   # or no names for all

Needs Python with `playwright` (Chromium) and `Pillow`.

Do not put PINs, passwords, keys or customer details in this guide.
