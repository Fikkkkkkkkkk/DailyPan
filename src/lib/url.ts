/** Internal link that works wherever the site is hosted: "/saved" is "/DailyPan/saved" on GitHub Pages. */
export const url = (path: string): string => import.meta.env.BASE_URL.replace(/\/$/, '') + path;

/** Both photo hosts serve smaller copies: TheMealDB by suffix, Wikimedia by width. */
export const thumbnail = (image: string): string =>
  image.includes('themealdb.com') ? `${image}/medium` : image.replace('/960px-', '/500px-');
