// Release switch for the online scoreboard demo, the 404 Easter egg and the footer language switch.
// false = only signed-in active admins see them. Flip to true only after the owner confirms.
export const DEMO_PUBLIC = false

// Local preview of the public view (never set in production): DEMO_PREVIEW_PUBLIC=1
export const demoPublic = (): boolean => DEMO_PUBLIC || process.env.DEMO_PREVIEW_PUBLIC === '1'
