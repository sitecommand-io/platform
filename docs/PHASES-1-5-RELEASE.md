# Phases 1–5 release acceptance
Do not certify production until every gate is exercised with real test accounts.
 
| Phase | Verified source/test scope | Outstanding production gate |
|---|---|---|
| 1 | Business-type onboarding and legacy construction handling | Authenticated registration/profile persistence, account deletion and SMS provider verification |
| 2 | Section editor, responsive preview, pages, private draft, public storefront API source | Cloudflare D1 binding, deployed API, cross-device save, domains, translations, AI and rich booking/contact features |
| 3 | Cart, inventory, unpaid order requests, manual lifecycle, coupons, customer dashboard | Provider payments/webhooks, shipping/tax automation, gift cards, abandoned cart, live end-to-end ordering |
| 4 | Supplier CSV, margin rules, manual fulfillment approval, tracking record | Supplier authorization/API, paid order forwarding, sync and notifications, AI discovery |
| 5 | Channel CSV export/import and inventory reconciliation | Authorized marketplace applications, listing/order/inventory synchronization |
 
## Cloudflare deployment
In the private worker repository, create a D1 database dedicated to commerce, apply commerce-schema.sql, bind it as COMMERCE_DB and deploy the existing worker with all existing routes and secrets preserved. No new API secret is placed in the browser. Existing construction subdomains must remain unchanged. Test GET /api/commerce?action=public&shop=nonexistent returns 404; unauthenticated GET /api/commerce?action=read returns 401. Before customer use, add abuse prevention, capacity controls, payment provider webhook verification and production access tests.
 
The public checkout is an unpaid order-request flow, not a payment system. Never use real card information in the demo. Supplier and channel workspaces are manual and do not imply provider authorization.
