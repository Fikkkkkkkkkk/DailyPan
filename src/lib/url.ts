/** Internal link that works wherever the site is hosted: "/saved" is "/DailyPan/saved" on GitHub Pages. */
export const url = (path: string): string => import.meta.env.BASE_URL.replace(/\/$/, '') + path;
