// ─────────────────────────────────────────────────────────────
// Products shown in the "Our Products" section on the home page.
// To add a product, add an entry to PRODUCTS. No layout changes needed.
//
//   name, tagline, description: the card text
//   url:   the product's page. The button reads "See more about <name>"
//   image: optional picture in /public (16:10 works best), e.g. '/products/brainbox.webp'.
//          Leave empty to show the placeholder.
//   alt:   describes the picture for screen readers
// ─────────────────────────────────────────────────────────────

// Change this one value if the BrainBox walkthrough moves.
const WALKTHROUGH_URL = '/brainbox'

export const PRODUCTS = [
  {
    name: 'BrainBox',
    tagline: 'Ask your company anything.',
    description:
      'BrainBox is a company wide assistant that reads your docs, CRM and reports, so your team gets accurate answers in seconds instead of asking around. Less time searching, more time working.',
    url: WALKTHROUGH_URL,
    image: '/products/brainbox.webp',
    alt: 'The BrainBox name in silver lettering on a black background',
  },
]

// The extra card after the products. Set to null to hide it.
export const COMING_SOON = {
  name: 'More products coming soon',
  description: 'We are turning more of the problems we solve into ready to use tools.',
}
