# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

User-selected: Next.js App Router + TypeScript, with Node's built-in `node:sqlite` for persistence and a custom signed-session auth layer. Code-first build path recorded in `.impeccable/config.json`.

## Users

- **Shoppers:** students, hobbyists, and small robotics teams in Kerala who want a project-specific kit rather than loose components. They arrive, sign in with email/password, compare a small set of kits, and buy one without a cart.
- **Store owner (admin):** operates the business from Alappuzha, logs in with a separate ID and password, checks what was ordered and paid, and prints dated dispatch slips for packing and shipping.

## Product Purpose

Sell, display, and take payment for robotics project kits. Success means a shopper can complete a purchase in a few steps, and the owner can turn that order into a printed, addressed dispatch slip without hunting through data.

## Positioning

Kits are curated per finished project: the buyer chooses an outcome (for example, a line-following rover) and receives the exact component list for it, instead of assembling a shopping cart from a generic parts catalogue.

## Operating Context

- Authenticated storefront with Home, Products, About, Contact, Profile, checkout and order confirmation.
- Admin area with separate credentials: order details, sales report, billing, payment details, and a printout of all orders placed on a selected date with name, phone, address and items.
- Shipping is limited to Kerala addresses; pincode entry is validated as a Kerala PIN.
- No cart. Each purchase is a single kit with a quantity.
- Payments use Razorpay when keys are configured; otherwise a clearly labelled demo checkout records orders locally so the full flow can be verified before keys exist.

## Capabilities and Constraints

- Email/password account creation and sign-in; separate admin ID/password.
- Product cards on home; full product details shown in a pop-up container rather than a long home page.
- Profile: editable name, username, alternative number and address; phone number and email are fixed; logout available.
- Product catalogue details include the components inside each kit.
- Contact page shows zapolabs@gmail.com and a message form.
- Demo catalogue is explicitly labelled as placeholder until the owner verifies real products, prices and photos.
- Open decisions: real product data, live payment keys, delivery charges, and dispatch status workflow.

## Brand Commitments

- Company name: **Zapo Store**. Location: **Alappuzha, Kerala**. Contact email: **zapolabs@gmail.com**.
- Storefront theme is pinned by the owner: dark, neon purple shades, liquid-glass effect, very standard and minimal, minimal text, readable, optimised for mobile and desktop.
- Admin panel is explicitly exempt from the storefront theme: optimised for navigation and ease of use.
- User pages must be easy to navigate. The user supplied a reference for the welcome-page feel (nexdash.com) but not a visual system to copy.

## Evidence on Hand

No real product photography, prices, component lists, testimonials, or sales data were supplied. All catalogue items and figures in the first build are labelled demonstration content and must be replaced with verified owner data before launch.

## Product Principles

1. One kit, one price, one checkout — never a cart.
2. The home page stays short; depth lives in a details overlay and dedicated product pages.
3. Every address collected must be deliverable inside Kerala.
4. Admin work is an operational task: legible tables, one date filter, print-ready output.
5. Placeholder facts are labelled, never passed off as real business claims.

## Accessibility & Inclusion

Responsive on mobile and desktop, readable type with minimal copy, keyboard-reachable controls and labelled forms. No additional accessibility standard was specified.
