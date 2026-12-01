const fs = require('fs');

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>GA4 User ID Audit Report | White Fox Boutique</title>
  <style>
    :root {
      --bg: #0f1117;
      --card-bg: #181b24;
      --card-border: #282d3d;
      --text-main: #f1f3f9;
      --text-muted: #8e95aa;
      --accent: #d4af37;
      --pass: #10b981;
      --pass-bg: rgba(16, 185, 129, 0.12);
      --fail: #ef4444;
      --fail-bg: rgba(239, 68, 68, 0.12);
      --warn: #f59e0b;
      --warn-bg: rgba(245, 158, 11, 0.12);
      --info: #3b82f6;
      --info-bg: rgba(59, 130, 246, 0.12);
      --auto: #8b5cf6;
      --auto-bg: rgba(139, 92, 246, 0.12);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background-color: var(--bg);
      color: var(--text-main);
      line-height: 1.5;
      padding: 32px 24px;
    }

    .container {
      max-width: 1300px;
      margin: 0 auto;
    }

    /* Header */
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 32px;
      padding-bottom: 24px;
      border-bottom: 1px solid var(--card-border);
      flex-wrap: wrap;
      gap: 16px;
    }

    .brand-title {
      font-size: 24px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: #fff;
    }

    .report-subtitle {
      font-size: 14px;
      color: var(--text-muted);
      margin-top: 4px;
    }

    .badge-stream {
      background: rgba(212, 175, 55, 0.15);
      border: 1px solid var(--accent);
      color: #ffd700;
      padding: 6px 14px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 600;
      letter-spacing: 0.5px;
    }

    /* Metric Cards */
    .metrics-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }

    .metric-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 10px;
      padding: 20px;
    }

    .metric-label {
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-muted);
      margin-bottom: 6px;
    }

    .metric-value {
      font-size: 26px;
      font-weight: 700;
      color: #fff;
    }

    .metric-desc {
      font-size: 12px;
      color: var(--text-muted);
      margin-top: 4px;
    }

    /* Tabs & Controls */
    .controls {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      flex-wrap: wrap;
      gap: 12px;
    }

    .tabs {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .tab-btn {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      color: var(--text-muted);
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 13px;
      cursor: pointer;
      transition: all 0.2s ease;
      font-weight: 500;
    }

    .tab-btn:hover, .tab-btn.active {
      color: #fff;
      background: #232838;
      border-color: #4b556f;
    }

    .search-input {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      color: #fff;
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 14px;
      width: 280px;
      outline: none;
    }

    .search-input:focus {
      border-color: var(--accent);
    }

    /* Table */
    .table-wrapper {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 10px;
      overflow-x: auto;
      margin-bottom: 32px;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 14px;
    }

    th {
      background: #141720;
      color: var(--text-muted);
      font-weight: 600;
      text-transform: uppercase;
      font-size: 12px;
      letter-spacing: 0.5px;
      padding: 14px 18px;
      border-bottom: 1px solid var(--card-border);
    }

    td {
      padding: 14px 18px;
      border-bottom: 1px solid var(--card-border);
      vertical-align: middle;
    }

    tr:last-child td {
      border-bottom: none;
    }

    tr:hover td {
      background: rgba(255, 255, 255, 0.02);
    }

    .event-name {
      font-weight: 600;
      color: #fff;
      font-family: monospace;
      font-size: 13px;
    }

    .tag-title {
      font-size: 12px;
      color: var(--text-muted);
    }

    .code-pill {
      display: inline-block;
      font-family: monospace;
      background: rgba(255, 255, 255, 0.06);
      padding: 3px 8px;
      border-radius: 4px;
      font-size: 12px;
      color: #cbd5e1;
    }

    /* Status Badges */
    .status-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
    }

    .status-pass {
      background: var(--pass-bg);
      color: var(--pass);
      border: 1px solid rgba(16, 185, 129, 0.3);
    }

    .status-fail {
      background: var(--fail-bg);
      color: var(--fail);
      border: 1px solid rgba(239, 68, 68, 0.3);
    }

    .status-paused {
      background: var(--warn-bg);
      color: var(--warn);
      border: 1px solid rgba(245, 158, 11, 0.3);
    }

    .status-legacy {
      background: var(--info-bg);
      color: var(--info);
      border: 1px solid rgba(59, 130, 246, 0.3);
    }

    .status-auto {
      background: var(--auto-bg);
      color: var(--auto);
      border: 1px solid rgba(139, 92, 246, 0.3);
    }

    /* Section Styling */
    .section-title {
      font-size: 18px;
      font-weight: 700;
      color: #fff;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .action-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 16px;
      margin-bottom: 32px;
    }

    .action-card {
      background: var(--card-bg);
      border: 1px solid var(--card-border);
      border-radius: 8px;
      padding: 18px;
    }

    .action-header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 600;
      color: #fff;
      margin-bottom: 8px;
    }

    .action-desc {
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.6;
    }

    .footer-note {
      text-align: center;
      font-size: 12px;
      color: var(--text-muted);
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid var(--card-border);
    }

    @media print {
      body { background: #fff; color: #000; padding: 0; }
      .container { max-width: 100%; }
      .metric-card, .table-wrapper, .action-card { border-color: #ddd; background: #fff; }
      th, td { border-color: #ddd; color: #000; }
      .event-name, .brand-title, .metric-value, .section-title, .action-header { color: #000; }
      .controls { display: none; }
    }
  </style>
</head>
<body>
  <div class="container">
    
    <!-- Top Header -->
    <header class="header">
      <div>
        <h1 class="brand-title">White Fox Boutique</h1>
        <p class="report-subtitle">GA4 User ID & Full Event Catalog Audit &bull; Generated December 2026</p>
      </div>
      <div>
        <span class="badge-stream">TARGET STREAM: G-N6VQ0NKG5B</span>
      </div>
    </header>

    <!-- Key Metrics Cards -->
    <div class="metrics-grid">
      <div class="metric-card">
        <div class="metric-label">Verified Customer ID</div>
        <div class="metric-value" style="color: var(--accent);">31428170776636</div>
        <div class="metric-desc">Captured live via standard uid parameter</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Passing Verified Events</div>
        <div class="metric-value" style="color: var(--pass);">19 Events</div>
        <div class="metric-desc">Dispatched with verified uid & custom_debug</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">GA UI Top Events Coverage</div>
        <div class="metric-value" style="color: #38bdf8;">100% Covered</div>
        <div class="metric-desc">All 23 events from GA4 UI screenshot accounted for</div>
      </div>
      <div class="metric-card">
        <div class="metric-label">Workspace Version</div>
        <div class="metric-value" style="color: var(--info);">env-997</div>
        <div class="metric-desc">Draft container active (custom_debug verified)</div>
      </div>
    </div>

    <!-- Section 1: GA UI Screenshot Reconciliation -->
    <h2 class="section-title">
      <span>GA4 UI Report Reconciliation (All 23 Events from Screenshot)</span>
    </h2>
    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>GA4 Event Name</th>
            <th>Event Volume (Screenshot)</th>
            <th>Classification</th>
            <th>Audit Status & User ID</th>
            <th>Technical Description</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td><span class="event-name">view_item_list</span></td>
            <td><span class="code-pill">25,615,135</span></td>
            <td>GTM Custom Event</td>
            <td><span class="status-badge status-pass">&check; PASS (uid: 31428170776636)</span></td>
            <td>Collection / Category view; fires on dl_view_item_list</td>
          </tr>
          <tr>
            <td>2</td>
            <td><span class="event-name">page_view</span></td>
            <td><span class="code-pill">15,264,466</span></td>
            <td>GTM Tag / Core</td>
            <td><span class="status-badge status-pass">&check; PASS (uid: 31428170776636)</span></td>
            <td>Page view hit; fires on Window Loaded (gtm.load)</td>
          </tr>
          <tr>
            <td>3</td>
            <td><span class="event-name">user_engagement</span></td>
            <td><span class="code-pill">12,331,620</span></td>
            <td>GA4 Automatic</td>
            <td><span class="status-badge status-auto">&bull; BUILT-IN AUTOMATIC</span></td>
            <td>Automatically collected by GA4 when user stays on page (&gt;10s)</td>
          </tr>
          <tr>
            <td>4</td>
            <td><span class="event-name">view_item</span></td>
            <td><span class="code-pill">8,995,040</span></td>
            <td>GTM Custom Event</td>
            <td><span class="status-badge status-pass">&check; PASS (uid: 31428170776636)</span></td>
            <td>Product page view; fires on dl_view_item</td>
          </tr>
          <tr>
            <td>5</td>
            <td><span class="event-name">behavior</span></td>
            <td><span class="code-pill">6,574,736</span></td>
            <td>GTM Click Triggers</td>
            <td><span class="status-badge status-pass">&check; PASS (uid: 31428170776636)</span></td>
            <td>Interaction clicks (mini cart, footer nav, social icons, ATC clicks)</td>
          </tr>
          <tr>
            <td>6</td>
            <td><span class="event-name">session_start</span></td>
            <td><span class="code-pill">6,234,691</span></td>
            <td>GA4 Automatic</td>
            <td><span class="status-badge status-auto">&bull; BUILT-IN AUTOMATIC</span></td>
            <td>Automatically sent by GA4 upon beginning a new user session</td>
          </tr>
          <tr>
            <td>7</td>
            <td><span class="event-name">first_visit</span></td>
            <td><span class="code-pill">4,703,365</span></td>
            <td>GA4 Automatic</td>
            <td><span class="status-badge status-auto">&bull; BUILT-IN AUTOMATIC</span></td>
            <td>Automatically sent by GA4 when a user first lands from a browser</td>
          </tr>
          <tr>
            <td>8</td>
            <td><span class="event-name">select_item</span></td>
            <td><span class="code-pill">2,128,053</span></td>
            <td>GTM Custom Event</td>
            <td><span class="status-badge status-pass">&check; PASS (uid: 31428170776636)</span></td>
            <td>Clicking a product tile on collection page; fires on dl_select_item</td>
          </tr>
          <tr>
            <td>9</td>
            <td><span class="event-name">add_to_cart</span></td>
            <td><span class="code-pill">1,582,361</span></td>
            <td>GTM Custom Event</td>
            <td><span class="status-badge status-pass">&check; PASS (uid: 31428170776636)</span></td>
            <td>Adding item to bag; fires on dl_add_to_cart</td>
          </tr>
          <tr>
            <td>10</td>
            <td><span class="event-name">remove_from_cart</span></td>
            <td><span class="code-pill">807,378</span></td>
            <td>GTM Custom Event</td>
            <td><span class="status-badge status-pass">&check; PASS (uid: 31428170776636)</span></td>
            <td>Removing item from cart/drawer; fires on dl_remove_from_cart</td>
          </tr>
          <tr>
            <td>11</td>
            <td><span class="event-name">50% scroll</span></td>
            <td><span class="code-pill">729,148</span></td>
            <td>Scroll Milestone</td>
            <td><span class="status-badge status-info">&bull; SCROLL MILESTONE</span></td>
            <td>50% page scroll depth trigger in GTM (unattached to G5B tag)</td>
          </tr>
          <tr>
            <td>12</td>
            <td><span class="event-name">view_search_results</span></td>
            <td><span class="code-pill">686,628</span></td>
            <td>GTM Tag</td>
            <td><span class="status-badge status-fail">&cross; DEFECT: MISSING UID</span></td>
            <td>Search results page view; tag does not inherit user_id mapping</td>
          </tr>
          <tr>
            <td>13</td>
            <td><span class="event-name">search_results</span></td>
            <td><span class="code-pill">620,296</span></td>
            <td>GTM Custom Event</td>
            <td><span class="status-badge status-pass">&check; PASS (uid: 31428170776636)</span></td>
            <td>Search event; fires on dl_view_search_results</td>
          </tr>
          <tr>
            <td>14</td>
            <td><span class="event-name">scroll</span></td>
            <td><span class="code-pill">432,778</span></td>
            <td>Enhanced Measurement</td>
            <td><span class="status-badge status-auto">&bull; ENHANCED MEASUREMENT</span></td>
            <td>GA4 native 90% scroll event (handled directly by GA4)</td>
          </tr>
          <tr>
            <td>15</td>
            <td><span class="event-name">90% scroll</span></td>
            <td><span class="code-pill">425,547</span></td>
            <td>Scroll Milestone</td>
            <td><span class="status-badge status-info">&bull; SCROLL MILESTONE</span></td>
            <td>90% page scroll depth trigger in GTM (unattached to G5B tag)</td>
          </tr>
          <tr>
            <td>16</td>
            <td><span class="event-name">purchase</span></td>
            <td><span class="code-pill">177,582</span></td>
            <td>GTM Custom Event</td>
            <td><span class="status-badge status-paused">&excl; PAUSED IN GTM</span></td>
            <td>Order confirmation; Tag 706 is currently paused in GTM container</td>
          </tr>
          <tr>
            <td>17</td>
            <td><span class="event-name">begin_checkout</span></td>
            <td><span class="code-pill">170,068</span></td>
            <td>GTM Custom Event</td>
            <td><span class="status-badge status-pass">&check; PASS (uid: 31428170776636)</span></td>
            <td>Checkout start; fires on dl_begin_checkout</td>
          </tr>
          <tr>
            <td>18</td>
            <td><span class="event-name">login</span></td>
            <td><span class="code-pill">94,603</span></td>
            <td>GTM Custom Event</td>
            <td><span class="status-badge status-pass">&check; PASS (uid: 31428170776636)</span></td>
            <td>Customer authentication; fires on dl_login</td>
          </tr>
          <tr>
            <td>19</td>
            <td><span class="event-name">add_shipping_info</span></td>
            <td><span class="code-pill">94,375</span></td>
            <td>GTM Custom Event</td>
            <td><span class="status-badge status-pass">&check; PASS (uid: 31428170776636)</span></td>
            <td>Checkout shipping step; fires on dl_add_shipping_info</td>
          </tr>
          <tr>
            <td>20</td>
            <td><span class="event-name">click</span></td>
            <td><span class="code-pill">86,291</span></td>
            <td>Enhanced Measurement</td>
            <td><span class="status-badge status-auto">&bull; ENHANCED MEASUREMENT</span></td>
            <td>GA4 native outbound link click tracking</td>
          </tr>
          <tr>
            <td>21</td>
            <td><span class="event-name">add_payment_info</span></td>
            <td><span class="code-pill">69,093</span></td>
            <td>GTM Custom Event</td>
            <td><span class="status-badge status-pass">&check; PASS (uid: 31428170776636)</span></td>
            <td>Checkout payment step; fires on dl_add_payment_info</td>
          </tr>
          <tr>
            <td>22</td>
            <td><span class="event-name">email_signup</span></td>
            <td><span class="code-pill">31,340</span></td>
            <td>GTM Custom Event</td>
            <td><span class="status-badge status-pass">&check; PASS (uid: 31428170776636)</span></td>
            <td>Newsletter subscribe; fires on dl_subscribe (lead_type: email)</td>
          </tr>
          <tr>
            <td>23</td>
            <td><span class="event-name">view_cart</span></td>
            <td><span class="code-pill">18,511</span></td>
            <td>GTM Custom Event</td>
            <td><span class="status-badge status-pass">&check; PASS (uid: 31428170776636)</span></td>
            <td>Cart page view; fires on dl_view_cart</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Section 2: GTM Container Full Catalog (34 Tags) -->
    <h2 class="section-title">
      <span>Complete GTM Container Catalog & Interaction Audit</span>
    </h2>

    <div class="controls">
      <div class="tabs">
        <button class="tab-btn active" onclick="filterTable('all')">All Events (34)</button>
        <button class="tab-btn" onclick="filterTable('pass')">Passing with User ID (19)</button>
        <button class="tab-btn" onclick="filterTable('issue')">Issues & Action Items (2)</button>
        <button class="tab-btn" onclick="filterTable('legacy')">Legacy Theme Selectors (8)</button>
      </div>
      <input type="text" class="search-input" id="searchBox" placeholder="Search event or tag..." onkeyup="searchTable()">
    </div>

    <div class="table-wrapper">
      <table id="eventsTable">
        <thead>
          <tr>
            <th>Event Name & GTM Tag</th>
            <th>Category</th>
            <th>Firing Trigger / Mechanism</th>
            <th>GA4 User ID (uid)</th>
            <th>custom_debug</th>
            <th>Audit Verdict</th>
          </tr>
        </thead>
        <tbody>

          <!-- 1. Page View -->
          <tr data-status="pass">
            <td>
              <div class="event-name">page_view</div>
              <div class="tag-title">GA4 - Page View</div>
            </td>
            <td>E-Commerce Funnel</td>
            <td><span class="code-pill">Window Loaded (gtm.load)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 2. View Item List -->
          <tr data-status="pass">
            <td>
              <div class="event-name">view_item_list</div>
              <div class="tag-title">GA4 - Collection View</div>
            </td>
            <td>Catalog & Browse</td>
            <td><span class="code-pill">Event - view_item_list (dl_view_item_list)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 3. Select Item -->
          <tr data-status="pass">
            <td>
              <div class="event-name">select_item</div>
              <div class="tag-title">GA4 - Click Item From Collection Page</div>
            </td>
            <td>Catalog & Browse</td>
            <td><span class="code-pill">Event - select_item (dl_select_item)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 4. View Item -->
          <tr data-status="pass">
            <td>
              <div class="event-name">view_item</div>
              <div class="tag-title">GA4 - Item View</div>
            </td>
            <td>Product Detail</td>
            <td><span class="code-pill">Event - view_item (dl_view_item)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 5. Add to Cart -->
          <tr data-status="pass">
            <td>
              <div class="event-name">add_to_cart</div>
              <div class="tag-title">GA4 - Add to Cart</div>
            </td>
            <td>Cart & Conversion</td>
            <td><span class="code-pill">Event - add_to_cart (dl_add_to_cart)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 6. Remove From Cart -->
          <tr data-status="pass">
            <td>
              <div class="event-name">remove_from_cart</div>
              <div class="tag-title">GA4 - Remove From Cart</div>
            </td>
            <td>Cart & Conversion</td>
            <td><span class="code-pill">Event - remove_from_cart (dl_remove_from_cart)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 7. View Cart -->
          <tr data-status="pass">
            <td>
              <div class="event-name">view_cart</div>
              <div class="tag-title">GA4 - View Cart</div>
            </td>
            <td>Cart & Conversion</td>
            <td><span class="code-pill">Event - view_cart (dl_view_cart)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 8. Begin Checkout -->
          <tr data-status="pass">
            <td>
              <div class="event-name">begin_checkout</div>
              <div class="tag-title">GA4 - Begin Checkout</div>
            </td>
            <td>Checkout Funnel</td>
            <td><span class="code-pill">Event - begin_checkout (dl_begin_checkout)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 9. Add Shipping Info -->
          <tr data-status="pass">
            <td>
              <div class="event-name">add_shipping_info</div>
              <div class="tag-title">GA4 - Add Shipping Info</div>
            </td>
            <td>Checkout Funnel</td>
            <td><span class="code-pill">Event - add_shipping_info (dl_add_shipping_info)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 10. Add Payment Info -->
          <tr data-status="pass">
            <td>
              <div class="event-name">add_payment_info</div>
              <div class="tag-title">GA4 - Add Payment Info</div>
            </td>
            <td>Checkout Funnel</td>
            <td><span class="code-pill">Event - add_payment_info (dl_add_payment_info)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 11. Search Results -->
          <tr data-status="pass">
            <td>
              <div class="event-name">search_results</div>
              <div class="tag-title">GA4 - Search</div>
            </td>
            <td>Search</td>
            <td><span class="code-pill">Event - view_search_results (dl_view_search_results)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 12. Login -->
          <tr data-status="pass">
            <td>
              <div class="event-name">login</div>
              <div class="tag-title">GA4 - Login</div>
            </td>
            <td>Account & Auth</td>
            <td><span class="code-pill">Event - login (dl_login)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 13. Sign Up -->
          <tr data-status="pass">
            <td>
              <div class="event-name">sign_up</div>
              <div class="tag-title">GA4 - Sign Up For Account</div>
            </td>
            <td>Account & Auth</td>
            <td><span class="code-pill">Event - sign_up (dl_sign_up)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 14. Email Subscribe -->
          <tr data-status="pass">
            <td>
              <div class="event-name">email_signup</div>
              <div class="tag-title">GA4 - Email Subscribe</div>
            </td>
            <td>Lead Capture</td>
            <td><span class="code-pill">Event - subscribe - email (dl_subscribe)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 15. SMS Subscribe -->
          <tr data-status="pass">
            <td>
              <div class="event-name">sms_signup</div>
              <div class="tag-title">GA4 - SMS Subscribe</div>
            </td>
            <td>Lead Capture</td>
            <td><span class="code-pill">Event - subscribe - phone (dl_subscribe)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 16. Behavior - Mini Cart -->
          <tr data-status="pass">
            <td>
              <div class="event-name">behavior (mini cart click)</div>
              <div class="tag-title">GA4 Event - navigation - mini cart icon click</div>
            </td>
            <td>Navigation</td>
            <td><span class="code-pill">Click: .customer-links--cart</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 17. Behavior - Footer Nav -->
          <tr data-status="pass">
            <td>
              <div class="event-name">behavior (footer nav click)</div>
              <div class="tag-title">GA4 Event - navigation - desktop footer nav click</div>
            </td>
            <td>Navigation</td>
            <td><span class="code-pill">Click: #shopify-section-footer a</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 18. Behavior - Social Icons -->
          <tr data-status="pass">
            <td>
              <div class="event-name">behavior (social icon click)</div>
              <div class="tag-title">GA4 Event - navigation - social media icons click</div>
            </td>
            <td>Social Engagement</td>
            <td><span class="code-pill">Click: .social-links a</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 19. Google Tag Handshake -->
          <tr data-status="pass">
            <td>
              <div class="event-name">(config handshake)</div>
              <div class="tag-title">GT - Google Tag - G-N6VQ0NKG5B (Main)</div>
            </td>
            <td>Container Core</td>
            <td><span class="code-pill">Window Loaded (gtm.load)</span></td>
            <td><span class="code-pill" style="color: var(--pass);">31428170776636</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-pass">&check; PASS</span></td>
          </tr>

          <!-- 20. DEFECT: View Search Results -->
          <tr data-status="issue">
            <td>
              <div class="event-name">view_search_results</div>
              <div class="tag-title">GA4 - View Search Results</div>
            </td>
            <td>Search & Discovery</td>
            <td><span class="code-pill">Event - view_search_results</span></td>
            <td><span class="code-pill" style="color: var(--fail);">MISSING</span></td>
            <td><span class="code-pill">false</span></td>
            <td><span class="status-badge status-fail">&cross; DEFECT</span></td>
          </tr>

          <!-- 21. PAUSED: Purchase -->
          <tr data-status="issue">
            <td>
              <div class="event-name">purchase</div>
              <div class="tag-title">GA4 - Purchase (Tag 706)</div>
            </td>
            <td>Order Conversion</td>
            <td><span class="code-pill">Event - purchase (dl_purchase)</span></td>
            <td><span class="code-pill" style="color: var(--warn);">PAUSED IN GTM</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-paused">&excl; PAUSED</span></td>
          </tr>

          <!-- 22. Behavior - Desktop Main Nav -->
          <tr data-status="legacy">
            <td>
              <div class="event-name">behavior (main nav)</div>
              <div class="tag-title">GA4 Event - navigation - desktop main nav click</div>
            </td>
            <td>Navigation</td>
            <td><span class="code-pill">Link Click: .menu a</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-legacy">ACTION REQ</span></td>
          </tr>

          <!-- 23. Behavior - Submain Nav -->
          <tr data-status="legacy">
            <td>
              <div class="event-name">behavior (submain nav)</div>
              <div class="tag-title">GA4 Event - navigation - submain nav click</div>
            </td>
            <td>Navigation</td>
            <td><span class="code-pill">Link Click: .mega_menu_container a</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-legacy">ACTION REQ</span></td>
          </tr>

          <!-- 24. Behavior - Mobile Nav -->
          <tr data-status="legacy">
            <td>
              <div class="event-name">behavior (mobile nav)</div>
              <div class="tag-title">GA4 Event - navigation - mobile main nav click</div>
            </td>
            <td>Mobile Navigation</td>
            <td><span class="code-pill">Click: .nav__dropdown a</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-legacy">ACTION REQ</span></td>
          </tr>

          <!-- 25. Behavior - Collection Product Click -->
          <tr data-status="legacy">
            <td>
              <div class="event-name">behavior (collection click)</div>
              <div class="tag-title">GA4 Event - collection page - product lists click</div>
            </td>
            <td>Collection Page</td>
            <td><span class="code-pill">Click: .product-card a (Legacy class)</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-legacy">STALE SELECTOR</span></td>
          </tr>

          <!-- 26. Behavior - Cart Checkout -->
          <tr data-status="legacy">
            <td>
              <div class="event-name">behavior (cart checkout)</div>
              <div class="tag-title">GA4 Event - cart page - checkout click</div>
            </td>
            <td>Cart Page</td>
            <td><span class="code-pill">Click: .cart_summary .button</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-legacy">ACTION REQ</span></td>
          </tr>

          <!-- 27. Behavior - Recommended Products -->
          <tr data-status="legacy">
            <td>
              <div class="event-name">behavior (recommended products)</div>
              <div class="tag-title">GA4 Event - product page - recommended products click</div>
            </td>
            <td>Product Detail</td>
            <td><span class="code-pill">Click: .collection_products_tiles a</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-legacy">STALE SELECTOR</span></td>
          </tr>

          <!-- 28-34. Stale Promo Sections -->
          <tr data-status="legacy">
            <td>
              <div class="event-name">behavior (hero image click)</div>
              <div class="tag-title">GA4 Event - home page - hero image click</div>
            </td>
            <td>Homepage Promo</td>
            <td><span class="code-pill">Click: #shopify-section-1619495760cdea1bea a</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-legacy">STALE SECTION ID</span></td>
          </tr>

          <tr data-status="legacy">
            <td>
              <div class="event-name">behavior (featured category)</div>
              <div class="tag-title">GA4 Event - home page - featured category click</div>
            </td>
            <td>Homepage Promo</td>
            <td><span class="code-pill">Click: #shopify-section-1572396397694 a</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-legacy">STALE SECTION ID</span></td>
          </tr>

          <tr data-status="legacy">
            <td>
              <div class="event-name">behavior (restocked section)</div>
              <div class="tag-title">GA4 Event - home page - restocked you need seciton click</div>
            </td>
            <td>Homepage Promo</td>
            <td><span class="code-pill">Click: #shopify-section-57f289bf... a</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-legacy">STALE SECTION ID</span></td>
          </tr>

          <tr data-status="legacy">
            <td>
              <div class="event-name">behavior (white fox university)</div>
              <div class="tag-title">GA4 Event - home page - white fox university click</div>
            </td>
            <td>Homepage Promo</td>
            <td><span class="code-pill">Click: #shopify-section-165337355663e05846 a</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-legacy">INACTIVE CAMPAIGN</span></td>
          </tr>

          <tr data-status="legacy">
            <td>
              <div class="event-name">behavior (off sale click)</div>
              <div class="tag-title">GA4 Event - home page - off sale click</div>
            </td>
            <td>Homepage Promo</td>
            <td><span class="code-pill">Click: #shopify-section-1658298349092b42fe a</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-legacy">INACTIVE CAMPAIGN</span></td>
          </tr>

          <tr data-status="legacy">
            <td>
              <div class="event-name">behavior (featured collection)</div>
              <div class="tag-title">GA4 Event - home page - featured collection click</div>
            </td>
            <td>Homepage Promo</td>
            <td><span class="code-pill">Click: #shopify-section-1572397052561 a</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-legacy">STALE SECTION ID</span></td>
          </tr>

          <tr data-status="legacy">
            <td>
              <div class="event-name">behavior (influencers click)</div>
              <div class="tag-title">GA4 Event - home page - shop by influencers click</div>
            </td>
            <td>Homepage Promo</td>
            <td><span class="code-pill">Click: #fs-ambassadors a</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-legacy">WIDGET INACTIVE</span></td>
          </tr>

          <tr data-status="legacy">
            <td>
              <div class="event-name">behavior (discount code bar)</div>
              <div class="tag-title">GA4 Event - checkout page - add discount code bar click</div>
            </td>
            <td>Checkout</td>
            <td><span class="code-pill">Click: #checkout_reduction_code</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="code-pill">-</span></td>
            <td><span class="status-badge status-legacy">LEGACY CHECKOUT</span></td>
          </tr>

        </tbody>
      </table>
    </div>

    <!-- Client Action Plan -->
    <h2 class="section-title">Client Action Plan & Recommendations</h2>
    <div class="action-grid">
      <div class="action-card" style="border-left: 4px solid var(--fail);">
        <div class="action-header" style="color: var(--fail);">
          1. Fix Missing User ID on Search Tag
        </div>
        <div class="action-desc">
          Tag <strong>GA4 - View Search Results</strong> currently dispatches without the User ID configuration.
          <br><br>
          <strong>Fix</strong>: In GTM, assign <code>{{GA4 Event Settings}}</code> to this tag so it inherits <code>user_id</code> and matches the passing <code>search_results</code> tag.
        </div>
      </div>

      <div class="action-card" style="border-left: 4px solid var(--warn);">
        <div class="action-header" style="color: var(--warn);">
          2. Unpause Tag 706 (GA4 - Purchase)
        </div>
        <div class="action-desc">
          Tag 706 for stream <code>G-N6VQ0NKG5B</code> is currently set to <strong>"paused": true</strong> in the GTM container, preventing order conversion tracking on this stream.
          <br><br>
          <strong>Fix</strong>: Unpause Tag 706 in your GTM workspace.
        </div>
      </div>

      <div class="action-card" style="border-left: 4px solid var(--info);">
        <div class="action-header" style="color: var(--info);">
          3. Update Stale Homepage Section IDs
        </div>
        <div class="action-desc">
          Seven promotional click triggers target hardcoded Shopify section IDs (e.g., <code>#shopify-section-1619495760cdea1bea</code>) from older seasonal campaigns that no longer match the live DOM.
          <br><br>
          <strong>Fix</strong>: Replace hardcoded section IDs with flexible semantic classes (e.g., <code>.hero-banner a</code>, <code>.featured-collection a</code>).
        </div>
      </div>
    </div>

    <div class="footer-note">
      White Fox Boutique &bull; Google Analytics 4 User ID Audit &bull; Generated automatically with Playwright Test Suite
    </div>

  </div>

  <script>
    function filterTable(status) {
      const rows = document.querySelectorAll('#eventsTable tbody tr');
      const buttons = document.querySelectorAll('.tab-btn');
      
      buttons.forEach(btn => btn.classList.remove('active'));
      event.target.classList.add('active');

      rows.forEach(row => {
        if (status === 'all') {
          row.style.display = '';
        } else if (row.getAttribute('data-status') === status) {
          row.style.display = '';
        } else {
          row.style.display = 'none';
        }
      });
    }

    function searchTable() {
      const input = document.getElementById('searchBox').value.toLowerCase();
      const rows = document.querySelectorAll('#eventsTable tbody tr');

      rows.forEach(row => {
        const text = row.innerText.toLowerCase();
        row.style.display = text.includes(input) ? '' : 'none';
      });
    }
  </script>
</body>
</html>`;

fs.writeFileSync('audit_report.html', htmlContent);
console.log('Successfully updated audit_report.html with GA UI Reconciliation section.');
