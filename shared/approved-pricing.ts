// Owner-approved initial retail prices (technical specification; approved for public display
// on 2026-10-18). Integer IRR is the only authoritative amount; Toman is display only.
// A displayed price never makes a product purchasable: checkout always uses the live Backend.
// The private backend CI compares these values with the authoritative copy.
export const approvedPricing = {
  revision: 'pricing-2026-11-22-r1',
  approved: '2026-11-22',
  currency: 'IRR',
  products: [
    { sku: 'YARIZAN-G1', grade: 1, price_irr: 14990000, launch: 'launch-candidate' },
    { sku: 'YARIZAN-G2', grade: 2, price_irr: 14990000, launch: 'coming-soon' },
    { sku: 'YARIZAN-G3', grade: 3, price_irr: 14990000, launch: 'coming-soon' },
    { sku: 'YARIZAN-G4', grade: 4, price_irr: 14990000, launch: 'coming-soon' },
    { sku: 'YARIZAN-G5', grade: 5, price_irr: 14990000, launch: 'coming-soon' },
    { sku: 'YARIZAN-G6', grade: 6, price_irr: 14990000, launch: 'coming-soon' },
    { sku: 'YARIZAN-S-BUNDLE-BUILDER', grade: 0, price_irr: 1990000, launch: 'launch-candidate' },
    { sku: 'YARIZAN-S-NUMBER-BUILDER', grade: 0, price_irr: 1990000, launch: 'launch-candidate' },
    { sku: 'YARIZAN-S-COMBINATION-LAND', grade: 0, price_irr: 5190000, launch: 'launch-candidate' },
  ],
} as const;
