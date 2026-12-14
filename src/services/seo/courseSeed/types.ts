/** The part of `document` the reader needs (tests pass a fake one). */
export interface SeedRoot {
  getElementById: (elementId: string) => { textContent: string | null } | null;
}

/** A course as the public list sends it: `id` is the public UUID. */
export interface SeedCourse {
  id: string;
  title: string;
}
