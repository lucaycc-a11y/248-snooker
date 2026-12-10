// Single switch for the Guides section (/guides, /guides/[slug]).
// false = admin-only: pages 404 for everyone else, are noindex, and stay out of the sitemap and nav.
// true  = public: indexable, listed in the sitemap, shown in the nav and footer.
export const GUIDES_PUBLIC = false

// Local preview of the public view (never set in production): GUIDES_PREVIEW_PUBLIC=1
export const guidesPublic = (): boolean => GUIDES_PUBLIC || process.env.GUIDES_PREVIEW_PUBLIC === '1'
