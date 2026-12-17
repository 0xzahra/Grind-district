// IDs of the existing items in Boutique → Gadgets. Keep photographs separate
// from the source-of-truth labels, prices and mechanics in logic.ts.
export const GADGET_CATALOG = [
  'scout','courier','halo','phone','phonepro','foldphone','laptop','desktop','ultrabook','minipc','tablet','earbuds','watch','vrset','camglasses',
] as const
export type GadgetPicture = typeof GADGET_CATALOG[number]
