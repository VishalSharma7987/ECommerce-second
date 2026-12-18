# Finvara Associates — demo website (e-commerce accounting focus)

Demo site for an accounting firm whose main specialty is **e-commerce accounting** for online sellers.
The pages are plain HTML. A small Python server (`server.py`) serves them and also receives the chatbot's enquiries.

## View locally
Double-click `run.bat` (needs Python), or run `python server.py` in this folder and open http://localhost:8080
(Plain `python -m http.server` also shows the site, but the chatbot cannot save enquiries without `server.py`.)

## Structure
- `index.html` — e-commerce-led home page (hero, marketplace strip, specialty, problems/fixes, channels, profit calculator, testimonials, blog teaser)
- `ecommerce-accounting.html` — flagship e-commerce page (with testimonials)
- `ecommerce/*.html` — Amazon, Flipkart, Meesho and Shopify/own-store seller pages
- `services.html` + `services/*.html` — the other services (bookkeeping, GST, tax, payroll, audit, etc.)
- `blog.html` + `blog/*.html` — blog index (category filter) and six guides
- `about.html`, `tools.html` (seller profit, GST, EMI, SIP calculators), `contact.html`, `404.html`
- `leads.html` — private viewer for chatbot enquiries (not indexed, not in the sitemap)
- `css/style.css`, `js/main.js`, `js/bot.js`, `sitemap.xml`, `robots.txt`
- `server.py` — local server + lead capture; `data/leads.jsonl` — saved enquiries (created on first lead)

## Chatbot (lead capture only)
A floating assistant (bottom-right) asks one question at a time and **only collects details** — it gives no advice:
name, where they sell, services needed, business stage, optional notes, **email, phone**, best time to call and consent.
It validates email and phone, shows a summary, then ends with:

> Thank you for connecting with us! If your request is urgent, please contact us on +91 XXXXX XXXXX.
> Otherwise, our team will reach out to you within 24 hours.

- The conversation is **JSON-driven**: the whole flow (`BOT_FLOW`) lives in `_source/build.js`, is embedded in every page as
  `<script type="application/json" id="bot-flow">`, and is run by `js/bot.js`. Change questions, options or the closing message
  by editing `BOT_FLOW` and rebuilding — no engine changes needed.
- Put the real urgent number in `SITE.urgentPhone` (currently the placeholder `+91 XXXXX XXXXX`), then rebuild.
- Enquiries are sent to `BOT_FLOW.endpoint` (`/api/lead`). Locally, `server.py` validates them and appends them to
  `data/leads.jsonl`; open http://localhost:8080/leads.html to view or download them as JSON.
- If sending fails (for example the site is on a static host with no `/api/lead`), the visitor still sees the normal thank-you message,
  and the enquiry is kept **only in that visitor's own browser** (`localStorage`, key `fv-leads-pending`). The client never receives it.
  That is fine for a design demo, but a live site must have a working endpoint — and should show an error instead of the thank-you when sending fails.
- **Local demo only.** `leads.html` has no login. For a live site, point `BOT_FLOW.endpoint` at a real backend or form service
  (with spam protection and a privacy policy) and remove `leads.html` and `server.py` from the deployed files.
  Delete the `data/` folder before sharing this project with anyone.

## Blog and testimonials
- Blog posts are defined in `BLOG_POSTS` (`_source/build.js`). Each one becomes `blog/<slug>.html` with its own SEO tags and article markup.
- Testimonials are **clearly marked "Sample"** and anonymous (business type only). Replace the `TESTIMONIALS` entries with the
  client's real, permitted reviews, then remove the sample note, before launch.

## Content rules followed
No numbers/statistics and no person names in the site content. Calculators start empty. The phone link shows a
plain "Call now" label until the real number is added. The only number shown is the placeholder urgent number in the
chatbot's closing message, which was requested.

## Customising for the real client
Firm details and all page text live in `_source/build.js` (see the `SITE` block at the top). Edit, then regenerate:

    node _source/build.js

Before launch: set the real phone (`phoneRaw`, `urgentPhone`, `whatsapp`), email, address and domain (`SITE.url`) in `SITE`;
connect the contact form (TODO in `js/main.js`) and the chatbot endpoint; add a real map embed; remove `_source/`,
`server.py`, `data/` and `leads.html` from the deployed site.

## Brand & themes
- Logo: an "F" whose middle stroke is a rising growth line. Source files: `assets/logo.svg` (full lockup), `assets/logo-mark.svg`, `assets/favicon.svg`.
  On the site the logo recolours with the active theme.
- Hero illustration: inline SVG (`heroArt()` in `_source/build.js`) — laptop dashboard, parcels, shopping bag and coins.
  To use a real photo instead, replace the `${heroArt()}` call in the home page hero with an `<img>`.
- Theme switcher: floating "Themes" button (bottom-left). Seven themes, remembered in the browser, with an auto-preview mode
  for presentations. Share a specific look with a link, e.g. `http://localhost:8080/?theme=purple`
  (`teal`, `blue`, `forest`, `purple`, `crimson`, `slate`, `ocean`). The chatbot and blog follow the active theme.
- To add or tweak a theme: each theme is one line in `css/style.css` (`[data-theme="..."]`, six base colours) plus one entry in `THEMES` in `_source/build.js`.
