/** Fixed copy of a page; the SEO component appends the site name to the title. */
export interface PageCopy {
  title: string;
  description: string;
}

/** Minimal course shape the previews and the sitemap need. */
export interface SeoCourse {
  id: string;
  title: string;
  shortDescription?: string;
  description?: string;
  imageUrl?: string;
  status?: string;
  updatedAt?: string;
}

/** Landing copy that overrides the course copy. */
export interface SeoLanding {
  customTitle?: string;
  customDescription?: string;
}

/** Tags written into the HTML before React loads. */
export interface PageMeta {
  title: string;
  description: string;
  url: string;
  image: string;
  type: 'website' | 'product';
  /** Course data for the page itself (crawlers only): see `courseSeed`. */
  seed?: Record<string, unknown>;
}

/** What the edge needs from the incoming request. */
export interface PageRequest {
  pathname: string;
  userAgent: string;
  /** `Sec-Fetch-Dest`; browsers send `document` on navigations, crawlers usually send nothing. */
  fetchDest?: string;
}

/** Fetch used by the edge to read the public API. */
export type ApiFetch = (input: string, init: RequestInit) => Promise<Response>;
