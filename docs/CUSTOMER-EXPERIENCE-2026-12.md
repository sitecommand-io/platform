# Customer experience redesign

## Research and design decisions
Shopify's public help center explains industry-specific onboarding, a launch checklist with actual test orders, a page/section/block hierarchy and a preview inspector. SiteCommand applies those workflow principles with an original visual design and its own business model, rather than copying Shopify's UI.
- https://help.shopify.com/en/manual/intro-to-shopify/initial-setup
- https://help.shopify.com/en/manual/intro-to-shopify/initial-setup/setup-prepare-for-launch
- https://help.shopify.com/en/manual/online-store/themes/customizing-themes/theme-editor/features-overview
- https://help.shopify.com/en/manual/online-store/themes/customizing-themes/theme-editor/preview-inspector
- https://help.shopify.com/en/manual/shopify-admin/shopify-home

## Changes
- Signup shows labeled steps, returns to an industry-specific setup guide rather than a generic dashboard.
- Ten business types have actionable task links, including relevant products, suppliers, marketing, projects, menu, property and service tasks. Only verified profile/product data is counted complete; review and provider steps are intentionally not presented as done.
- Dashboard links to the right editor, including non-construction accounts without a published site. Legacy contractor websites retain their existing publishing path and customer data.
- Studio: distinct editing/preview states, selected section heading and close control, mobile panels, page/section list, preview canvas, collapsible brand settings, new industry-specific starter structures (new local/private drafts only; existing drafts unchanged). Remote commerce may still return its existing initial template until Worker rollout.
- Live payment processing, automated bookings, supplier/marketplace provider activity and publishing still require production configuration. Private drafts no longer imply public publication.
- Demo data is isolated by business type. Browser tests use mock Firebase signup modules and browser-local data; no production customer account is created.

## Verification
Run `node --test tests/*.test.mjs` and the CI browser suite at 1440, 768, 390 and 320px. Live Firebase/Worker/provider end-to-end tests remain necessary before production launch. No Cloudflare configuration changes are included.
