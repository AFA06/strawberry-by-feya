export function getSearchUrls(origin: URL) {
  return {
    ru: new URL('/', origin).href,
    uz: new URL('/uz/', origin).href,
  };
}
