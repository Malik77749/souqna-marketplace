/**
 * سوقنا (Souqna) — Arabic RTL multi-vendor marketplace
 * ---------------------------------------------------
 * Front-end architecture for an Arabic RTL multi-vendor marketplace:
 * department → sub-category → third-level branch, megamenu, product rails,
 * flash deals, PDP, cart, 3-step checkout, account, order history, admin.
 *
 * The demo taxonomy uses familiar online-shopping departments. Product data
 * and prices are illustrative and require local review before commercial use.
 *
 * Stack: React 18 + Vite. No backend — all state in localStorage.
 *
 * Routes use clean paths (legacy hash links remain readable)
 *   /                           home
 *   /categories                 full department tree
 *   /c/:dept                    department listing + filters
 *   /c/:dept/:sub               sub-category listing
 *   /c/:dept/:sub/:leaf         third-level branch
 *   /p/:id                      product detail
 *   /brand/:name                brand store
 *   /search?q=                  search results
 *   /offers  /best-sellers  /new  /recommended
 *   /wishlist  /cart  /checkout  /order-success/:id
 *   /account  /account/orders  /admin
 *
 * Build:  npm install && npm run build   (outputs to /docs, served by Pages)
 */

export const PROJECT = 'سوقنا | Souqna Marketplace'
