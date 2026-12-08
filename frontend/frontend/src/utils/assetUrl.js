/**
 * Prefix public asset paths with Vite's BASE_URL so assets work both at '/'
 * locally and under '/ipl-26-27/' on GitHub Pages.
 */
export const assetUrl = (path) => {
  if (!path || typeof path !== 'string') return path;
  if (/^(https?:|data:|blob:)/i.test(path)) return path;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${path.replace(/^\/+/, '')}`;
};
