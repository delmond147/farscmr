# Product Requirements Document: Premium Accommodation & Food Booking Website

**Version:** 1.0  
**Prepared:** 4 December 2026  
**Status:** Ready for implementation planning  
**Product type:** Responsive customer website, property catalogue, lightweight content management system (CMS), WhatsApp inquiry flow

## 1. Product summary

Build a premium, mobile-first website for an accommodation rental agent who sources suitable rooms, studios, apartments, hotels, and guest houses for customers, and also sells food. The site should reduce the effort of finding a suitable place: visitors browse or describe what they need, then request help directly through WhatsApp. Visitors can also view food offerings and request an order or menu information through WhatsApp.

The site is a lead-generation and service-request product. It is not an online booking or payment platform in its first release. Availability, final price, viewing, booking, delivery, and payment are confirmed with the agent through WhatsApp.

An administrator must be able to manage listings and other key website content without editing code. The reference image provides visual direction: premium, light, spacious, polished real-estate presentation, strong property photography, clear search controls, property cards, trust indicators, and a prominent conversion call to action. Adapt the design to the agent's real location, brand, inventory, and service model; do not copy the reference brand or imply unsupported guarantees.

## 2. Goals and success measures

### Business goals
- Turn visitors looking for accommodation into qualified WhatsApp conversations.
- Make the agent's available accommodation options easy to discover and compare.
- Generate food/menu inquiries and orders through WhatsApp.
- Allow the agent to keep listings, prices, availability, photos, food items, and contact details current through a simple CMS.
- Build trust by clearly explaining the sourcing service, process, fees (if any), and what is verified.

### Initial success measures
Track these events in privacy-conscious analytics, if enabled:
- WhatsApp inquiry clicks, grouped by page and inquiry type (accommodation, listing, food, general).
- Search submissions and listing detail views.
- Food item/menu inquiry clicks.
- Admin listing creation, update, publish, archive, and availability changes.

Do not claim bookings or revenue are attributable to the site unless the business later adds reliable conversion tracking. Define numeric targets with the client after baseline traffic and service capacity are known.

## 3. Users and jobs to be done

### Accommodation seeker
Needs a room, studio, apartment, hotel, or guest house in a particular area, for a date or duration, within a budget, and may have preferences such as guest count or amenities. They want to browse quickly or explain their needs to the agent without completing a long form.

### Food customer
Wants to see what food is offered, understand basic price/portion information, and ask a question or place an order through WhatsApp.

### Site administrator / agent
Needs to add and update listings, mark availability, feature items, manage food content, and change contact and business information from a secure admin area.

## 4. Scope

### MVP in scope
- Responsive public website with Home, Accommodation Listings, Listing Details, Food/Menu, About/How It Works, and Contact/Inquiry paths.
- Search and filtering across published accommodation listings.
- WhatsApp handoffs with prefilled, context-aware messages.
- Admin authentication and CMS for listings, images, food/menu entries, and basic site settings.
- SEO metadata, accessible interactions, analytics event hooks, and basic error/empty states.

### Explicitly out of scope for MVP
- Instant booking, availability calendars, reservations, contracts, payment processing, refunds, or user accounts for customers.
- Guaranteed live inventory sync from property owners or third-party booking platforms.
- In-site chat, customer CRM, automated WhatsApp replies, delivery dispatch, or order payment.
- Multi-agent roles/permissions beyond a single administrator role unless requested.
- User-submitted public listings or reviews.

## 5. Information architecture and page requirements

### 5.1 Home page
1. **Header:** logo/name, navigation (Stays, Food, How It Works, About), clear WhatsApp contact action. Mobile layout uses a keyboard-accessible menu.
2. **Hero:** premium large image/video area with a concise benefit-led headline, supporting copy, accommodation search/request panel, and primary WhatsApp CTA. The hero is intended to use a client-provided animated clip later. The initial implementation must work with a static poster image and allow the clip to be added without redesigning the page.
3. **Trust/service highlights:** only verifiable claims, such as personalized sourcing, options across property types, or responsive assistance. Avoid fabricated review counts, verification claims, guarantees, or security promises.
4. **Featured stays:** curated published listings with photo, type, area, price display, availability label, key features, and detail action.
5. **Service explanation:** short numbered steps describing request, shortlist/confirmation, and next steps. Avoid promising a response time unless the client confirms it.
6. **Food highlight:** selected menu/food items with image, price if provided, and WhatsApp CTA.
7. **Testimonials:** optional CMS-managed and disabled by default until genuine approved testimonials are supplied.
8. **Closing CTA and footer:** accommodation and food actions, contact details, service area, social links if provided, privacy notice, copyright.

### 5.2 Accommodation listing page
- Search by location/area text.
- Filters: accommodation type, price range, guest capacity (if present), bedrooms (if applicable), amenities (if present), and availability status.
- Sort: featured/default, price ascending, price descending, recently added.
- Mobile filters must be usable in a drawer or compact panel and clearly show active filters and a reset action.
- Listing cards link to detail pages and provide an inquiry CTA.
- Show result count, loading state, no-results guidance, and error state.
- Only published items marked available or availability unknown are discoverable by default; unavailable items are hidden from default search. Admin can choose whether unavailable listings remain visible as clearly marked records.

### 5.3 Listing detail page
- Image gallery with meaningful alt text and accessible controls.
- Name/title, accommodation type, area/location (respect client privacy; do not expose an exact address unless approved), indicative price and billing basis, availability status/last updated, capacity and property facts, amenities, description, house notes/rules if provided.
- Persistent, mobile-friendly WhatsApp inquiry action.
- Prefilled inquiry includes listing title/ID and page URL, and invites the user to provide dates and guest count. Never imply that a WhatsApp click confirms a reservation.
- Similar/related listings where available.

### 5.4 Food/menu page
- Food/menu cards or categories with item name, image, description, price/portion where supplied, and availability status.
- Category/search controls if the menu has enough items to warrant them.
- Per-item CTA creates a WhatsApp message containing item name and asks for quantity, pickup/delivery preference, and timing. If the business does not support one of these options, omit it based on configuration.
- State clearly that order acceptance, final cost, and fulfillment are confirmed in WhatsApp.

### 5.5 About / How It Works / Contact
- Explain how accommodation sourcing works, service area, how fees are handled, and the distinction between agent and property provider. Client must supply and approve factual language.
- Contact page includes WhatsApp, phone/email if supplied, business hours if supplied, service area, and accessible contact actions.
- Provide a privacy notice covering submitted/communicated data and analytics. Obtain suitable legal text for the operating jurisdiction before launch.

### 5.6 Admin CMS
- Secure sign-in, sign-out, protected routes, and password reset or a documented secure recovery method.
- Dashboard with counts for published, draft, unavailable listings and active food items.
- Listing management: create, edit, preview, publish/unpublish, archive/delete with confirmation, reorder or feature, and change availability.
- Food/menu management: create, edit, publish/unpublish, set availability and category/order.
- Media management: upload, preview, reorder, alt text, remove, and validate file type/size. Provide image guidance and safe failure states.
- Site settings: business name, logo, WhatsApp number (including country code), optional phone/email, service areas, currency/locale, social links, and inquiry defaults.
- A listing can be saved as draft without all publish-required fields. The CMS must explain validation errors inline and preserve entered data on recoverable failure.
- Confirm destructive actions. Prefer archive/soft-delete so accidental removal can be recovered.

## 6. WhatsApp inquiry requirements

- Use a single configurable business WhatsApp number in international digits format, without `+`, spaces, or punctuation in the URL parameter.
- Build click-to-chat links using `https://wa.me/<number>?text=<url-encoded-message>`.
- Encode the entire message safely; do not place personally sensitive form data in URLs beyond information the visitor intentionally includes.
- Offer clear context-specific message templates, for example:
  - Accommodation search: “Hello, I’m looking for [type] in [area]. My dates are [dates], budget is [budget], and there will be [guest count] guest(s). Can you help me find suitable options?”
  - Specific listing: “Hello, I’m interested in [listing title] ([listing URL]). Is it available for [dates] for [guest count] guest(s)?”
  - Food: “Hello, I’m interested in [food item]. I’d like [quantity]. Please let me know availability and the total.”
- Optional form fields may include property type, area, date range, budget, guest count, and optional notes. Keep the form short, mark optional fields, and provide a direct WhatsApp path even if the visitor does not use the form.
- Clearly tell users that clicking the button opens WhatsApp and sends nothing until they review and send the message in WhatsApp.
- Provide fallback behavior if WhatsApp cannot open: display the business number and a copyable message, plus phone/email fallback if configured.

## 7. Scroll-animated hero and motion

The client plans to supply an animated clip later. Build a replaceable hero media component with a static fallback and avoid making the MVP dependent on an unprovided asset.

- Design the hero so a scroll-linked animation can be added as progressive enhancement, such as video scrub/pinned transition or layered motion as the visitor scrolls past the hero.
- Keep the headline, search/request controls, and CTA readable during all animation frames.
- Do not auto-play audio. Video should be muted, inline, and use a poster image; provide controls where appropriate.
- Respect `prefers-reduced-motion`: disable scroll scrubbing, parallax, and nonessential transitions and show the static poster or a simple fade.
- On low-power/mobile or when video is unsupported, show the static image rather than a blank area. Lazy-load media where it does not harm the first screen; prioritize the hero poster and avoid delaying primary text.
- Avoid scroll hijacking, long pinned sections, layout shifts, and animation that blocks browsing or CTA interaction.
- Before finalizing animation, obtain and optimize the client clip (format, duration, dimensions, file size, licensing/usage permission). Do not use the sample's image/video as the client's actual property media.

## 8. Content model

Use the following conceptual fields; adapt names to the chosen backend while preserving behavior.

### Accommodation listing
- `id` (stable unique identifier), `slug`, `title`, `propertyType` (room, studio, apartment, hotel, guest house, other), `status` (draft, published, archived), `availability` (available, limited, unavailable, unknown), `featured` (boolean), `locationName`/area, optional private exact address (never public unless explicitly enabled), `priceAmount`, `priceCurrency`, `priceUnit` (night, week, month, stay, call for price), optional fees/deposit note, `description`, `guestCapacity`, `bedrooms`, `bathrooms`, `amenities[]`, `houseNotes[]`, `images[]` (asset, alt text, sort order), `publishedAt`, `createdAt`, `updatedAt`, `availabilityUpdatedAt`.
- Validation: title, type, area, and at least one image are recommended; type, location, status, and a usable inquiry target are required to publish. Price may be “contact for price” if the agent chooses that option. Validate positive numeric price when supplied.

### Food item
- `id`, `slug`, `name`, `status`, `availability`, `category`, `description`, optional `priceAmount`, `priceCurrency`, `portion/size`, `image` with alt text, sort order, timestamps.

### Site settings
- Brand/business name, logo, WhatsApp number, optional phone/email, service areas, currency, locale/timezone if used, social links, homepage copy, inquiry template options, and optional SEO/social preview defaults.

### Optional testimonials
- Quote, display name, optional avatar, permission/approval status, sort order. Do not seed fabricated content.

## 9. Non-functional requirements

- Responsive from small mobile screens through large desktop; no horizontal overflow at 320 CSS px.
- Meet WCAG 2.2 AA as the target: semantic structure, keyboard access, visible focus, sufficient contrast, labels, alt text, reduced motion, and accessible dialogs/menus.
- Optimize for Core Web Vitals: responsive/compressed images, modern formats where supported, reserved image/video dimensions, limited third-party scripts, and sensible loading behavior.
- Protect admin routes and writes server-side; validate inputs on both client and server; sanitize rich text; rate-limit authentication and public endpoints as appropriate; do not expose credentials or private fields in the client bundle.
- Store image assets with access controls and backups appropriate to the selected service. Do not expose precise addresses or unpublished listing data through public APIs.
- Use HTTPS in production, secure session handling, CSRF protection where relevant, and secret management through environment configuration.
- Support graceful error, empty, loading, and offline/failed-network states.
- Set page titles, descriptions, canonical URLs, social previews, sitemap and robots behavior. Add structured data only where facts are accurate and supported.
- Use the client's actual region, currency, language, and service locations. These are configuration inputs, not hard-coded assumptions.

## 10. Analytics and privacy

- Add optional analytics event hooks for `search_submitted`, `listing_viewed`, `whatsapp_clicked` (with inquiry type and listing/item ID, not message contents), and `food_item_viewed`.
- Do not record message text, sensitive personal information, or precise visitor location in analytics.
- Only load nonessential tracking with the consent mechanism required for the relevant jurisdiction. Provide a privacy notice and a path for updating/withdrawing consent if tracking is enabled.

## 11. Acceptance criteria

### Customer experience
- A first-time visitor can identify the service and find the accommodation or food path from the initial screen on desktop and mobile.
- Visitor can search/filter published listings, open a detail page, and start a WhatsApp inquiry whose text identifies the relevant listing.
- Visitor can request help finding accommodation without selecting an existing listing.
- Visitor can browse food items and open a WhatsApp inquiry whose text identifies the selected item.
- WhatsApp number, user-entered values, and text are correctly encoded; malformed or absent number is caught in admin settings and does not create a broken link.
- If an item is unavailable, that state is visible and inquiry copy does not imply availability.
- The site remains usable with keyboard navigation and reduced motion enabled; media failure leaves a meaningful static hero.

### CMS
- Admin can create a draft listing, preview it, publish after required information is present, edit it, mark it unavailable, and archive it.
- Admin changes appear on the public site after the expected publishing/cache behavior, which must be documented.
- Admin can manage food items, image alt text, WhatsApp details, and business service areas without code changes.
- Public users cannot access admin screens or unpublished/private listing data.
- Validation and upload failures are clear, preserve recoverable input, and do not publish partial invalid content.

### Quality
- Main flows work on current versions of major mobile and desktop browsers selected for the project.
- No critical accessibility or security issue is knowingly left in the release candidate.
- Pages provide useful metadata and images do not cause avoidable layout shifts.

## 12. Recommended implementation sequence

1. Confirm brand, service area, currency, WhatsApp number, fees/price policy, listing data, food menu, legal copy, and image permissions.
2. Choose stack and hosting based on the client's maintenance skills, budget, and expected inventory. Favor a managed CMS/backend if it reduces operational burden; keep content access behind server-side authorization.
3. Define design tokens and responsive page shell from the reference direction; use authentic client branding and content.
4. Implement content schemas, admin CRUD, image uploads, authorization, and seed only clearly labeled sample content for development.
5. Build public listing/search/detail and food experiences connected to CMS content.
6. Implement reusable WhatsApp URL/message builders and fallback behavior.
7. Add static hero/poster treatment and a media interface designed for the later clip; add the scroll-linked effect only once the clip and desired motion behavior are available.
8. Prepare deployment, backups, domain/HTTPS, privacy and SEO settings, administrator handoff, and content entry guide.

## 13. Client inputs required before launch

- Business and brand name, logo, colors, preferred typography, domain.
- Operating country/region, service areas, currency, language, timezone.
- WhatsApp business number in international format and any phone/email fallbacks.
- Real listings and current availability, prices/billing units, included fees, amenities, capacity, location precision allowed, images and usage permission.
- Food/menu items, prices/portions, order hours, pickup/delivery options and service area.
- Explanation of agent's role, sourcing process, fees/commissions, verification steps, and any factual trust claims.
- Genuine testimonials and permission to publish, if desired.
- Legal/privacy text and analytics/consent requirements for operating jurisdiction.
- Hero animation clip, poster/fallback image, license, desired crop and any brand overlays.
- Who will administer the CMS and preferred recovery/contact process.

## 14. Build brief for the coding agent

Implement the MVP described in this PRD as a production-quality, accessible, responsive website with a secure CMS for accommodation listings and food items. Treat this document as product requirements, not as permission to invent client facts. First inspect the existing repository and follow its conventions. If the repository has no established stack, propose a small number of suitable stacks based on the hosting and maintenance needs; record the selected choice and rationale before implementation. Keep business facts configurable, use clearly labeled development fixtures only, and never publish fabricated testimonials, verification claims, inventory, prices, or legal assurances. Create the public browsing and WhatsApp conversion flow, protected admin workflows, data validation, image handling, privacy-conscious analytics hooks, and static hero fallback. Make the hero media replaceable so the later client clip can support reduced-motion-safe scroll animation. Document environment variables, deployment, administrator setup, backups, and content operations. Do not implement online booking/payment unless the client adds that scope.
