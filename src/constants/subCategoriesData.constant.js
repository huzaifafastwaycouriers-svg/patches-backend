import { EMBROIDERED_3D, EMBROIDERED_STANDARD } from "./pricing/embroidered.js";
import {
  FAUX_LEATHER_PRICING_MATRIX,
  ORIGINAL_LEATHER_PRICING_MATRIX,
} from "./pricing/leather-patches.js";
export const SUBCATEGORIES_DATA = [
  // --- LEATHER PATCHES ---
  {
    categorySlug: "leather-patches-cat",
    name: "Faux Leather",
    slug: "faux-leather",
    pricingKey: FAUX_LEATHER_PRICING_MATRIX,
  },
  {
    categorySlug: "leather-patches-cat",
    name: "Original Leather",
    slug: "original-leather",
    pricingKey: ORIGINAL_LEATHER_PRICING_MATRIX,
  },
  // to change pricing
  {
    categorySlug: "pvc-patches-cat",
    name: "PVC",
    slug: "pvc",
    pricingKey: ORIGINAL_LEATHER_PRICING_MATRIX,
  },
  {
    categorySlug: "woven-patches-cat",
    name: "Wooven",
    slug: "woven",
    pricingKey: ORIGINAL_LEATHER_PRICING_MATRIX,
  },
  {
    categorySlug: "printed-patches-cat",
    name: "Printed",
    slug: "printed",
    pricingKey: ORIGINAL_LEATHER_PRICING_MATRIX,
  },
  {
    categorySlug: "chenille-patches-cat",
    name: "Chenille",
    slug: "chenille",
    pricingKey: ORIGINAL_LEATHER_PRICING_MATRIX,
  },
  // to change pricing --^

  // --- EMBROIDERED PATCHES ---
  {
    categorySlug: "embroidered-patches-cat",
    name: "Embroidered",
    slug: "embroidered",
    pricingKey: EMBROIDERED_STANDARD,
  },
  {
    categorySlug: "embroidered-patches-cat",
    name: "3d Embroidered",
    slug: "3d-embroidered",
    pricingKey: EMBROIDERED_3D,
  },
  {
    categorySlug: "embroidered-patches-cat",
    name: "Custom Name",
    slug: "custom-name",
    pricingKey: "EMBROIDERED_CUSTOM",
  },

  {
    categorySlug: "embroidered-patches-cat",
    name: "Custom Twill Letters",
    slug: "custom-twill-letters",
    pricingKey: "EMBROIDERED_CUSTOM_TWILL",
  },
];
