/** Pages whose url is a secret (invoice, review link): no search engines and no `Referer` to other sites. */
export const hidePageFromCrawlersAndReferrers = (): void => {
  for (const [name, content] of [
    ['robots', 'noindex, nofollow'],
    ['referrer', 'no-referrer'],
  ]) {
    let meta = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = name;
      document.head.appendChild(meta);
    }
    meta.content = content;
  }
};
