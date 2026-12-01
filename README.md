# White Fox Boutique - GA4 Stream G-N6VQ0NKG5B (G5B) Verification Suite

Automated verification suite dedicated exclusively to testing GA4 events sent to stream **`G-N6VQ0NKG5B`** and validating that `uid` (User ID) and `custom_debug` are attached across the entire shopping journey.

---

## Client-Ready HTML Audit Report

The complete audit dashboard is saved as a standalone, zero-dependency file:
- **`audit_report.html`**

You can double-click it to open in any browser or print to PDF. It includes:
- Executive Summary & Metrics (Pass rate, verified customer ID `31428170776636`, draft workspace `env-997`).
- Interactive Filter Tabs (All Events, Passing, Issues/Action Items, Legacy Selectors).
- Real-time search filter.
- Prioritized Client Action Plan with exact technical fixes.

---

## Commands

- **Run Automated Test Suite (Stream G5B only)**:
  ```powershell
  npm.cmd run test:events
  ```
- **Live Interactive Watcher (Stream G5B only)**:
  ```powershell
  npm.cmd run test:watch
  ```

From parsing the live container `GTM-W5Z3N5X.json`:

1. **Top-Level GA4 Config Tags**:
   - `GA4 Base Tag Configuration - 10588` (Measurement ID `G-19V0LDS3HR`):
     - Sets parameter `user_id` = `{{dlv - user_id}}` (mapped to `marketing.user_id` in the dataLayer).
   - `GA4 Base Tag Configuration - 10589` (Measurement ID `G-R02VV6JCH9`):
     - Sets parameter `user_id` = `{{dlv - user_id}}` (mapped to `marketing.user_id` in the dataLayer).

2. **GA4 Event Settings (`{{GA4 Event Settings}}`)**:
   - Attached to 33 primary event tags.
   - User Properties sent:
     - `user_id` = `{{DLV - user_properties.customer_id}}`
     - `shop_customer_id` = `{{DLV - user_properties.customer_id}}`
     - `customer_age_bracket` = `{{dlv - Customer Age bracket}}`

3. **Key Distinction to Validate**:
   - **`uid` parameter**: Standard GA4 top-level User ID parameter in network calls.
   - **`up.user_id` / `up.shop_customer_id`**: GA4 User Properties.

---

## 2. Event Catalog Extracted from GTM (26 Unique Events / 90 Tags)

### Core E-Commerce Funnel
1. `page_view` (GA4 - Page View)
2. `view_item_list` (GA4 - Collection View)
3. `select_item` (GA4 - Click Item From Collection Page)
4. `view_item` (GA4 - Item View)
5. `add_to_cart` (GA4 - Add to Cart)
6. `remove_from_cart` (GA4 - Remove From Cart)
7. `view_cart` (GA4 - View Cart)
8. `begin_checkout` (GA4 - Begin Checkout)
9. `add_shipping_info` (GA4 - Add Shipping Info)
10. `add_payment_info` (GA4 - Add Payment Info)
11. `purchase` (GA4 - Purchase)

### Account & Onboarding
12. `login` (GA4 - Login)
13. `sign_up` (GA4 - Sign Up For Account)
14. `email_signup` (GA4 - Email Subscribe)
15. `sms_signup` (GA4 - SMS Subscribe)

### Search & Interactions
16. `search_results` (GA4 - Search)
17. `behavior` (23 distinct tags: mini cart click, main nav, footer nav, ATC button click, checkout buttons, discount code bar, etc.)
18. `banner_click` (GA4 - Homepage Banner Click)
19. `move_to_wishlist` (GA4 Click - cart - move to wishlist)
20. `checkout_upsell_add_to_cart` (GA4 - Checkout Upsell - Add to Cart)
21. `upsell_click` (GA4 Event - Bikini / Sidecart / Carousel Upsells)
22. `announcement_bar_click` (GA4 - Click Announcement Bar)
23. `colour_swatch` (GA4 - Product - colour swatch)
24. `error_toast_message` (GA4 - Event - Error toast message)
25. `experience_impression` (Shoplift - GA4 Event)
26. `{{Event}}` (Custom Event tags for Wishlist, Giveaway, etc.)

---

## 3. How to Run the Tests

### Step 1: Record Authenticated Session with GTM Preview (env-997)
Run this command in your PowerShell terminal:
```powershell
npm.cmd run auth
```
1. A Chromium browser window will open, initializing the **GTM Preview Environment (`env-997`)** on `https://whitefoxboutique.com`, then loading the login page.
2. Enter your email and type the single-use OTP code sent to your inbox.
3. Once logged in and redirected to `/account`, the script automatically saves both your authenticated customer session and your GTM preview cookies to `auth.json`.

---

### Step 2: Run the Verification Suite

#### Option A: Fully Automated E-Commerce Test
```powershell
npm.cmd run test:events
```
- Launches the browser with your saved `auth.json` session.
- Automatically walks through:
  - Homepage (`page_view`, banners)
  - Account status check
  - Collections browse (`view_item_list`)
  - Product page (`view_item`)
  - Add to cart (`add_to_cart`)
  - View cart (`view_cart`)
  - Search (`search_results`)
- Intercepts all GA4 requests in real-time.
- Prints a terminal summary table and exports full audit data to `ga4_test_results.json`.

#### Option C: Launch Tag Assistant Debug Companion
```powershell
npm.cmd run preview
```
- Launches the browser directly into **Google Tag Assistant** (`tagassistant.google.com`) with your preview link and session loaded.
- Click **Connect** to open White Fox with the official floating **"Tag Assistant Connected"** badge.
- View live tag triggers in the Tag Assistant web tab while our CLI logs outgoing GA4 hits simultaneously.
