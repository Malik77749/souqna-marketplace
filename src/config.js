/**
 * سوقنا (Souqna) — Arabic RTL multi-vendor marketplace
 * ---------------------------------------------------
 * Front-end architecture modelled on the structure of noon.com Saudi Arabia:
 * department → sub-category → third-level branch, megamenu, product rails,
 * flash deals, PDP, cart, 3-step checkout, account, order history, admin.
 *
 * Noon blocks automated crawling of its catalogue, so the taxonomy in
 * src/data/catalog.js was reconstructed from the official Saudi storefront's
 * public navigation (departments, sub-departments and third-level branches)
 * plus the structure visible in the supplied app screenshots. It is a
 * *structural reconstruction*, not a scrape of Noon's product database.
 *
 * Stack: React 18 + Vite. No backend — all state in localStorage.
 *
 * Routes (hash-based, GitHub Pages safe)
 *   #/                         home
 *   #/categories               full department tree
 *   #/c/:dept                  department listing + filters
 *   #/c/:dept/:sub             sub-category listing
 *   #/c/:dept/:sub/:leaf       third-level branch
 *   #/p/:id                    product detail
 *   #/brand/:name              brand store
 *   #/search?q=                search results
 *   #/offers  #/best-sellers  #/new  #/recommended
 *   #/wishlist  #/cart  #/checkout  #/order-success/:id
 *   #/account  #/account/orders  #/admin
 *
 * Build:  npm install && npm run build   (outputs to /docs, served by Pages)
 */

export const PROJECT = 'سوقنا | Souqna Marketplace'
