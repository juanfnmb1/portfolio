// Turns a file path from the /public folder into a URL that works both on
// the local dev server and on a GitHub Pages project site
// (e.g. username.github.io/repo-name/), where the site isn't at the root.
export function asset(path: string): string {
  // External links and mailto: links are left alone.
  if (/^(https?:|mailto:|tel:)/.test(path)) return path
  return import.meta.env.BASE_URL + path.replace(/^\//, '')
}
