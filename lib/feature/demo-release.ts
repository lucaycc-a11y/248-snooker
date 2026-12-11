// Release switch for the online scoreboard demo, the 404 Easter egg and the footer language switch.
// false = only signed-in active admins see them. Flip to true only after the owner confirms.
export const DEMO_PUBLIC = false

// Local preview of the public view (never set in production): DEMO_PREVIEW_PUBLIC=1
export const demoPublic = (): boolean => DEMO_PUBLIC || process.env.DEMO_PREVIEW_PUBLIC === '1'

// The demo lives only on the 404 page. true brings back the try-it section on /spacepilot,
// the /spacepilot/scoreboard page and its footer and sitemap links.
export const DEMO_ON_SPACE_PILOT: boolean = false
