import { DEFAULT_DESCRIPTION, withSiteName } from './pages';

const MAX_DESCRIPTION = 160;

const clean = (text: string): string => text.replace(/\s+/g, ' ').trim();

/**
 * React 19 reuses a head tag the edge already wrote only when every attribute matches,
 * so `<SEO>` and the edge must build the text with these same functions.
 */
export const toMetaTitle = (title?: string): string => withSiteName(title ? clean(title) : undefined);

export const toMetaDescription = (text?: string): string => {
  const flat = clean(text || '') || DEFAULT_DESCRIPTION;
  return flat.length > MAX_DESCRIPTION ? `${flat.slice(0, MAX_DESCRIPTION - 1).trimEnd()}…` : flat;
};
