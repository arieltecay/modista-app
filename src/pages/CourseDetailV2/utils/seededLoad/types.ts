/** What the page shows before the API answers: the seeded course, or the skeleton. */
export interface LoadStart<T> {
  loading: boolean;
  /** Present only when the seed replaces whatever course was on screen. */
  course?: T;
}
