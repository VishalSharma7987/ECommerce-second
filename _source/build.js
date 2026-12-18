/* Static site generator for the demo site.
   Run:  node _source/build.js   (from C:\TEST)
   Output: plain HTML files in the project root + /services, sitemap.xml, robots.txt */
const fs = require('fs');
const path = require('path');
const OUT = path.resolve(__dirname, '..');

/* ------------------------------------------------------------------ */
/* SITE SETTINGS — replace these with the client's real details        */
/* ------------------------------------------------------------------ */
const SITE = {
  name: 'Finvara Associates',
  brand: 'Finvara',
  sub: 'Associates',
  tagline: 'Accounting, GST & Tax Services in India',
  phone: 'Call now',
  phoneRaw: '+91XXXXXXXXXX',
  urgentPhone: '+91 XXXXX XXXXX', // shown in the chatbot's closing message — put the client's real number here
  whatsapp: '91XXXXXXXXXX',
  email: 'hello@finvara.example',
  address: 'Business Plaza, Your Locality, Your City, India',
  hours: 'Monday to Saturday, by appointment',
  url: 'https://www.finvara.example'
};

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ------------------------------------------------------------------ */
/* ICONS (inline SVG, Lucide-style strokes)                            */
/* ------------------------------------------------------------------ */
const ICONS = {
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  out: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>',
  in: '<path d="M17 7 7 17"/><path d="M17 17H7V7"/>',
  calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8"/><path d="M16 14v4M8 14h.01M12 14h.01M8 18h.01M12 18h.01M8 10h.01M12 10h.01M16 10h.01"/>',
  receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  trend: '<path d="M22 7 13.5 15.5 8.5 10.5 2 17"/><path d="M16 7h6v6"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M16 13H8M16 17H8M10 9H8"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22z"/>',
  up: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  youtube: '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 14l4-4 4 4 5-6"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>'
};
Object.assign(ICONS, {
  package: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>'
});
const icon = (n, cls = '') =>
  `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICONS[n]}</svg>`;

/* ------------------------------------------------------------------ */
/* SERVICES DATA                                                       */
/* ------------------------------------------------------------------ */
const CATS = { accounting: 'Accounting', tax: 'Tax & Compliance', advisory: 'Advisory & Assurance' };
const SERVICES = [
  {
    slug: 'ecommerce-accounting', href: 'ecommerce-accounting.html', featured: true, icon: 'cart', cat: 'accounting', title: 'E-commerce Accounting',
    short: 'Marketplace settlements, fees, returns, multi-state GST and profit by channel — our core specialty.',
    intro: 'Selling online brings payouts that never match, fees that change by category and tax that differs by state. We turn it into clean books and clear profit.',
    includes: [], who: '', faqs: []
  },
  {
    slug: 'accounting-bookkeeping', icon: 'book', cat: 'accounting', title: 'Accounting & Bookkeeping',
    short: 'Accurate, reconciled books every month, so you always know where your business stands.',
    intro: 'Good decisions need reliable numbers. We record, classify and reconcile every transaction, then hand you clear monthly reports instead of a pile of vouchers.',
    includes: ['Daily or weekly recording of sales, purchases, expenses and journals', 'Bank, card, UPI and wallet reconciliation', 'Monthly profit & loss, balance sheet and cash-flow reports', 'Setup and migration on Tally, Zoho Books, QuickBooks or Busy', 'Year-end closing and finalisation of accounts', 'Clean-up of backlogs and previous-year records'],
    who: 'Small and mid-sized businesses, traders, service providers and professionals who want dependable monthly books without hiring a full-time accountant.',
    faqs: [['Which accounting software do you work with?', 'We work on Tally, Zoho Books, QuickBooks, Busy and Excel-based setups. If you already use something, we usually continue with it.'], ['Can you fix books that are months behind?', 'Yes. We start with a backlog clean-up, reconcile everything to bank statements and then move you to a regular monthly routine.']]
  },
  {
    slug: 'accounts-outsourcing', icon: 'building', cat: 'accounting', title: 'Accounts Outsourcing',
    short: 'A complete accounts department on call, without the cost of hiring and managing a team.',
    intro: 'Instead of recruiting, training and supervising an in-house team, you get a dedicated accounts desk that handles the full cycle — entries, reconciliations, compliance and reporting — for one predictable monthly fee.',
    includes: ['A dedicated accountant plus a reviewing CA for your business', 'End-to-end bookkeeping, payables and receivables', 'GST, TDS and payroll compliance handled on a fixed calendar', 'Monthly MIS and management reports', 'Secure cloud access to documents and ledgers', 'Scalable support as your transaction volume grows'],
    who: 'Growing companies, startups and group entities that want professional accounts without building an in-house finance team.',
    faqs: [['Will I have a single point of contact?', 'Yes. You get a named account manager along with a backup, so queries never wait on one person.'], ['Is my financial data safe?', 'We use access-controlled cloud tools, role-based permissions and confidentiality agreements as standard.']]
  },
  {
    slug: 'accounts-payable', icon: 'out', cat: 'accounting', title: 'Accounts Payable',
    short: 'Vendor bills verified, TDS deducted correctly and payments made on time.',
    intro: 'Late payments strain vendor relationships and wrong deductions create notices. We manage the full payables cycle so every bill is verified, every deduction is right and every payment is on schedule.',
    includes: ['Vendor bill verification and booking', 'TDS deduction, deposit and return filing', 'MSME vendor payment-timeline tracking', 'Payment scheduling and approval workflow', 'Vendor ledger reconciliation and statement matching', 'Ageing reports for payables and cash planning'],
    who: 'Businesses with a steady flow of vendor invoices — traders, manufacturers, agencies and project-based companies.',
    faqs: [['Will you make payments on our behalf?', 'We prepare the payment run and share it for your approval. Release of funds stays in your control.'], ['How do you handle TDS on vendor payments?', 'We check the section and rate on each bill, deduct correctly, deposit on time and file the quarterly returns.']]
  },
  {
    slug: 'accounts-receivable', icon: 'in', cat: 'accounting', title: 'Accounts Receivable',
    short: 'Faster collections through timely invoicing, follow-ups and clear receivables reporting.',
    intro: 'Profit on paper does not pay salaries. We tighten the path from invoice to cash with prompt billing, structured follow-ups and full visibility into who owes what, and since when.',
    includes: ['GST-compliant invoice, credit note and debit note preparation', 'Customer ledger maintenance and receipt matching', 'Scheduled payment reminders and follow-up tracking', 'Ageing analysis and overdue summaries', 'Advance and TDS-receivable reconciliation with your tax credit statement', 'Monthly collection and cash-flow outlook'],
    who: 'Business-to-business companies, agencies and professionals who invoice on credit and want to reduce outstanding dues.',
    faqs: [['Do you contact our customers for payment?', 'We can send polite reminders in your name, or simply prepare the follow-up list for your team — your choice.'], ['Can you reconcile customer TDS credits?', 'Yes. We match TDS deducted by customers against your tax credit statement so that no credit is lost.']]
  },
  {
    slug: 'tax-preparation-planning', icon: 'calc', cat: 'tax', title: 'Tax Preparation & Planning',
    short: 'Accurate returns, on-time filing and planning that lawfully lowers your tax bill.',
    intro: 'Tax saved through planning is worth more than tax managed after the year ends. We prepare and file your returns correctly and plan ahead so there are no last-minute surprises.',
    includes: ['Income tax return filing for individuals, firms and companies', 'Advance tax estimation and reminders', 'TDS and TCS return preparation and filing', 'Capital gains computation for shares, mutual funds and property', 'A tax-saving plan across deductions and structures', 'Assistance with tax notices and assessments'],
    who: 'Salaried professionals with other income, business owners, freelancers, firms and companies.',
    faqs: [['When should I start tax planning?', 'At the start of the financial year. Planning in the final weeks leaves very few options; planning early leaves many.'], ['Can you help if I received an income tax notice?', 'Yes. We review the notice, prepare the response and support you through the process.']]
  },
  {
    slug: 'gst-registration-returns', icon: 'receipt', cat: 'tax', title: 'GST Registration & Returns',
    short: 'Registration, monthly returns, reconciliation and notices — handled by GST specialists.',
    intro: 'GST compliance is a monthly discipline. We keep you registered, reconciled and filed on time, and we handle the department when it writes back.',
    includes: ['New GST registration and amendments', 'Monthly GST return preparation and filing', 'Input tax credit reconciliation with the GST portal', 'Annual return and reconciliation statement', 'LUT, refunds and export documentation support', 'Notice replies, cancellations and revocations'],
    who: 'Every GST-registered business, plus new businesses that need to register.',
    faqs: [['Do I need GST registration?', 'It depends on turnover, the nature of your supplies and whether you sell across states or online. We check your situation and tell you plainly.'], ['What if I missed filing some returns?', 'We assess the pending periods, file in the right order and advise on late fees and interest.']]
  },
  {
    slug: 'payroll-services', icon: 'users', cat: 'tax', title: 'Payroll Services',
    short: 'Accurate salaries, PF, ESI and TDS — processed on time, every month.',
    intro: 'Payroll errors cost trust. We calculate, process and report salaries with all statutory deductions in order, so your team is paid right and on time.',
    includes: ['Monthly salary computation and payslips', 'PF, ESI and professional tax registration and returns', 'TDS on salary and salary TDS certificates', 'Attendance, leave and reimbursement processing', 'Joining, exit and full-and-final settlement', 'Payroll registers and cost reports for management'],
    who: 'Companies and firms with teams from a handful to a few hundred employees.',
    faqs: [['Can you start mid-year?', 'Yes. We import year-to-date data and continue seamlessly, including correct TDS projections.'], ['Do you handle PF and ESI registrations?', 'Yes — from new registrations to monthly returns and employee onboarding.']]
  },
  {
    slug: 'audit-assurance', icon: 'shield', cat: 'advisory', title: 'Audit & Assurance',
    short: 'Independent audits and reviews that build confidence with lenders, investors and regulators.',
    intro: 'A well-run audit does more than satisfy a requirement. It reveals control gaps, corrects errors early and gives stakeholders confidence in your numbers.',
    includes: ['Statutory audit support for companies and LLPs', 'Tax audit under the Income Tax Act', 'Internal audit and process-control reviews', 'Stock, fixed-asset and cash verification', 'GST audit and compliance health checks', 'Audit-ready file preparation and management letters'],
    who: 'Companies, LLPs, firms and trusts that need statutory or tax audits, or want an independent check on their books and controls.',
    faqs: [['How long does an audit take?', 'It depends on size and how organised your records are. We share a timeline and a document checklist up front so the process stays quick.'], ['What is a compliance health check?', 'A short review of your books and filings that flags risks and quick fixes before they become notices.']]
  },
  {
    slug: 'financial-planning', icon: 'trend', cat: 'advisory', title: 'Financial Planning',
    short: 'Budgets, cash-flow forecasts and MIS that turn numbers into confident decisions.',
    intro: 'Knowing where you are is good; knowing where you will be is better. We build the forecasts and dashboards that help you plan hiring, expansion and funding with clarity.',
    includes: ['Annual budgets and variance tracking', 'Rolling cash-flow forecasts', 'Monthly MIS dashboards with key KPIs', 'Project reports and projections for bank loans', 'Break-even and pricing analysis', 'Tax-aware investment and growth planning'],
    who: 'Founders and owners planning growth, raising funds or applying for finance.',
    faqs: [['Do you prepare reports for bank loans?', 'Yes — project reports, CMA data and projections in the format lenders expect.'], ['How often will we review the plan?', 'Typically monthly, with a deeper quarterly review.']]
  },
  {
    slug: 'business-consulting', icon: 'briefcase', cat: 'advisory', title: 'Business Consulting & Registration',
    short: 'The right structure, registrations and filings — from day one and as you grow.',
    intro: 'Early choices — structure, registrations, compliances — shape your tax and risk for years. We help you make them right and stay compliant as the business grows.',
    includes: ['Choosing between proprietorship, partnership, LLP and company', 'Incorporation, GST, Udyam (MSME) and other registrations', 'ROC annual filings and secretarial compliance', 'A compliance calendar tailored to your business', 'Guidance on restructuring and closure', 'Support with departmental notices and assessments'],
    who: 'New founders, family businesses and established firms changing structure or entering new states.',
    faqs: [['Which business structure is best for me?', 'It depends on liability, funding plans, tax and compliance cost. We compare the options for your case before you decide.'], ['Do you help after incorporation?', 'Yes. We continue with books, GST, ROC filings and annual compliance.']]
  }
];

const GENERIC_FAQS = [
  ['How is pricing decided?', 'After a free call we scope the work and send a written quote based on transaction volume and the services you need. There are no hidden charges.'],
  ['Can we hire you for just this one service?', 'Absolutely. Many clients start with a single service and add others as they grow.'],
  ['Do you serve clients outside our city?', 'Yes. We work online across India using secure document sharing, with phone or video calls and an office to visit by appointment.']
];

const PROCESS = [
  ['Free call', 'Tell us about your business, volumes and pain points. We listen first and suggest only what you actually need.', 'phone'],
  ['Scope & setup', 'We agree the services, take secure access to your data and set up a compliance calendar.', 'layers'],
  ['Monthly delivery', 'We record, reconcile and file on schedule — you get on with running the business.', 'refresh'],
  ['Review & improve', 'Each month you receive a plain-language summary and an action list to keep improving.', 'chart']
];

const MARKETS = ['Amazon', 'Flipkart', 'Meesho', 'Myntra', 'Ajio', 'Nykaa', 'JioMart', 'Snapdeal', 'Shopify', 'WooCommerce', 'Razorpay', 'PayU'];

const ECOM_FEATURES = [
  ['refresh', 'Settlement reconciliation', 'Every payout matched to orders, fees, returns and adjustments — with a clear list of what is short, pending or disputed.'],
  ['tag', 'Fees, returns & RTO accounting', 'Commissions, closing and shipping fees, ad charges, returns and RTO booked in the right heads, so margins are real.'],
  ['receipt', 'Multi-state GST compliance', 'State-wise monthly GST returns, HSN summaries, credit and debit notes and place of supply handled correctly.'],
  ['percent', 'TCS & TDS credit matching', 'Tax collected at source and TDS deducted by marketplaces matched to your GST portal and TDS credit statement — no credit left unclaimed.'],
  ['package', 'Inventory & COGS accounting', 'Purchases, stock movement and warehouse or fulfilment-centre stock reflected in your books for accurate profit.'],
  ['chart', 'Profit by channel & SKU', 'See which marketplace and which product really earns money after every fee, return and ad rupee.'],
  ['wallet', 'Payment gateway & COD reconciliation', 'Gateway settlements and courier COD remittances matched to the orders on your own store.'],
  ['shield', 'Notices & health checks', 'Replies to GST mismatches and marketplace-linked queries, plus periodic books-and-compliance health checks.']
];

const ECOM_PROBLEMS = [
  ['Payouts never match sales', 'We reconcile every settlement to orders, fees and returns, and flag the gaps.'],
  ['Returns and RTO quietly eat margin', 'Returns are tracked by channel and reason, so losses become visible and fixable.'],
  ['GST returns differ from marketplace data', 'Sales are mapped state-wise and tied to marketplace reports before filing.'],
  ['TCS and TDS credit sits unclaimed', 'Credits are matched to your GST portal and TDS credit statement every month.'],
  ['No idea which SKU is profitable', 'SKU and channel-wise profit reports show what to push and what to drop.'],
  ['Books are months behind', 'Backlogs are cleared, then you move to a fixed monthly close.']
];

const ECOM_FLOW = [
  ['Connect your channels', 'Share monthly reports or read-only access from your marketplaces, store and payment gateway.', 'layers'],
  ['Reconcile every payout', 'We match orders, fees, returns and settlements, and chase down the differences.', 'refresh'],
  ['File GST & claim credits', 'State-wise returns are filed on time and TCS / TDS credits are matched.', 'receipt'],
  ['Get profit reports', 'Channel-wise and SKU-wise profit with a plain-language summary and action list.', 'chart']
];

const ECOM_DELIVERABLES = [
  'Channel-wise sales register',
  'Settlement reconciliation statement',
  'GST TCS / TDS credit match report',
  'Returns & RTO analysis',
  'SKU-wise profitability report',
  'Inventory & COGS summary',
  'Monthly MIS with an action list'
];

const ECOM_FAQS = [
  ['Which marketplaces and platforms do you handle?', 'We work with Amazon, Flipkart, Meesho, Myntra, Ajio, Nykaa, JioMart and others, plus your own Shopify, WooCommerce or custom store and its payment gateway.'],
  ['How do you reconcile marketplace settlements?', 'Each month we take the settlement and order reports from every channel and match them line by line to orders, fees, returns and bank credits. You receive a statement of every difference.'],
  ['Can you handle GST for sellers who sell in many states?', 'Yes. Multi-state selling is routine for us. We prepare state-wise sales data and handle the monthly GST returns for each registration.'],
  ['What is TCS and how do I claim it?', 'Marketplaces collect tax at source (TCS) on your sales and report it against your GSTIN. We match it with your GST portal and make sure the credit is claimed and used against your liability.'],
  ['Do you handle returns, RTO and COD?', 'Yes. Customer returns, RTO and COD remittances are tracked so your revenue, stock and cash all reflect what really happened.'],
  ['My books are many months behind. Can you catch up?', 'Yes. We start with a backlog clean-up, reconcile past settlements and file pending GST periods, then move you to a regular monthly routine.'],
  ['Can you tell me which products make money?', 'Yes. Our monthly report shows profit by channel and SKU after fees, shipping, returns, ads and cost of goods.'],
  ['How much does e-commerce accounting cost?', 'Pricing depends on the number of channels, monthly order volume and GST registrations. After a free call we send a written quote, so there are no surprises.']
];

const HOME_FAQS = [
  ECOM_FAQS[0], ECOM_FAQS[1], ECOM_FAQS[2], ECOM_FAQS[3], ECOM_FAQS[4], ECOM_FAQS[7],
  ['Can I hire you for a single service?', 'Absolutely. You can engage us for just GST returns, just payroll or just settlement reconciliation. Many clients start small and add services later.'],
  ['Can I visit your office?', `Yes, by appointment. Please call ahead so the right person is available. Office hours are ${SITE.hours}.`]
];

const CHANNELS = [
  {
    slug: 'amazon-seller-accounting', name: 'Amazon', icon: 'cart', title: 'Amazon Seller Accounting & GST',
    short: 'Settlement reconciliation, fee tracking and GST for Amazon sellers — FBA and self-ship.',
    intro: 'Amazon deducts fees, adjustments and tax collected at source before it pays you, so a payout rarely equals your sales. We turn those settlement reports into clean books and accurate GST returns.',
    reconcile: ['Settlement and payment report reconciliation against bank credits', 'Referral, closing, shipping and fulfilment fee booking', 'Refunds, returns and reimbursement adjustments', 'GST TCS credit matching with your GST portal', 'State-wise sales mapping for monthly GST returns', 'Inventory movement for FBA and self-fulfilled stock'],
    challenges: ['Payouts that bundle many orders, fees and adjustments', 'Reimbursements and claims that are easy to miss', 'Stock stored in several states, which can need GST registration in each', 'Fee and tax reports that do not tie to your own sales data'],
    faqs: [['Do you handle both FBA and self-ship sellers?', 'Yes. We handle both models, and sellers who use a mix of the two.'], ['Can you help recover missed reimbursements?', 'We flag unreconciled differences and suspected reimbursable items so you can raise claims with the marketplace.']]
  },
  {
    slug: 'flipkart-seller-accounting', name: 'Flipkart', icon: 'store', title: 'Flipkart Seller Accounting & GST',
    short: 'Payment-report reconciliation, commission tracking and GST for Flipkart sellers.',
    intro: 'Flipkart payments arrive net of commissions, fees, shipping charges and return adjustments. We reconcile each payment to your orders so your books show what you truly earned and your GST returns match the marketplace data.',
    reconcile: ['Payment report and settlement reconciliation', 'Commission, collection, shipping and other fee booking', 'Return, cancellation and RTO adjustments', 'GST TCS credit matching', 'Sales mapped by state for GST returns', 'SKU-level margin after fees and returns'],
    challenges: ['High return and RTO rates that distort margins', 'Multiple fee heads that vary by category and weight', 'Payments that cover several orders and adjustments at once', 'Mismatches between marketplace data and filed GST returns'],
    faqs: [['Can you reconcile payments from past months?', 'Yes. We go back to earlier periods, reconcile them and clean up your books before moving to a monthly routine.'], ['Do you help with GST on marketplace fees?', 'Yes. We book the fees with their GST and make sure input credit is correctly claimed where eligible.']]
  },
  {
    slug: 'meesho-seller-accounting', name: 'Meesho', icon: 'tag', title: 'Meesho Seller Accounting & GST',
    short: 'Order, payment and return reconciliation for Meesho suppliers and resellers.',
    intro: 'High order volumes, small ticket sizes and frequent returns make Meesho accounting error-prone. We organise your payments, returns and GST so you can see real profit on every product.',
    reconcile: ['Order and payment report reconciliation', 'Shipping deductions and return / RTO adjustments', 'Fee and charge booking in the right expense heads', 'GST TCS credit matching', 'State-wise sales data for GST returns', 'Product-wise profitability and loss-making SKU alerts'],
    challenges: ['Very high order counts with small values', 'Returns and RTO that reverse revenue after payout', 'Deductions that are hard to trace to individual orders', 'New sellers who are unsure about GST registration and filing'],
    faqs: [['I am a new seller — do I need GST registration?', 'It depends on how and where you sell and on your turnover. We review your situation and advise on registration before you start filing.'], ['Can you manage very high order volumes?', 'Yes. We use bulk reconciliation methods built for thousands of small orders a month.']]
  },
  {
    slug: 'shopify-online-store-accounting', name: 'Shopify & Own Store', icon: 'globe', title: 'Shopify & Online Store Accounting',
    short: 'Store, payment-gateway and courier COD reconciliation for your own online brand.',
    intro: 'With your own store, money passes through payment gateways, courier COD remittances and ad platforms before it reaches the bank. We connect all of it into one clean set of books.',
    reconcile: ['Store orders matched to gateway settlements', 'Courier COD remittance reconciliation', 'Payment gateway fee and refund booking', 'Ad platform and influencer spend accounting', 'GST on sales, shipping and discounts', 'Inventory, COGS and contribution margin by product'],
    challenges: ['Many systems — store, gateway, courier, ads — that never agree', 'COD cash that arrives weeks later and net of charges', 'Discounts, bundles and refunds that complicate GST', 'Multi-channel brands selling on both marketplaces and their own site'],
    faqs: [['Do you work with Shopify and WooCommerce?', 'Yes. We work with Shopify, WooCommerce and custom stores, along with their payment gateways.'], ['Can you combine marketplace and own-store sales in one report?', 'Yes. We consolidate every channel into one set of books while keeping channel-wise performance visible.']]
  }
];

/* ------------------------------------------------------------------ */
/* HELPERS                                                             */
/* ------------------------------------------------------------------ */
const faqHtml = items => items.map(([q, a]) =>
  `<details class="faq reveal"><summary>${esc(q)}</summary><div class="faq__a"><p>${esc(a)}</p></div></details>`).join('\n');
const faqLd = items => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
});
const secHead = (eyebrow, title, sub, extra = '') =>
  `<div class="sec-head reveal ${extra}"><p class="eyebrow">${eyebrow}</p><h2>${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}</div>`;

/* ------------------------------------------------------------------ */
/* BRAND MARK, HERO ILLUSTRATION, THEMES                               */
/* ------------------------------------------------------------------ */
Object.assign(ICONS, {
  palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
  play: '<path d="M6 4l14 8-14 8z"/>',
  pause: '<path d="M8 4v16M16 4v16"/>'
});

const THEMES = [
  { id: 'teal', name: 'Emerald Teal', a: '#0f524e', b: '#f5a623' },
  { id: 'blue', name: 'Royal Blue', a: '#143d88', b: '#ffb020' },
  { id: 'forest', name: 'Forest Green', a: '#1a5636', b: '#f0b429' },
  { id: 'purple', name: 'Royal Purple', a: '#48248d', b: '#ffb347' },
  { id: 'crimson', name: 'Crimson', a: '#781a2e', b: '#f2b84b' },
  { id: 'slate', name: 'Slate & Orange', a: '#2a3a4f', b: '#ff7a1a' },
  { id: 'ocean', name: 'Ocean', a: '#0a5273', b: '#ffa94d' }
];

/* Logo: a bold "F" whose middle stroke is a rising growth line. Colours follow the active theme. */
const logoMark = (id, flat) => `<svg class="brand__mark" viewBox="0 0 48 48" aria-hidden="true">
        <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="lg-a"/><stop offset="1" class="lg-b"/></linearGradient><clipPath id="${id}c"><rect width="48" height="48" rx="14"/></clipPath></defs>
        <rect width="48" height="48" rx="14" ${flat ? 'class="lm-flat"' : `fill="url(#${id})"`}/>
        <g clip-path="url(#${id}c)"><circle cx="42" cy="4" r="18" fill="#fff" opacity=".09"/><circle cx="4" cy="46" r="16" fill="#000" opacity=".08"/></g>
        <path d="M16 37V15a4 4 0 0 1 4-4h17" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M22 32.5l5.5-5.5 4 3.5 8-9.5M33.5 21h6v6" fill="none" class="lm-acc" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;

/* Hero illustration: laptop dashboard, parcels, shopping bag and coins on a desk. No figures or text. */
const heroArt = () => `<svg class="hero-art" viewBox="0 0 560 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustration of an online seller dashboard on a laptop with parcels, a shopping bag and coins">
  <circle cx="280" cy="165" r="172" class="a-w07"/>
  <circle cx="280" cy="165" r="120" class="a-w07"/>
  <circle cx="280" cy="165" r="198" fill="none" class="s-w25" stroke-width="2" stroke-dasharray="2 10" stroke-linecap="round"/>
  <g class="twinkle">
    <circle cx="48" cy="92" r="6" class="a-acc"/>
    <circle cx="516" cy="70" r="4.5" class="a-accl"/>
    <path d="M500 150v12M494 156h12" class="s-acc" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path d="M72 158v10M67 163h10" stroke="#fff" stroke-opacity=".45" stroke-width="3" stroke-linecap="round" fill="none"/>
  </g>

  <ellipse cx="280" cy="313" rx="258" ry="9" class="a-shadow"/>
  <rect x="20" y="292" width="520" height="12" rx="6" class="a-w15"/>

  <!-- laptop -->
  <rect x="130" y="88" width="300" height="190" rx="14" fill="#fff"/>
  <rect x="142" y="100" width="276" height="166" rx="8" class="a-dark"/>
  <circle cx="154" cy="112" r="3.5" fill="#ff8f7a"/><circle cx="166" cy="112" r="3.5" fill="#ffd27a"/><circle cx="178" cy="112" r="3.5" fill="#6fd7a5"/>
  <rect x="330" y="108.5" width="70" height="7" rx="3.5" class="a-w30"/>
  <g>
    <rect x="154" y="128" width="78" height="30" rx="7" class="a-w10"/><rect x="164" y="136" width="30" height="4" rx="2" class="a-w45"/><rect x="164" y="145" width="46" height="7" rx="3.5" class="a-w90"/><circle cx="220" cy="143" r="5" fill="#4ee0a1"/>
    <rect x="240" y="128" width="78" height="30" rx="7" class="a-w10"/><rect x="250" y="136" width="30" height="4" rx="2" class="a-w45"/><rect x="250" y="145" width="46" height="7" rx="3.5" class="a-w90"/><circle cx="306" cy="143" r="5" fill="#4ee0a1"/>
    <rect x="326" y="128" width="78" height="30" rx="7" class="a-w10"/><rect x="336" y="136" width="30" height="4" rx="2" class="a-w45"/><rect x="336" y="145" width="46" height="7" rx="3.5" class="a-w90"/><circle cx="392" cy="143" r="5" fill="#4ee0a1"/>
  </g>
  <rect x="154" y="250" width="118" height="1.5" class="a-w25"/>
  <rect x="156" y="220" width="14" height="30" rx="3" class="a-p5 gbar"/>
  <rect x="176" y="206" width="14" height="44" rx="3" class="a-p5 gbar" style="--gd:.08s"/>
  <rect x="196" y="214" width="14" height="36" rx="3" class="a-p5 gbar" style="--gd:.16s"/>
  <rect x="216" y="192" width="14" height="58" rx="3" class="a-p5 gbar" style="--gd:.24s"/>
  <rect x="236" y="202" width="14" height="48" rx="3" class="a-p5 gbar" style="--gd:.32s"/>
  <rect x="256" y="178" width="14" height="72" rx="3" class="a-acc gbar" style="--gd:.4s"/>
  <g>
    <rect x="290" y="176" width="36" height="5" rx="2.5" class="a-w45"/><rect x="290" y="186" width="114" height="7" rx="3.5" class="a-w15"/><rect x="290" y="186" width="96" height="7" rx="3.5" class="a-p5 gfill"/>
    <rect x="290" y="200" width="36" height="5" rx="2.5" class="a-w45"/><rect x="290" y="210" width="114" height="7" rx="3.5" class="a-w15"/><rect x="290" y="210" width="76" height="7" rx="3.5" class="a-p5 gfill" style="--gd:.15s"/>
    <rect x="290" y="224" width="36" height="5" rx="2.5" class="a-w45"/><rect x="290" y="234" width="114" height="7" rx="3.5" class="a-w15"/><rect x="290" y="234" width="58" height="7" rx="3.5" class="a-acc gfill" style="--gd:.3s"/>
  </g>
  <rect x="108" y="278" width="344" height="14" rx="7" fill="#dfe8ea"/>
  <rect x="242" y="278" width="76" height="5" rx="2.5" fill="#b8c7cc"/>

  <!-- parcels -->
  <polygon points="24,232 48,214 140,214 116,232" class="a-accl"/>
  <polygon points="116,232 140,214 140,274 116,292" class="a-accd"/>
  <rect x="24" y="232" width="92" height="60" class="a-acc"/>
  <rect x="62" y="232" width="16" height="60" class="a-w45"/>
  <polygon points="62,232 78,232 102,214 86,214" class="a-w55"/>
  <rect x="32" y="270" width="26" height="14" rx="2" class="a-w55"/>
  <polygon points="50,186 66,172 118,172 102,186" fill="#ffffff"/>
  <polygon points="102,186 118,172 118,208 102,222" fill="#cfdde0"/>
  <rect x="50" y="186" width="52" height="36" fill="#f1f6f7"/>
  <rect x="70" y="186" width="10" height="36" class="a-p5"/>
  <polygon points="70,186 80,186 96,172 86,172" class="a-p5" opacity=".8"/>

  <!-- coins -->
  <g>
    <ellipse cx="438" cy="292" rx="23" ry="6.5" class="a-accd"/><rect x="415" y="284" width="46" height="8" class="a-accd"/><ellipse cx="438" cy="284" rx="23" ry="6.5" class="a-acc"/>
    <ellipse cx="438" cy="283" rx="23" ry="6.5" class="a-accd"/><rect x="415" y="275" width="46" height="8" class="a-accd"/><ellipse cx="438" cy="275" rx="23" ry="6.5" class="a-acc"/>
    <ellipse cx="438" cy="274" rx="23" ry="6.5" class="a-accd"/><rect x="415" y="266" width="46" height="8" class="a-accd"/><ellipse cx="438" cy="266" rx="23" ry="6.5" class="a-acc"/>
    <ellipse cx="438" cy="265" rx="23" ry="6.5" class="a-accd"/><rect x="415" y="257" width="46" height="8" class="a-accd"/><ellipse cx="438" cy="257" rx="23" ry="6.5" class="a-accl"/>
    <ellipse cx="438" cy="257" rx="14" ry="3.6" fill="none" class="s-acc" stroke-width="1.6" opacity=".7"/>
  </g>

  <!-- shopping bag -->
  <path d="M486 206V194a18 18 0 0 1 36 0V206" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>
  <rect x="462" y="206" width="84" height="86" rx="12" fill="#fff"/>
  <rect x="462" y="222" width="84" height="2" fill="#e3edef"/>
  <circle cx="504" cy="254" r="21" class="a-acc"/>
  <path d="M494 254l7 7 12-14" fill="none" stroke="#1b1305" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

/* Theme switcher (floating panel). Themes are pure CSS variable sets, applied via <html data-theme>. */
const themeSwitcher = () => `
<div class="theme" id="theme-switcher">
  <button class="theme__btn" type="button" aria-expanded="false" aria-controls="theme-panel">${icon('palette')}<span>Themes</span></button>
  <div class="theme__panel" id="theme-panel" role="dialog" aria-label="Choose a colour theme" hidden>
    <p class="theme__t">Choose a colour theme</p>
    <ul class="theme__list">
      ${THEMES.map(t => `<li><button type="button" class="swatch" data-theme-pick="${t.id}" data-color="${t.a}" aria-pressed="false"><span class="swatch__c" style="--a:${t.a};--b:${t.b}"></span><span class="swatch__n">${t.name}</span>${icon('check')}</button></li>`).join('\n      ')}
    </ul>
    <button type="button" class="theme__demo" aria-pressed="false">${icon('play')}<span>Auto-preview all themes</span></button>
  </div>
</div>`;

/* ---------- BLOG / TESTIMONIALS / BOT DATA ---------- */
/* ------------------------------------------------------------------ */
/* BLOG, TESTIMONIALS, CHATBOT FLOW                                    */
/* ------------------------------------------------------------------ */
Object.assign(ICONS, {
  quote: '<path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  bot: '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>'
});

const BLOG_CATS = ['E-commerce Accounting', 'GST & Compliance', 'Profit & Growth', 'Business Setup'];
const BLOG_NOTE = 'This article is general guidance, not professional advice. Rules change, so please talk to us about your specific situation.';

const BLOG_POSTS = [
  {
    slug: 'reconcile-marketplace-settlements', cat: 'E-commerce Accounting', icon: 'refresh',
    title: 'How to reconcile marketplace settlements without losing your mind',
    excerpt: 'A payout rarely equals your sales. Here is a clear, repeatable way to match every settlement to orders, fees and returns.',
    lead: 'If your marketplace payout never matches the sales you expected, you are in good company. A settlement bundles orders, fees, returns, adjustments and tax collected at source into a single credit. Without a routine, the gaps pile up month after month.',
    sections: [
      { h: 'Why payouts do not match sales', p: ['A settlement is the end result of many small events: orders delivered, commissions charged, shipping fees deducted, returns reversed and tax collected at source. Each event has its own timing, so one payout can include items from several periods.'] },
      { h: 'Start with the right reports', p: ['Every marketplace provides order and settlement reports. Download them for the same period and keep the original files untouched. They are the evidence behind every figure in your books.'], list: ['Order or sales report', 'Settlement or payment report', 'Returns and cancellation report', 'Fee and charge breakdown', 'Bank statement for the same period'] },
      { h: 'Match in layers', p: ['Reconcile in a fixed order so that any difference is easy to trace back to its source.'], list: ['Orders to settlement lines', 'Settlement lines to bank credits', 'Fees and returns to the correct expense and revenue heads', 'Tax collected at source to your tax portal'] },
      { h: 'Handle differences promptly', p: ['Short payments, missing reimbursements and unexplained deductions are easiest to resolve while the period is recent. Keep a list of open items with order references and raise them with the marketplace before the window closes.'] },
      { h: 'Make it a monthly habit', p: ['Close each channel at the end of every month, record what is still pending, and carry forward only what is genuinely unresolved. A routine beats a heroic clean-up every time.'] }
    ],
    takeaways: ['Reconcile every channel on a fixed monthly schedule', 'Keep original reports as evidence', 'Work in layers: orders, settlements, bank, tax', 'Chase differences while they are recent']
  },
  {
    slug: 'tax-collected-at-source-for-online-sellers', cat: 'GST & Compliance', icon: 'percent',
    title: 'Tax collected at source: what online sellers should know',
    excerpt: 'Marketplaces collect tax on your sales and report it against your registration. Make sure you actually benefit from it.',
    lead: 'When you sell through a marketplace, the platform collects a small portion of tax on your sales and deposits it with the government. That amount is reported against your registration and it is yours to use — if you keep track of it.',
    sections: [
      { h: 'What it is', p: ['Tax collected at source is deducted by the marketplace operator on supplies made through its platform. It does not reduce your sales figure. It is an advance credit that appears in your tax records.'] },
      { h: 'Where it shows up', p: ['The credit appears on your tax portal after the marketplace files its own statements. Your own sales reports should be compared with what the portal shows, month by month.'] },
      { h: 'Common problems', p: ['These issues come up again and again for sellers on several channels.'], list: ['Credit that does not match your own sales reports', 'Credits sitting unused because nobody is watching them', 'Differences between marketplace statements and filed returns', 'Missed corrections after returns and cancellations'] },
      { h: 'A simple routine', p: ['Each month, compare marketplace-reported sales, the credit shown on the portal and your own books. Investigate gaps early, and make sure the credit is applied against your liability in the right period.'] },
      { h: 'When to ask for help', p: ['If your sales span several marketplaces and states, the matching work grows quickly. A specialist who does this every month can save hours and prevent notices.'] }
    ],
    takeaways: ['Treat the credit as money that belongs to you', 'Compare portal data with your own reports every month', 'Adjust for returns and cancellations', 'Get help when several channels are involved']
  },
  {
    slug: 'returns-and-rto-margins', cat: 'Profit & Growth', icon: 'tag',
    title: 'Why returns and RTO quietly destroy marketplace margins',
    excerpt: 'A sale is not profit until the return window closes. Learn how to see the true cost of returns by channel and product.',
    lead: 'Revenue looks healthy right up until returns arrive. Every returned order can carry shipping, handling, damaged stock and lost fees — and these costs rarely show up in a simple sales report.',
    sections: [
      { h: 'Returns and RTO are different', p: ['A customer return happens after delivery. Return to origin happens when a shipment never reaches the buyer. Both reverse revenue, but they have different causes and different fixes.'] },
      { h: 'The hidden costs', p: ['Look beyond the refunded amount.'], list: ['Forward and reverse shipping', 'Handling and repackaging', 'Damaged or unsellable stock', 'Fees that are not refunded', 'Advertising spent on an order that did not stick'] },
      { h: 'Measure by channel and product', p: ['Averages hide problems. A product with a strong sales rank may have the weakest margin once returns are counted. Track return reasons by channel and by product to find the real pattern.'] },
      { h: 'Practical fixes', p: ['Most return problems are fixable once you can see them.'], list: ['Improve product pages and sizing guidance', 'Tighten packaging and quality checks', 'Verify addresses on cash-on-delivery orders', 'Reprice or drop products with consistently high returns'] },
      { h: 'Put it in your books', p: ['Record returns in the right period and keep a separate view of return costs. When your accounts show the cost clearly, pricing and stocking decisions become much easier.'] }
    ],
    takeaways: ['A sale is not profit until returns are settled', 'Count shipping, handling, damage and lost fees', 'Analyse returns by channel and by product', 'Fix causes, not just symptoms']
  },
  {
    slug: 'multi-state-gst-checklist', cat: 'GST & Compliance', icon: 'receipt',
    title: 'A practical GST checklist for multi-state online sellers',
    excerpt: 'Selling across states adds registrations, place-of-supply rules and reconciliation work. Use this checklist to stay on top of it.',
    lead: 'The moment your stock moves through warehouses or your orders reach customers in many states, GST stops being a single monthly task. This checklist keeps the moving parts visible.',
    sections: [
      { h: 'Know where you need registration', p: ['Registration depends on where your business operates and where your stock is held. Stock kept in a fulfilment centre in another state can create an additional place of business, so confirm your position before you scale into new states.'] },
      { h: 'Keep state-wise sales data', p: ['Returns are prepared from sales grouped by state and by type of customer. Export marketplace and store data with the delivery state included, and keep the format consistent across channels.'] },
      { h: 'Invoices and notes', p: ['Clean documents make filing straightforward.'], list: ['Issue tax invoices with the correct place of supply', 'Raise credit notes for returns and cancellations in the right period', 'Keep records of debit notes and adjustments', 'Use consistent product classification codes'] },
      { h: 'Reconcile before you file', p: ['Compare your sales register with marketplace reports and with the credit that shows on the portal. Fix differences before filing, not after a notice arrives.'] },
      { h: 'Mind the calendar', p: ['Each registration has its own filing schedule. A shared compliance calendar with reminders prevents late fees, especially when several states and channels are involved.'] }
    ],
    takeaways: ['Check registration needs before entering new states', 'Capture the delivery state on every order', 'Treat returns as documents, not just refunds', 'Reconcile first, file second']
  },
  {
    slug: 'sku-wise-profit-reports', cat: 'Profit & Growth', icon: 'chart',
    title: 'Which products really make money? Building SKU-wise profit reports',
    excerpt: 'Sales rank is not profit. See how to measure margin product by product after fees, returns, shipping and advertising.',
    lead: 'Your best-selling product might also be your least profitable one. A product-level profit report replaces guesswork with a clear picture of where your money is actually made.',
    sections: [
      { h: 'Why top sellers can lose money', p: ['High volume hides thin margins. Once commission, shipping, returns and advertising are deducted, a popular item can earn far less than a quiet one — or lose money on every order.'] },
      { h: 'What goes into true product margin', p: ['Include every cost that belongs to the product.'], list: ['Product cost including inbound freight', 'Marketplace commission and fixed fees', 'Shipping and fulfilment charges', 'Returns and RTO losses', 'Advertising spend', 'Packaging and handling'] },
      { h: 'Collecting the data', p: ['Pull order-level data from each channel, attach the product cost from your purchase records, and allocate advertising and shipping fairly. Consistent product codes across channels make this far easier.'] },
      { h: 'Reading the report', p: ['Group products into three simple buckets: those to grow, those to fix and those to drop. Review the buckets each month, because fees, prices and costs keep moving.'] },
      { h: 'Act on what you see', p: ['Reprice, renegotiate supplier costs, change packaging, or stop promoting products that do not earn their place. Even small changes on your top products compound quickly.'] }
    ],
    takeaways: ['Measure margin per product, not just sales', 'Include returns and advertising in the cost', 'Use consistent product codes on every channel', 'Review the report every month']
  },
  {
    slug: 'business-structure-for-online-brands', cat: 'Business Setup', icon: 'briefcase',
    title: 'Choosing a business structure for your online brand',
    excerpt: 'The structure you start with affects tax, liability and funding for years. Here are the questions worth asking before you decide.',
    lead: 'Many sellers begin as individuals and only think about structure when a bank, an investor or a marketplace asks. A little thought early on saves a costly restructuring later.',
    sections: [
      { h: 'Why structure matters', p: ['Your structure decides who is liable if something goes wrong, how profits are taxed, how easily you can bring in partners or funding, and how much compliance you take on.'] },
      { h: 'Common options', p: ['Most online brands choose from a short list.'], list: ['Sole proprietorship', 'Partnership', 'Limited liability partnership', 'Private limited company'] },
      { h: 'Questions to ask yourself', p: ['Answering these honestly usually points to the right option.'], list: ['How much personal liability are you comfortable carrying?', 'Will you raise outside funding?', 'What compliance workload can you handle?', 'How will you take profits out of the business?'] },
      { h: 'Think about marketplaces and banks', p: ['Marketplaces, payment gateways and lenders all ask for business documents. A clear, well-documented structure makes onboarding and credit applications smoother.'] },
      { h: 'Revisit as you grow', p: ['The right structure at the start may not be right later. Review it when turnover, team size or funding plans change, and plan the transition properly so tax and compliance stay in order.'] }
    ],
    takeaways: ['Choose structure based on liability, funding and compliance', 'Keep documentation tidy for marketplaces and banks', 'Review the structure as the business grows', 'Get advice before changing it']
  }
];

const TESTIMONIALS = [
  ['store', 'Online fashion seller', 'Marketplace seller', 'Our marketplace payouts finally match our books. The monthly reconciliation shows exactly where every deduction came from, and we no longer dread month end.'],
  ['package', 'Home décor brand', 'Marketplaces and own store', 'Returns used to be a blind spot for us. Now we can see the loss by channel and by product, and we have changed what we stock because of it.'],
  ['layers', 'Electronics reseller', 'Multi-channel seller', 'Filing across several states used to be stressful. It is now done on time every month, with clear reports we can actually understand.']
];

const BOT_FLOW = {
  endpoint: '/api/lead',
  botName: 'Finvara Assistant',
  summary: [['name', 'Name'], ['channels', 'Selling on'], ['services', 'Looking for'], ['stage', 'Business stage'], ['requirement', 'Notes'], ['preferredTime', 'Best time to talk'], ['email', 'Email'], ['phone', 'Phone']],
  steps: [
    { id: 'hello', type: 'message', text: 'Hi there! I’m the Finvara assistant. I’ll ask a few quick questions so the right specialist can help you.' },
    { id: 'name', type: 'input', key: 'name', validate: 'name', inputType: 'text', autocomplete: 'name', placeholder: 'Type your name', text: 'First, what is your name?', error: 'Please enter your name.' },
    { id: 'greet', type: 'message', text: 'Nice to meet you, {name}!' },
    { id: 'channels', type: 'choice', multi: true, key: 'channels', text: 'Where do you sell today? Pick all that apply.', options: ['Amazon', 'Flipkart', 'Meesho', 'Myntra, Ajio or Nykaa', 'Own online store', 'Other marketplaces', 'Not selling yet'] },
    { id: 'services', type: 'choice', multi: true, key: 'services', text: 'Which services are you looking for?', options: ['E-commerce accounting', 'Settlement reconciliation', 'GST filing', 'Tax planning', 'Bookkeeping', 'Payroll', 'Audit', 'Something else'] },
    { id: 'stage', type: 'choice', key: 'stage', text: 'How would you describe your business right now?', options: ['Just getting started', 'Growing steadily', 'Well established'] },
    { id: 'requirement', type: 'input', key: 'requirement', optional: true, multiline: true, validate: 'text', placeholder: 'Anything specific you want us to know?', text: 'Is there anything specific you would like us to know? This is optional.' },
    { id: 'email', type: 'input', key: 'email', validate: 'email', inputType: 'email', autocomplete: 'email', placeholder: 'you@example.com', text: 'What is the best email address to reach you?', error: 'Please enter a valid email address.' },
    { id: 'phone', type: 'input', key: 'phone', validate: 'phone', inputType: 'tel', autocomplete: 'tel', placeholder: 'Your phone number', text: 'And your phone number, so our team can call you?', error: 'Please enter a valid phone number.' },
    { id: 'time', type: 'choice', key: 'preferredTime', text: 'When is the best time to reach you?', options: ['Morning', 'Afternoon', 'Evening', 'Anytime'] },
    { id: 'consent', type: 'choice', key: 'consent', text: 'Do you agree that our team may contact you by phone, email or WhatsApp about your enquiry?', options: ['Yes, please contact me', 'No, not right now'], consentYes: 'Yes, please contact me' },
    { id: 'confirm', type: 'confirm', text: 'Thanks, {name}. Here is what I have:', submitLabel: 'Submit', restartLabel: 'Start over' }
  ],
  declined: 'No problem — nothing has been saved. You are welcome to chat with us again whenever you are ready.',
  final: [
    'Thank you for connecting with us, {name}!',
    'If your request is urgent, please contact us on ' + SITE.urgentPhone + '. Otherwise, our team will reach out to you within 24 hours.'
  ],
  restartLabel: 'Start a new enquiry'
};



const svcHref = (s, b) => (s.href ? b + s.href : `${b}services/${s.slug}.html`);
const chHref = (c, b) => `${b}ecommerce/${c.slug}.html`;

const svcCard = (s, b, i = 0) => `
  <article class="card svc-card${s.featured ? ' svc-card--featured' : ''} reveal" data-cat="${s.cat}" style="--d:${(i % 3) * 0.08}s">
    ${s.featured ? '<span class="badge">★ Our specialty</span>' : ''}
    <span class="ico">${icon(s.icon)}</span>
    <h3><a href="${svcHref(s, b)}">${esc(s.title)}</a></h3>
    <p>${esc(s.short)}</p>
    <a class="more" href="${svcHref(s, b)}" aria-label="Learn more about ${esc(s.title)}">Learn more ${icon('arrow')}</a>
  </article>`;

const ctaBand = b => `
  <section class="cta-band">
    <div class="container cta-band__in reveal">
      <div>
        <h2>Ready to get your online business’s books in order?</h2>
        <p>Tell us where you sell. On a free call we will review your setup and send a clear written quote.</p>
      </div>
      <div class="cta-band__btns">
        <a class="btn btn--accent" href="${b}contact.html">Get a free seller consultation ${icon('arrow')}</a>
        <a class="btn btn--ghost" href="tel:${SITE.phoneRaw}">${icon('phone')} ${SITE.phone}</a>
      </div>
    </div>
  </section>`;

const chips = (list, cls = '') => `<ul class="chips ${cls}">${list.map(m => `<li class="chip-lite">${esc(m)}</li>`).join('')}</ul>`;

const marquee = () => {
  const row = MARKETS.map(m => `<span class="mk">${esc(m)}</span>`).join('');
  return `
  <section class="marq" aria-label="Platforms we support">
    <p class="marq__t">We keep the books for sellers on</p>
    <div class="marq__wrap"><div class="marq__track">${row}<span aria-hidden="true" class="marq__dup">${row}</span></div></div>
  </section>`;
};

const spotBanner = b => `
  <section class="section section--tight">
    <div class="container">
      <div class="spot reveal">
        <div class="spot__body">
          <span class="badge">★ Our specialty</span>
          <h2>E-commerce Accounting</h2>
          <p>Marketplace settlements, fees, returns, multi-state GST and profit by channel — handled by a team that does this every day.</p>
          <ul class="checks checks--light">
            <li>${icon('check')}<span>Monthly settlement reconciliation for every channel</span></li>
            <li>${icon('check')}<span>GST, TCS and TDS credits matched and claimed</span></li>
            <li>${icon('check')}<span>SKU-wise profit, so you know what to scale</span></li>
          </ul>
          <div class="spot__btns">
            <a class="btn btn--accent" href="${b}ecommerce-accounting.html">Explore e-commerce accounting ${icon('arrow')}</a>
            <a class="btn btn--ghost" href="${b}contact.html">Talk to a specialist</a>
          </div>
        </div>
        <div class="spot__links">
          ${CHANNELS.map(c => `<a class="spot__link" href="${chHref(c, b)}"><span class="ico ico--dark">${icon(c.icon)}</span><span>${esc(c.name)} seller accounting</span>${icon('arrow')}</a>`).join('')}
        </div>
      </div>
    </div>
  </section>`;

const profitCalc = () => `
      <form class="calc reveal" id="profit" data-calc="profit" novalidate>
        <div class="calc__in">
          <h2>Seller Profit Calculator</h2>
          <p class="muted">Find out what you really earn on one order after GST, fees, returns and ads.</p>
          <div class="form__row">
            <label class="field">Selling price (₹, incl. GST)<input type="number" name="price" placeholder="Enter value" min="0" step="any" inputmode="decimal"></label>
            <label class="field">GST rate (%)<input type="number" name="gst" placeholder="Enter value" min="0" step="any" inputmode="decimal"></label>
          </div>
          <div class="form__row">
            <label class="field">Product cost (₹)<input type="number" name="cogs" placeholder="Enter value" min="0" step="any" inputmode="decimal"></label>
            <label class="field">Marketplace commission (%)<input type="number" name="comm" placeholder="Enter value" min="0" step="any" inputmode="decimal"></label>
          </div>
          <div class="form__row">
            <label class="field">Shipping &amp; fixed fees (₹)<input type="number" name="ship" placeholder="Enter value" min="0" step="any" inputmode="decimal"></label>
            <label class="field">Ad spend per order (₹)<input type="number" name="ads" placeholder="Enter value" min="0" step="any" inputmode="decimal"></label>
          </div>
          <div class="form__row">
            <label class="field">Return / RTO rate (%)<input type="number" name="rr" placeholder="Enter value" min="0" max="100" step="any" inputmode="decimal"></label>
            <label class="field">Loss per returned order (₹)<input type="number" name="rl" placeholder="Enter value" min="0" step="any" inputmode="decimal"></label>
          </div>
          <p class="note">Estimate only. Fees vary by marketplace, category and weight, and GST on fees is ignored.</p>
        </div>
        <div class="calc__out">
          <p class="calc__label">Estimated profit per order</p>
          <p class="calc__big" data-out="profit">—</p>
          <div class="meter" aria-hidden="true"><span data-meter></span></div>
          <dl class="out">
            <div><dt>Net sale value (ex-GST)</dt><dd data-out="net">—</dd></div>
            <div><dt>Product cost</dt><dd data-out="cogs">—</dd></div>
            <div><dt>Marketplace commission</dt><dd data-out="comm">—</dd></div>
            <div><dt>Shipping &amp; fixed fees</dt><dd data-out="ship">—</dd></div>
            <div><dt>Ad spend</dt><dd data-out="ads">—</dd></div>
            <div><dt>Expected return loss</dt><dd data-out="ret">—</dd></div>
            <div class="out__total"><dt>Profit margin</dt><dd data-out="margin">—</dd></div>
          </dl>
        </div>
      </form>`;

/* ------------------------------------------------------------------ */
/* LAYOUT                                                              */
/* ------------------------------------------------------------------ */
function layout({ title, desc, file, depth = 0, body, active = '', ld = [] }) {
  const b = depth ? '../' : '';
  const url = `${SITE.url}/${file === 'index.html' ? '' : file}`;
  const fullTitle = file === 'index.html' ? title : `${title} | ${SITE.name}`;
  const cur = k => (active === k ? ' aria-current="page"' : '');
  const link = (href, label, key) => `<li><a href="${b}${href}"${cur(key)}>${label}</a></li>`;
  const subItem = (href, ic, label) => `<li><a href="${href}"><span class="ico ico--sm">${icon(ic)}</span>${esc(label)}</a></li>`;
  const ecomSub = [subItem(`${b}ecommerce-accounting.html`, 'cart', 'E-commerce accounting overview')]
    .concat(CHANNELS.map(c => subItem(chHref(c, b), c.icon, c.title))).join('');
  const svcSub = SERVICES.map(s => subItem(svcHref(s, b), s.icon, s.title)).join('');
  const subLi = (href, label, key, items, hot) =>
    `<li class="has-sub${hot ? ' is-hot' : ''}"><a href="${b}${href}"${cur(key)}>${label}${hot ? '<span class="nav__badge">Specialty</span>' : ''}</a>` +
    `<button class="sub-toggle" aria-expanded="false" aria-label="Show ${esc(label)} menu">${icon('down')}</button>` +
    `<ul class="submenu${hot ? ' submenu--sm' : ''}">${items}</ul></li>`;
  const resLi = `<li class="has-sub"><a href="${b}blog.html"${active === 'blog' || active === 'tools' ? ' aria-current="page"' : ''}>Resources</a>` +
    `<button class="sub-toggle" aria-expanded="false" aria-label="Show Resources menu">${icon('down')}</button>` +
    `<ul class="submenu submenu--sm submenu--r">${subItem(`${b}blog.html`, 'file', 'Blog & guides')}${subItem(`${b}tools.html`, 'calc', 'Free tools & calculators')}</ul></li>`;
  const footSvc = SERVICES.filter(s => !s.featured).slice(0, 6);
  return `<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#0f524e">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="en_IN">
<meta name="twitter:card" content="summary">
<link rel="icon" href="${b}assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&amp;family=Plus+Jakarta+Sans:wght@500;600;700;800&amp;display=swap">
<link rel="stylesheet" href="${b}css/style.css">
<script>(function(){var d=document.documentElement;d.classList.add('js');try{var q=new URLSearchParams(location.search).get('theme'),t=q||localStorage.getItem('fv-theme');if(t&&/^[a-z]+$/.test(t))d.setAttribute('data-theme',t)}catch(e){}})()</script>
<script defer src="${b}js/main.js"></script>
<script defer src="${b}js/bot.js"></script>
${ld.map(o => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>

<div class="topbar">
  <div class="container topbar__in">
    <div class="topbar__l">
      <a href="tel:${SITE.phoneRaw}">${icon('phone')}<span>${SITE.phone}</span></a>
      <a href="mailto:${SITE.email}" class="hide-sm">${icon('mail')}<span>${SITE.email}</span></a>
    </div>
    <p class="topbar__promo hide-md">${icon('sparkle')}<span>Specialists in e-commerce &amp; marketplace accounting</span></p>
    <div class="topbar__r">
      <span class="hide-sm">${icon('clock')}<span>${SITE.hours}</span></span>
      <a href="#" aria-label="LinkedIn">${icon('linkedin')}</a>
      <a href="#" aria-label="Facebook">${icon('facebook')}</a>
      <a href="#" aria-label="YouTube">${icon('youtube')}</a>
    </div>
  </div>
</div>

<header class="site-header" id="header">
  <div class="container header__in">
    <a class="brand" href="${b}index.html" aria-label="${esc(SITE.name)} — home">
      ${logoMark('lgh')}
      <span class="brand__t"><b>${SITE.brand}</b><small>${SITE.sub}</small></span>
    </a>
    <button class="burger" aria-label="Open menu" aria-expanded="false" aria-controls="primary-nav">${icon('menu')}</button>
    <nav class="nav" id="primary-nav" aria-label="Primary">
      <ul class="nav__list">
        ${link('index.html', 'Home', 'home')}
        ${subLi('ecommerce-accounting.html', 'E-commerce', 'ecom', ecomSub, true)}
        ${subLi('services.html', 'Services', 'services', svcSub, false)}
        ${link('about.html', 'About', 'about')}
        ${resLi}
        ${link('contact.html', 'Contact', 'contact')}
      </ul>
      <a class="btn btn--accent btn--sm nav__cta" href="${b}contact.html">Free consultation</a>
    </nav>
  </div>
</header>
<div class="nav-overlay"></div>

<main id="main">
${body}
</main>

<footer class="footer">
  <div class="container footer__grid">
    <div class="footer__about">
      <a class="brand brand--light" href="${b}index.html" aria-label="${esc(SITE.name)} — home">
        ${logoMark('lgf', true)}
        <span class="brand__t"><b>${SITE.brand}</b><small>${SITE.sub}</small></span>
      </a>
      <p>Chartered-Accountant-led accounting for online sellers and growing businesses — marketplaces, GST, tax, payroll and audit.</p>
      <div class="footer__social">
        <a href="#" aria-label="LinkedIn">${icon('linkedin')}</a>
        <a href="#" aria-label="Facebook">${icon('facebook')}</a>
        <a href="#" aria-label="YouTube">${icon('youtube')}</a>
      </div>
    </div>
    <div>
      <h3>Company</h3>
      <ul>
        <li><a href="${b}index.html">Home</a></li>
        <li><a href="${b}about.html">About us</a></li>
        <li><a href="${b}services.html">All services</a></li>
        <li><a href="${b}blog.html">Blog &amp; guides</a></li>
        <li><a href="${b}tools.html">Free tools</a></li>
        <li><a href="${b}contact.html">Contact</a></li>
      </ul>
    </div>
    <div>
      <h3>E-commerce</h3>
      <ul>
        <li><a href="${b}ecommerce-accounting.html">E-commerce accounting</a></li>
        ${CHANNELS.map(c => `<li><a href="${chHref(c, b)}">${esc(c.name)} sellers</a></li>`).join('\n        ')}
        <li><a href="${b}tools.html#profit">Seller profit calculator</a></li>
      </ul>
    </div>
    <div>
      <h3>Services</h3>
      <ul>
        ${footSvc.map(s => `<li><a href="${svcHref(s, b)}">${esc(s.title)}</a></li>`).join('\n        ')}
      </ul>
    </div>
    <div>
      <h3>Get in touch</h3>
      <ul class="footer__contact">
        <li>${icon('phone')}<a href="tel:${SITE.phoneRaw}">${SITE.phone}</a></li>
        <li>${icon('mail')}<a href="mailto:${SITE.email}">${SITE.email}</a></li>
        <li>${icon('pin')}<span>${SITE.address}</span></li>
        <li>${icon('clock')}<span>${SITE.hours}</span></li>
      </ul>
      <form class="newsletter" id="newsletter-form" novalidate>
        <label for="nl-email" class="sr-only">Email address</label>
        <input id="nl-email" type="email" placeholder="Email for seller &amp; GST updates" required>
        <button class="btn btn--accent btn--sm" type="submit">Subscribe</button>
        <p class="form-note" role="status" aria-live="polite"></p>
      </form>
    </div>
  </div>
  <div class="footer__bottom">
    <div class="container footer__bottom-in">
      <p>© ${esc(SITE.name)}. All rights reserved. <span class="demo-tag">Demo preview — placeholder content</span></p>
      <p class="footer__legal"><a href="#">Privacy Policy</a><a href="#">Terms &amp; Conditions</a><a href="#">Refund Policy</a></p>
    </div>
    <div class="container"><p class="disclaimer">Disclaimer: The information on this website is for general guidance and does not constitute professional advice. Please consult us for advice specific to your situation.</p></div>
  </div>
</footer>

${botWidget()}
${themeSwitcher()}
<a class="float-wa" href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${icon('chat')}<span>WhatsApp us</span></a>
<button class="to-top" aria-label="Back to top">${icon('up')}</button>
</body>
</html>
`;
}

const crumbLd = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE.url}/${href}` }))
});

function pageHero({ eyebrow, title, desc, crumbs, b, extra = '', art = '' }) {
  return `
  <section class="page-hero${art ? ' has-art' : ''}">
    <div class="hero__bg" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="grid"></span></div>
    <div class="container page-hero__in">
      <nav class="crumbs" aria-label="Breadcrumb"><ol>
        ${crumbs.map(([n, h], i) => i === crumbs.length - 1 ? `<li aria-current="page">${n}</li>` : `<li><a href="${b}${h}">${n}</a></li>`).join('')}
      </ol></nav>
      <p class="eyebrow eyebrow--light">${eyebrow}</p>
      <h1>${title}</h1>
      <p class="lead">${desc}</p>
      ${extra}
      ${art ? `<div class="page-hero__art">${art}</div>` : ''}
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* PAGES                                                               */
/* ------------------------------------------------------------------ */
const pages = {};

/* ---------- shared bits for the e-commerce-led pages ---------- */
const stepsHtml = (list, vertical = false) =>
  `<ol class="steps${vertical ? ' steps--v' : ''}">${list.map(([t, d, ic], i) =>
    `<li class="step reveal" style="--d:${i * 0.1}s"><span class="step__n">${icon(ic)}</span>${vertical ? `<div><h3>${t}</h3><p>${d}</p></div>` : `<h3>${t}</h3><p>${d}</p>`}</li>`).join('')}</ol>`;

const featureGrid = () => `<div class="grid grid--4">
  ${ECOM_FEATURES.map(([ic, t, d], i) => `<div class="card reveal" style="--d:${(i % 4) * 0.08}s"><span class="ico">${icon(ic)}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}
</div>`;

const problemsBlock = (title, sub) => `
  <section class="section section--dark">
    <div class="container">
      <div class="sec-head reveal"><p class="eyebrow eyebrow--light">Sound familiar?</p><h2>${title}</h2><p class="sub sub--light">${sub}</p></div>
      <div class="grid grid--3">
        ${ECOM_PROBLEMS.map(([bad, good], i) => `<div class="pf reveal" style="--d:${(i % 3) * 0.08}s"><p class="pf__bad">${icon('close')}<span>${bad}</span></p><p class="pf__good">${icon('check')}<span>${good}</span></p></div>`).join('')}
      </div>
    </div>
  </section>`;

const channelGrid = b => `<div class="grid grid--4">
  ${CHANNELS.map((c, i) => `<a class="card mkt-card reveal" href="${chHref(c, b)}" style="--d:${i * 0.08}s"><span class="ico">${icon(c.icon)}</span><h3>${esc(c.name)}</h3><p>${esc(c.short)}</p><span class="more">View details ${icon('arrow')}</span></a>`).join('')}
</div>`;

/* ---------- HOME ---------- */
pages['index.html'] = () => {
  const b = '';
  const others = SERVICES.filter(s => ['accounting-bookkeeping', 'gst-registration-returns', 'tax-preparation-planning', 'payroll-services', 'accounts-payable', 'audit-assurance'].includes(s.slug));
  const body = `
  <section class="hero" id="top">
    <div class="hero__bg" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="grid"></span></div>
    <div class="container hero__in">
      <div class="hero__copy">
        <p class="eyebrow eyebrow--light"><span class="pulse"></span> Specialists in Amazon, Flipkart &amp; Meesho seller accounting</p>
        <h1>E-commerce accounting &amp; GST for online sellers who want <span class="hl">clean books and real profit</span></h1>
        <p class="lead">Marketplace settlements, fees, returns and multi-state GST — reconciled every month by a Chartered-Accountant-led team, so you always know what you truly earn.</p>
        <div class="hero__actions">
          <a class="btn btn--accent" href="contact.html">Get a free seller consultation ${icon('arrow')}</a>
          <a class="btn btn--ghost" href="ecommerce-accounting.html">Explore e-commerce accounting</a>
        </div>
        <ul class="hero__trust">
          <li>${icon('check')} Settlements reconciled monthly</li>
          <li>${icon('check')} GST &amp; TCS credit matched</li>
          <li>${icon('check')} Profit by channel &amp; SKU</li>
        </ul>
      </div>
      <div class="hero__visual">
        ${heroArt()}
        <div class="chip chip--a">${icon('check')}<span><b>Settlement matched</b><small>Every payout, every month</small></span></div>
        <div class="chip chip--b">${icon('percent')}<span><b>TCS credit claimed</b><small>Matched to GST portal</small></span></div>
        <div class="chip chip--c">${icon('trend')}<span><b>Profit by SKU</b><small>Know what to scale</small></span></div>
      </div>
    </div>
  </section>

  <section class="stats" aria-label="Highlights">
    <div class="container stats__grid reveal">
      ${[['award', 'CA-led', 'Every file reviewed by a Chartered Accountant'],
         ['layers', 'Multi-channel', 'Marketplaces and your own store in one set of books'],
         ['globe', 'Pan-India', 'Delivered online, on schedule'],
         ['refresh', 'Monthly close', 'Reconciliation, filing and reporting']]
        .map(([ic, t, d]) => `<div class="stat"><span class="stat__ico">${icon(ic)}</span><strong>${t}</strong><span>${d}</span></div>`).join('')}
    </div>
  </section>

  ${marquee()}

  <section class="section" id="ecommerce">
    <div class="container">
      ${secHead('Our specialty', 'E-commerce accounting, <span class="hl-dark">done properly</span>', 'Selling online brings fees, returns, multi-state tax and payouts that never match. We turn that complexity into clean books, correct GST and clear profit.')}
      ${featureGrid()}
      <p class="center mt reveal"><a class="btn btn--primary" href="ecommerce-accounting.html">Explore e-commerce accounting ${icon('arrow')}</a></p>
    </div>
  </section>

  ${problemsBlock('Why most sellers’ books go wrong — and how we fix them', 'These are the issues we see again and again. Each one has a clear, repeatable fix.')}

  <section class="section" id="channels">
    <div class="container">
      ${secHead('Channels we handle', 'Accounting built around where you sell', 'Every marketplace reports and charges differently. Our team knows the detail of each — and of your own store too.')}
      ${channelGrid(b)}
      <div class="center mt reveal"><p class="muted">Also supported</p>${chips(['Myntra', 'Ajio', 'Nykaa', 'JioMart', 'Snapdeal', 'WooCommerce', 'Razorpay', 'PayU'], 'chips--light chips--center')}</div>
    </div>
  </section>

  <section class="section section--soft" id="process">
    <div class="container">
      ${secHead('How we work', 'A simple, repeatable monthly routine', 'No long onboarding and no jargon. Share your reports and we take it from there.')}
      ${stepsHtml(ECOM_FLOW)}
    </div>
  </section>

  <section class="section" id="profit-calculator">
    <div class="container">
      ${secHead('Free tool', 'See what you really earn on every order', 'Add your price, costs, fees and return losses to find the true profit per order — before the marketplace deductions surprise you.')}
      ${profitCalc()}
    </div>
  </section>

  <section class="section section--soft" id="services">
    <div class="container">
      ${secHead('More from us', 'Complete finance support as your business grows', 'Beyond e-commerce accounting, one team can handle the rest of your finance function.')}
      <div class="grid grid--3">${others.map((s, i) => svcCard(s, b, i)).join('')}</div>
      <p class="center mt reveal"><a class="btn btn--outline" href="services.html">View all services ${icon('arrow')}</a></p>
    </div>
  </section>

  <section class="section section--dark">
    <div class="container why">
      <div class="why__intro reveal">
        <p class="eyebrow eyebrow--light">Why choose us</p>
        <h2>Professional rigour, <span class="hl">built for online sellers</span></h2>
        <p>Marketplace reports, fee structures and GST rules for e-commerce are our daily work — not an add-on. You get accuracy, clarity and a team that understands how you sell.</p>
        <a class="btn btn--accent" href="about.html">More about us ${icon('arrow')}</a>
      </div>
      <div class="why__list">
        ${[['store', 'Built around online sellers', 'Marketplace settlements, fees and returns are what we do every day.'],
           ['refresh', 'Reconciled line by line', 'Every payout is matched and differences are listed, never buried.'],
           ['award', 'CA-led review', 'A Chartered Accountant reviews every file before it reaches you or the GST portal.'],
           ['file', 'Clarity every month', 'A plain-language summary and action list, so you know what to fix and where to grow.']]
          .map(([ic, t, d], i) => `<div class="why__item reveal" style="--d:${i * 0.08}s"><span class="ico ico--dark">${icon(ic)}</span><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}
      </div>
    </div>
  </section>

  ${testimonials('section--soft')}

  ${blogTeaser(b)}

  <section class="section section--soft" id="faq">
    <div class="container container--narrow">
      ${secHead('Common questions', 'Frequently asked questions', '')}
      <div class="faq-list">${faqHtml(HOME_FAQS)}</div>
    </div>
  </section>

  ${ctaBand(b)}`;

  const ld = [
    {
      '@context': 'https://schema.org', '@type': 'AccountingService',
      name: SITE.name, url: SITE.url, telephone: SITE.phoneRaw, email: SITE.email,
      description: 'E-commerce accounting, marketplace settlement reconciliation, GST, TCS and tax services for Amazon, Flipkart, Meesho and own-store sellers across India.',
      address: { '@type': 'PostalAddress', streetAddress: SITE.address, addressCountry: 'IN' },
      areaServed: { '@type': 'Country', name: 'India' },
      hasOfferCatalog: {
        '@type': 'OfferCatalog', name: 'E-commerce Accounting, GST & Tax Services',
        itemListElement: SERVICES.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title, url: `${SITE.url}/${s.href || `services/${s.slug}.html`}` } }))
      }
    },
    { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url },
    faqLd(HOME_FAQS)
  ];
  return layout({
    title: `E-commerce Accounting & GST Services for Online Sellers in India | ${SITE.name}`,
    desc: 'CA-led e-commerce accounting for Amazon, Flipkart, Meesho and own-store sellers: settlement reconciliation, multi-state GST, TCS credit matching and profit by SKU. Book a free consultation.',
    file: 'index.html', body, active: 'home', ld
  });
};

/* ---------- SERVICES LISTING ---------- */
pages['services.html'] = () => {
  const b = '';
  const body = `
  ${pageHero({ b, eyebrow: 'Our services', title: 'Accounting, GST &amp; Tax Services', desc: 'E-commerce accounting is our specialty — backed by complete bookkeeping, tax, payroll and audit support under one roof.', crumbs: [['Home', 'index.html'], ['Services', 'services.html']] })}

  ${spotBanner(b)}

  <section class="section">
    <div class="container">
      ${secHead('All services', 'Everything your finances need', 'Hire one service, or let us run the whole finance function.')}
      <div class="filters reveal" role="group" aria-label="Filter services">
        <button class="filter-btn is-active" data-filter="all" aria-pressed="true">All services</button>
        ${Object.entries(CATS).map(([k, v]) => `<button class="filter-btn" data-filter="${k}" aria-pressed="false">${v}</button>`).join('')}
      </div>
      <div class="grid grid--3" id="svc-grid">
        ${SERVICES.map((s, i) => svcCard(s, b, i)).join('')}
      </div>
    </div>
  </section>

  <section class="section section--soft">
    <div class="container split">
      <div class="reveal">
        <p class="eyebrow">How pricing works</p>
        <h2>Simple, written quotes — no surprises</h2>
        <p>Every business is different, so we do not publish one-size-fits-all rates. After a free call we scope the work and send a clear written quote.</p>
        <ul class="checks">
          <li>${icon('check')}<span>Based on channels, order volume, GST registrations and services chosen</span></li>
          <li>${icon('check')}<span>Fixed monthly fee, agreed in writing before we start</span></li>
          <li>${icon('check')}<span>Scale up or down as your business changes</span></li>
        </ul>
        <a class="btn btn--primary" href="contact.html">Request a quote ${icon('arrow')}</a>
      </div>
      <div>${stepsHtml(PROCESS, true)}</div>
    </div>
  </section>

  <section class="section">
    <div class="container container--narrow">
      ${secHead('Questions', 'Before you get in touch', '')}
      <div class="faq-list">${faqHtml(HOME_FAQS.slice(0, 5))}</div>
    </div>
  </section>

  ${ctaBand(b)}`;
  return layout({
    title: 'E-commerce Accounting, GST & Tax Services in India',
    desc: 'E-commerce accounting for online sellers plus bookkeeping, GST, income tax, payroll, audit, financial planning and consulting — CA-led and delivered online across India.',
    file: 'services.html', body, active: 'services',
    ld: [crumbLd([['Home', 'index.html'], ['Services', 'services.html']]), faqLd(HOME_FAQS.slice(0, 5))]
  });
};

/* ---------- E-COMMERCE FLAGSHIP PAGE ---------- */
pages['ecommerce-accounting.html'] = () => {
  const b = '';
  const body = `
  ${pageHero({
    b, eyebrow: 'Our specialty', title: 'E-commerce Accounting for Online Sellers',
    desc: 'Marketplace settlements, fees, returns, multi-state GST and profit by channel — reconciled every month by a Chartered-Accountant-led team.',
    crumbs: [['Home', 'index.html'], ['E-commerce Accounting', 'ecommerce-accounting.html']],
    art: heroArt(),
    extra: `<div class="hero__actions"><a class="btn btn--accent" href="contact.html">Get a free seller consultation ${icon('arrow')}</a><a class="btn btn--ghost" href="#profit">Try the profit calculator</a></div>${chips(MARKETS.slice(0, 9))}`
  })}

  <section class="section">
    <div class="container">
      ${secHead('What we do', 'End-to-end accounting for online sellers', 'From the first settlement report to the final GST return, every moving part of your e-commerce business is covered.')}
      ${featureGrid()}
    </div>
  </section>

  ${problemsBlock('Where e-commerce books usually go wrong', 'We have seen every one of these. Here is how each gets fixed.')}

  <section class="section">
    <div class="container">
      ${secHead('Who we work with', 'Built for every kind of online seller', '')}
      <div class="grid grid--4">
        ${[['cart', 'Marketplace sellers', 'Brands and traders selling through one or many marketplaces.'],
           ['globe', 'Own-store brands', 'Own-store brands on Shopify, WooCommerce or custom platforms.'],
           ['users', 'Resellers & suppliers', 'Sellers working through reseller and supplier channels.'],
           ['layers', 'Multi-channel sellers', 'Businesses combining marketplaces, their own site and offline sales.']]
          .map(([ic, t, d], i) => `<div class="card audience reveal" style="--d:${i * 0.08}s"><span class="ico">${icon(ic)}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}
      </div>
    </div>
  </section>

  <section class="section section--soft" id="channels">
    <div class="container">
      ${secHead('Channels', 'Dedicated expertise for each channel', 'Open a channel to see exactly what we reconcile and the challenges we solve.')}
      ${channelGrid(b)}
    </div>
  </section>

  <section class="section">
    <div class="container split split--center">
      <div class="reveal">
        <p class="eyebrow">What you receive</p>
        <h2>Reports that show the real picture</h2>
        <p>Every month you receive a clear pack — not a pile of spreadsheets — with a plain-language summary and a list of actions.</p>
        <ul class="checks">
          ${ECOM_DELIVERABLES.map(d => `<li>${icon('check')}<span>${d}</span></li>`).join('')}
        </ul>
      </div>
      <div class="report reveal" aria-hidden="true" style="--d:.1s">
        <div class="report__h"><b>Monthly e-commerce report</b><span>Sample layout</span></div>
        <ul>
          ${[['Gross sales by channel', 'Matched'], ['Returns & RTO', 'Tracked'], ['Marketplace fees & ads', 'Booked'], ['Net payout vs bank', 'Reconciled'], ['TCS / TDS credit', 'Claimed'], ['Profit after all costs', 'Reported']]
            .map(([l, s]) => `<li><span>${l}</span><em>${icon('check')}${s}</em></li>`).join('')}
        </ul>
      </div>
    </div>
  </section>

  <section class="section section--soft">
    <div class="container">
      ${secHead('How it works', 'A simple, repeatable monthly routine', '')}
      ${stepsHtml(ECOM_FLOW)}
    </div>
  </section>

  <section class="section" id="profit-calculator">
    <div class="container">
      ${secHead('Free tool', 'Know your true profit per order', 'A quick estimate of what remains after GST, fees, returns and ads.')}
      ${profitCalc().replace('id="profit"', 'id="profit"')}
    </div>
  </section>

  ${testimonials('section--soft')}

  <section class="section">
    <div class="container container--narrow">
      ${secHead('Questions', 'E-commerce accounting FAQs', '')}
      <div class="faq-list">${faqHtml(ECOM_FAQS)}</div>
    </div>
  </section>

  ${ctaBand(b)}`;
  return layout({
    title: 'E-commerce Accounting Services for Online Sellers in India',
    desc: 'Specialist e-commerce accounting: marketplace settlement reconciliation, multi-state GST, TCS credit matching, inventory and profit by SKU for Amazon, Flipkart, Meesho and own-store sellers.',
    file: 'ecommerce-accounting.html', body, active: 'ecom',
    ld: [
      {
        '@context': 'https://schema.org', '@type': 'Service', name: 'E-commerce Accounting', serviceType: 'E-commerce accounting and GST',
        description: 'Marketplace settlement reconciliation, GST, TCS and TDS credit matching, inventory accounting and profit reporting for online sellers.',
        areaServed: { '@type': 'Country', name: 'India' },
        provider: { '@type': 'AccountingService', name: SITE.name, url: SITE.url, telephone: SITE.phoneRaw }
      },
      crumbLd([['Home', 'index.html'], ['E-commerce Accounting', 'ecommerce-accounting.html']]),
      faqLd(ECOM_FAQS)
    ]
  });
};

/* ---------- CHANNEL PAGES ---------- */
const channelPage = (c) => {
  const b = '../';
  const faqs = [...c.faqs, ECOM_FAQS[1], ECOM_FAQS[3], ECOM_FAQS[7]];
  const related = CHANNELS.filter(x => x.slug !== c.slug).slice(0, 3);
  const body = `
  ${pageHero({ b, eyebrow: 'E-commerce accounting', title: esc(c.title), desc: esc(c.short), crumbs: [['Home', 'index.html'], ['E-commerce Accounting', 'ecommerce-accounting.html'], [esc(c.name), '']] })}

  <section class="section">
    <div class="container detail">
      <div class="detail__main">
        <div class="reveal">
          <h2>Overview</h2>
          <p class="lead-dark">${esc(c.intro)}</p>
        </div>
        <div class="reveal">
          <h2>What we reconcile and book</h2>
          <ul class="checks checks--2">${c.reconcile.map(i => `<li>${icon('check')}<span>${esc(i)}</span></li>`).join('')}</ul>
        </div>
        <div class="reveal">
          <h2>Challenges we solve</h2>
          <ul class="issues">${c.challenges.map(i => `<li>${icon('close')}<span>${esc(i)}</span></li>`).join('')}</ul>
        </div>
        <div class="reveal">
          <h2>Our monthly routine</h2>
          ${stepsHtml(ECOM_FLOW, true)}
        </div>
        <div>
          <h2 class="reveal">Frequently asked questions</h2>
          <div class="faq-list">${faqHtml(faqs)}</div>
        </div>
      </div>
      <aside class="detail__side">
        <div class="side-card side-card--cta reveal">
          <h3>Talk to a seller specialist</h3>
          <p>A free call. No obligation, no jargon.</p>
          <a class="btn btn--accent btn--block" href="${b}contact.html">Get a free consultation</a>
          <a class="btn btn--ghost btn--block" href="tel:${SITE.phoneRaw}">${icon('phone')} ${SITE.phone}</a>
        </div>
        <div class="side-card reveal">
          <h3>E-commerce accounting</h3>
          <ul class="side-list">
            <li><a href="${b}ecommerce-accounting.html">Overview</a></li>
            ${CHANNELS.map(x => `<li><a href="${x.slug}.html"${x.slug === c.slug ? ' aria-current="page"' : ''}>${esc(x.title)}</a></li>`).join('')}
          </ul>
        </div>
      </aside>
    </div>
  </section>

  <section class="section section--soft">
    <div class="container">
      ${secHead('Other channels', 'More e-commerce expertise', '')}
      <div class="grid grid--3">
        ${related.map((x, i) => `<a class="card mkt-card reveal" href="${x.slug}.html" style="--d:${i * 0.08}s"><span class="ico">${icon(x.icon)}</span><h3>${esc(x.name)}</h3><p>${esc(x.short)}</p><span class="more">View details ${icon('arrow')}</span></a>`).join('')}
      </div>
    </div>
  </section>

  ${ctaBand(b)}`;
  return layout({
    title: c.title,
    desc: `${c.short} ${c.intro.split('. ')[0]}.`.slice(0, 300),
    file: `ecommerce/${c.slug}.html`, depth: 1, body, active: 'ecom',
    ld: [
      {
        '@context': 'https://schema.org', '@type': 'Service', name: c.title, serviceType: c.title,
        description: c.intro, areaServed: { '@type': 'Country', name: 'India' },
        provider: { '@type': 'AccountingService', name: SITE.name, url: SITE.url, telephone: SITE.phoneRaw }
      },
      crumbLd([['Home', 'index.html'], ['E-commerce Accounting', 'ecommerce-accounting.html'], [c.name, `ecommerce/${c.slug}.html`]]),
      faqLd(faqs)
    ]
  });
};

/* ---------- SERVICE DETAIL ---------- */
const servicePage = (s) => {
  const b = '../';
  const related = SERVICES.filter(x => x.slug !== s.slug && (x.cat === s.cat)).concat(SERVICES.filter(x => x.cat !== s.cat)).slice(0, 3);
  const faqs = [...s.faqs, ...GENERIC_FAQS];
  const body = `
  ${pageHero({ b, eyebrow: CATS[s.cat], title: esc(s.title), desc: esc(s.short), crumbs: [['Home', 'index.html'], ['Services', 'services.html'], [esc(s.title), '']] })}

  <section class="section">
    <div class="container detail">
      <div class="detail__main">
        <div class="reveal">
          <h2>Overview</h2>
          <p class="lead-dark">${esc(s.intro)}</p>
        </div>
        <div class="reveal">
          <h2>What is included</h2>
          <ul class="checks checks--2">
            ${s.includes.map(i => `<li>${icon('check')}<span>${esc(i)}</span></li>`).join('')}
          </ul>
        </div>
        <div class="callout reveal">
          <span class="ico">${icon('target')}</span>
          <div><h3>Who is this for?</h3><p>${esc(s.who)}</p></div>
        </div>
        <div class="reveal">
          <h2>How it works</h2>
          <ol class="steps steps--v">
            ${PROCESS.map(([t, d, ic]) => `<li class="step"><span class="step__n">${icon(ic)}</span><div><h3>${t}</h3><p>${d}</p></div></li>`).join('')}
          </ol>
        </div>
        <div>
          <h2 class="reveal">Frequently asked questions</h2>
          <div class="faq-list">${faqHtml(faqs)}</div>
        </div>
      </div>
      <aside class="detail__side">
        <div class="side-card side-card--cta reveal">
          <h3>Talk to an expert</h3>
          <p>A free call. No obligation, no jargon.</p>
          <a class="btn btn--accent btn--block" href="${b}contact.html">Get a free consultation</a>
          <a class="btn btn--ghost btn--block" href="tel:${SITE.phoneRaw}">${icon('phone')} ${SITE.phone}</a>
        </div>
        <div class="side-card reveal">
          <h3>All services</h3>
          <ul class="side-list">
            ${SERVICES.map(x => `<li><a href="${svcHref(x, '../')}"${x.slug === s.slug ? ' aria-current="page"' : ''}>${esc(x.title)}</a></li>`).join('')}
          </ul>
        </div>
      </aside>
    </div>
  </section>

  <section class="section section--soft">
    <div class="container">
      ${secHead('Related services', 'You may also need', '')}
      <div class="grid grid--3">${related.map((x, i) => svcCard(x, b, i)).join('')}</div>
    </div>
  </section>

  ${ctaBand(b)}`;
  return layout({
    title: `${s.title} Services in India`,
    desc: `${s.short} ${s.intro.split('. ')[0]}.`.slice(0, 300),
    file: `services/${s.slug}.html`, depth: 1, body, active: 'services',
    ld: [
      {
        '@context': 'https://schema.org', '@type': 'Service', name: s.title, serviceType: s.title,
        description: s.intro, areaServed: { '@type': 'Country', name: 'India' },
        provider: { '@type': 'AccountingService', name: SITE.name, url: SITE.url, telephone: SITE.phoneRaw }
      },
      crumbLd([['Home', 'index.html'], ['Services', 'services.html'], [s.title, `services/${s.slug}.html`]]),
      faqLd(faqs)
    ]
  });
};

/* ---------- ABOUT ---------- */
pages['about.html'] = () => {
  const b = '';
  const body = `
  ${pageHero({ b, eyebrow: 'About us', title: 'Your finance partner, not just a filing service', desc: 'We help business owners stay compliant, understand their numbers and make confident decisions.', crumbs: [['Home', 'index.html'], ['About', 'about.html']] })}

  <section class="section">
    <div class="container split split--center">
      <div class="reveal">
        <p class="eyebrow">Who we are</p>
        <h2>Chartered-Accountant-led, owner-friendly</h2>
        <p>We are a team of accountants, tax specialists and Chartered Accountants who believe good finance work should be accurate, on time and easy to understand. Our specialty is e-commerce accounting for online sellers on marketplaces and their own stores.</p>
        <p>Instead of sending you filings and forms you cannot follow, we explain what was done, what is coming next and what needs your attention — in plain language, every month.</p>
        <ul class="checks">
          <li>${icon('check')}<span>Every engagement reviewed by a qualified CA</span></li>
          <li>${icon('check')}<span>Online-first workflows with secure document sharing</span></li>
          <li>${icon('check')}<span>Transparent, written pricing and clear timelines</span></li>
        </ul>
      </div>
      <div class="about-visual reveal" style="--d:.1s" aria-hidden="true">
        <div class="av av--1">${icon('award')}<b>CA-led</b><small>Qualified review on every file</small></div>
        <div class="av av--2">${icon('lock')}<b>Confidential</b><small>Your data stays protected</small></div>
        <div class="av av--3">${icon('clock')}<b>On time</b><small>Deadlines are not negotiable</small></div>
      </div>
    </div>
  </section>

  <section class="section section--soft">
    <div class="container">
      <div class="grid grid--2">
        <div class="card vm reveal"><span class="ico">${icon('eye')}</span><h3>Our vision</h3><p>To be the finance partner that small and growing businesses across India trust first — for accuracy, honesty and clarity.</p></div>
        <div class="card vm reveal" style="--d:.1s"><span class="ico">${icon('target')}</span><h3>Our mission</h3><p>To deliver accurate, timely and understandable accounting and compliance services, so owners can spend their time on growth instead of paperwork.</p></div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="container">
      ${secHead('Our values', 'How we work with every client', '')}
      <div class="grid grid--4">
        ${[['check', 'Accuracy first', 'Numbers are checked, reconciled and reviewed before you ever see them.'],
           ['file', 'Plain language', 'We explain finance in words an owner can use to make decisions.'],
           ['clock', 'Deadlines respected', 'A compliance calendar and reminders keep every due date under control.'],
           ['lock', 'Confidentiality', 'Role-based access and strict confidentiality for all client data.']]
          .map(([ic, t, d], i) => `<div class="card audience reveal" style="--d:${i * 0.08}s"><span class="ico">${icon(ic)}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}
      </div>
    </div>
  </section>

  <section class="section section--dark">
    <div class="container">
      <div class="stats__grid stats__grid--dark reveal">
        <div class="stat"><strong>CA-led</strong><span>Qualified review on every file</span></div>
        <div class="stat"><strong>Multi-channel</strong><span>Marketplaces and own stores</span></div>
        <div class="stat"><strong>Complete</strong><span>Books, GST, tax, payroll, audit</span></div>
        <div class="stat"><strong>All India</strong><span>Online delivery</span></div>
      </div>
    </div>
  </section>

  ${ctaBand(b)}`;
  return layout({
    title: 'About Us — CA-led Accounting & Tax Team',
    desc: `Meet ${SITE.name}: a Chartered Accountant-led team delivering accurate, on-time accounting, GST and tax services with plain-language reporting.`,
    file: 'about.html', body, active: 'about',
    ld: [crumbLd([['Home', 'index.html'], ['About', 'about.html']])]
  });
};

/* ---------- TOOLS ---------- */
pages['tools.html'] = () => {
  const b = '';
  const body = `
  ${pageHero({ b, eyebrow: 'Free tools', title: 'Free calculators for online sellers', desc: 'Work out your true profit per order, GST, loan instalments and investment growth — quick estimates, no signup needed.', crumbs: [['Home', 'index.html'], ['Free Tools', 'tools.html']] })}

  <section class="section">
    <div class="container tools">

      ${profitCalc()}

      <form class="calc reveal" id="gst" data-calc="gst" novalidate>
        <div class="calc__in">
          <h2>GST Calculator</h2>
          <p class="muted">Add GST to a base price, or remove it from a GST-inclusive price.</p>
          <div class="seg" role="radiogroup" aria-label="Calculation mode">
            <label><input type="radio" name="mode" value="add" checked><span>Add GST</span></label>
            <label><input type="radio" name="mode" value="remove"><span>Remove GST</span></label>
          </div>
          <label class="field">Amount (₹)<input type="number" name="amount" placeholder="Enter amount" min="0" step="any" inputmode="decimal"></label>
          <label class="field">GST rate (%)<input type="number" name="rate" placeholder="Enter rate" min="0" max="100" step="any" inputmode="decimal"></label>
          <p class="note">Enter the rate that applies to your goods or services — rates can change.</p>
        </div>
        <div class="calc__out">
          <p class="calc__label">Total amount</p>
          <p class="calc__big" data-out="total">—</p>
          <dl class="out">
            <div><dt>Net amount</dt><dd data-out="net">—</dd></div>
            <div><dt>Total GST</dt><dd data-out="gst">—</dd></div>
            <div><dt>CGST (half)</dt><dd data-out="cgst">—</dd></div>
            <div><dt>SGST (half)</dt><dd data-out="sgst">—</dd></div>
          </dl>
          <p class="note note--light">For inter-state supplies the full GST amount is charged as IGST.</p>
        </div>
      </form>

      <form class="calc reveal" id="emi" data-calc="emi" novalidate>
        <div class="calc__in">
          <h2>EMI Calculator</h2>
          <p class="muted">Estimate your monthly loan instalment and total interest.</p>
          <label class="field">Loan amount (₹)<input type="number" name="principal" placeholder="Enter loan amount" min="0" step="any" inputmode="decimal"></label>
          <label class="field">Interest rate (% per year)<input type="number" name="rate" placeholder="Enter rate" min="0" step="any" inputmode="decimal"></label>
          <label class="field">Tenure (years)<input type="number" name="years" placeholder="Enter tenure" min="0" step="any" inputmode="decimal"></label>
        </div>
        <div class="calc__out">
          <p class="calc__label">Monthly EMI</p>
          <p class="calc__big" data-out="emi">—</p>
          <div class="donut-wrap"><div class="donut" data-donut><span>Interest</span></div>
            <ul class="legend"><li><i class="l1"></i>Principal</li><li><i class="l2"></i>Interest</li></ul></div>
          <dl class="out">
            <div><dt>Principal</dt><dd data-out="principal">—</dd></div>
            <div><dt>Total interest</dt><dd data-out="interest">—</dd></div>
            <div><dt>Total payment</dt><dd data-out="total">—</dd></div>
          </dl>
        </div>
      </form>

      <form class="calc reveal" id="sip" data-calc="sip" novalidate>
        <div class="calc__in">
          <h2>SIP Calculator</h2>
          <p class="muted">See how a regular monthly investment could grow.</p>
          <label class="field">Monthly investment (₹)<input type="number" name="monthly" placeholder="Enter amount" min="0" step="any" inputmode="decimal"></label>
          <label class="field">Expected return (% per year)<input type="number" name="rate" placeholder="Enter rate" min="0" step="any" inputmode="decimal"></label>
          <label class="field">Time period (years)<input type="number" name="years" placeholder="Enter years" min="0" step="any" inputmode="decimal"></label>
        </div>
        <div class="calc__out">
          <p class="calc__label">Estimated maturity value</p>
          <p class="calc__big" data-out="maturity">—</p>
          <div class="donut-wrap"><div class="donut" data-donut><span>Returns</span></div>
            <ul class="legend"><li><i class="l1"></i>Invested</li><li><i class="l2"></i>Returns</li></ul></div>
          <dl class="out">
            <div><dt>Amount invested</dt><dd data-out="invested">—</dd></div>
            <div><dt>Estimated returns</dt><dd data-out="returns">—</dd></div>
          </dl>
        </div>
      </form>

      <p class="disclaimer disclaimer--dark">These calculators are for illustration only. Actual results depend on the applicable rates, terms and your individual circumstances. Please consult us before acting on any estimate.</p>
    </div>
  </section>

  ${ctaBand(b)}`;
  return layout({
    title: 'Free Seller Profit, GST, EMI & SIP Calculators',
    desc: 'Free calculators for online sellers: marketplace profit per order, GST (add or remove, CGST/SGST split), loan EMI and SIP growth. Quick and no signup required.',
    file: 'tools.html', body, active: 'tools',
    ld: [crumbLd([['Home', 'index.html'], ['Free Tools', 'tools.html']])]
  });
};

/* ---------- CONTACT ---------- */
pages['contact.html'] = () => {
  const b = '';
  const body = `
  ${pageHero({ b, eyebrow: 'Contact us', title: 'Selling online? Let’s talk about your books', desc: 'Book a free consultation. Tell us what you need and we will reply within one working day.', crumbs: [['Home', 'index.html'], ['Contact', 'contact.html']] })}

  <section class="section">
    <div class="container contact">
      <div class="contact__info">
        ${[['phone', 'Call us', `<a href="tel:${SITE.phoneRaw}">${SITE.phone}</a>`],
           ['mail', 'Email us', `<a href="mailto:${SITE.email}">${SITE.email}</a>`],
           ['pin', 'Visit our office', `${SITE.address}<br><small>By appointment — please call ahead</small>`],
           ['clock', 'Office hours', SITE.hours]]
          .map(([ic, t, d], i) => `<div class="info-card reveal" style="--d:${i * 0.06}s"><span class="ico">${icon(ic)}</span><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}
        <a class="btn btn--wa btn--block reveal" href="https://wa.me/${SITE.whatsapp}" target="_blank" rel="noopener">${icon('chat')} Chat on WhatsApp</a>
        <div class="map reveal" aria-hidden="true"><span class="map__pin">${icon('pin')}</span><span class="map__label">Map placeholder — embed your Google Map here</span></div>
      </div>

      <form class="form reveal" id="contact-form" novalidate style="--d:.1s">
        <h2>Send us a message</h2>
        <p class="muted">Fields marked * are required.</p>
        <div class="form__row">
          <label class="field">Full name *<input type="text" name="name" autocomplete="name" required></label>
          <label class="field">Phone *<input type="tel" name="phone" autocomplete="tel" required></label>
        </div>
        <label class="field">Email *<input type="email" name="email" autocomplete="email" required></label>
        <label class="field">I’m interested in
          <select name="service">
            <option value="">Select a service (optional)</option>
            ${SERVICES.map(s => `<option>${esc(s.title)}</option>`).join('')}
          </select>
        </label>
        <label class="field">Where do you sell? (optional)<input type="text" name="channels" placeholder="e.g. Amazon, Flipkart, own online store"></label>
        <label class="field">Message *<textarea name="message" rows="5" required></textarea></label>
        <div class="hp" aria-hidden="true"><label>Leave empty<input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
        <button class="btn btn--accent btn--block" type="submit">Send message ${icon('arrow')}</button>
        <p class="form-note" role="status" aria-live="polite"></p>
      </form>
    </div>
  </section>`;
  return layout({
    title: 'Contact Us — Free Accounting & GST Consultation',
    desc: `Contact ${SITE.name} for a free consultation on accounting, GST, tax, payroll or audit. Call, email or send us a message.`,
    file: 'contact.html', body, active: 'contact',
    ld: [crumbLd([['Home', 'index.html'], ['Contact', 'contact.html']]), { '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact', url: `${SITE.url}/contact.html` }]
  });
};

/* ---------- blog / testimonial / bot components ---------- */
const postHref = (p, b) => `${b}blog/${p.slug}.html`;

const postCard = (p, b, i = 0, featured = false) => `
  <article class="card post-card${featured ? ' post-card--featured' : ''} reveal" data-cat="${esc(p.cat)}" style="--d:${(i % 3) * 0.08}s">
    <a class="post-card__cover" href="${postHref(p, b)}" tabindex="-1" aria-hidden="true"><span class="post-card__ico">${icon(p.icon)}</span><span class="post-card__tag">${esc(p.cat)}</span></a>
    <div class="post-card__body">
      <h3><a href="${postHref(p, b)}">${esc(p.title)}</a></h3>
      <p>${esc(p.excerpt)}</p>
      <a class="more" href="${postHref(p, b)}" aria-label="Read: ${esc(p.title)}">Read article ${icon('arrow')}</a>
    </div>
  </article>`;

const testimonials = (cls = 'section--soft') => `
  <section class="section ${cls}" id="testimonials">
    <div class="container">
      ${secHead('Testimonials', 'What online sellers say about working with us', 'Calm books, correct GST and clear profit — in the words of the sellers we support.')}
      <div class="grid grid--3">
        ${TESTIMONIALS.map(([ic, who, kind, q], i) => `
        <figure class="card tcard reveal" style="--d:${i * 0.1}s">
          <span class="tcard__tag">Sample</span>
          <span class="tcard__q">${icon('quote')}</span>
          <blockquote>${esc(q)}</blockquote>
          <figcaption><span class="ico ico--sm">${icon(ic)}</span><span><b>${esc(who)}</b><small>${esc(kind)}</small></span></figcaption>
        </figure>`).join('')}
      </div>
      <p class="sample-note reveal">Sample feedback shown for design preview — replace with your clients’ real testimonials before launch.</p>
    </div>
  </section>`;

const blogTeaser = b => `
  <section class="section" id="blog-teaser">
    <div class="container">
      ${secHead('From the blog', 'Practical guides for online sellers', 'Plain-language articles on settlements, GST, returns and profit.')}
      <div class="grid grid--3">${BLOG_POSTS.slice(0, 3).map((p, i) => postCard(p, b, i)).join('')}</div>
      <p class="center mt reveal"><a class="btn btn--outline" href="${b}blog.html">Read all articles ${icon('arrow')}</a></p>
    </div>
  </section>`;

const botWidget = () => `
<div class="bot" id="bot">
  <div class="bot__teaser" hidden><span>Need help? Chat with us</span><button type="button" class="bot__teaser-x" aria-label="Dismiss">${icon('close')}</button></div>
  <button class="bot__launch" type="button" aria-expanded="false" aria-controls="bot-panel" aria-label="Open chat">${icon('chat')}<span class="bot__ping" aria-hidden="true"></span></button>
  <section class="bot__panel" id="bot-panel" role="dialog" aria-label="Chat with ${esc(BOT_FLOW.botName)}" hidden>
    <header class="bot__head">
      <span class="bot__avatar">${icon('bot')}</span>
      <div class="bot__who"><b>${esc(BOT_FLOW.botName)}</b><small><i class="bot__dot"></i> Online now</small></div>
      <button type="button" class="bot__restart" aria-label="Restart conversation" title="Restart">${icon('refresh')}</button>
      <button type="button" class="bot__close" aria-label="Close chat">${icon('close')}</button>
    </header>
    <div class="bot__bar" aria-hidden="true"><span></span></div>
    <div class="bot__log" role="log" aria-live="polite"></div>
    <div class="bot__input"></div>
    <p class="bot__foot">Your details are used only to respond to your enquiry.</p>
  </section>
  <script type="application/json" id="bot-flow">${JSON.stringify(BOT_FLOW).replace(/</g, '\\u003c')}</script>
</div>`;

/* ---------- BLOG INDEX ---------- */
pages['blog.html'] = () => {
  const b = '';
  const [first, ...rest] = BLOG_POSTS;
  const body = `
  ${pageHero({ b, eyebrow: 'Blog & guides', title: 'Practical guides for online sellers', desc: 'Plain-language articles on marketplace settlements, GST, returns, profit and running a healthy online business.', crumbs: [['Home', 'index.html'], ['Blog', 'blog.html']] })}

  <section class="section section--tight">
    <div class="container">
      <article class="feature-post reveal">
        <a class="feature-post__cover" href="${postHref(first, b)}" tabindex="-1" aria-hidden="true"><span class="post-card__ico">${icon(first.icon)}</span></a>
        <div class="feature-post__body">
          <span class="badge">★ Featured guide</span>
          <p class="eyebrow">${esc(first.cat)}</p>
          <h2><a href="${postHref(first, b)}">${esc(first.title)}</a></h2>
          <p>${esc(first.excerpt)}</p>
          <a class="btn btn--primary" href="${postHref(first, b)}">Read the guide ${icon('arrow')}</a>
        </div>
      </article>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="filters reveal" role="group" aria-label="Filter articles">
        <button class="filter-btn is-active" data-filter="all" aria-pressed="true">All articles</button>
        ${BLOG_CATS.map(c => `<button class="filter-btn" data-filter="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join('')}
      </div>
      <div class="grid grid--3" id="blog-grid">
        ${BLOG_POSTS.map((p, i) => postCard(p, b, i)).join('')}
      </div>
    </div>
  </section>

  ${ctaBand(b)}`;
  return layout({
    title: 'Blog: E-commerce Accounting, GST & Profit Guides for Online Sellers',
    desc: 'Practical, plain-language guides for online sellers: marketplace settlement reconciliation, GST and tax collected at source, returns and RTO, SKU-wise profit and business structure.',
    file: 'blog.html', body, active: 'blog',
    ld: [
      crumbLd([['Home', 'index.html'], ['Blog', 'blog.html']]),
      { '@context': 'https://schema.org', '@type': 'Blog', name: `${SITE.name} Blog`, url: `${SITE.url}/blog.html`, blogPost: BLOG_POSTS.map(p => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE.url}/blog/${p.slug}.html` })) }
    ]
  });
};

/* ---------- BLOG POST ---------- */
const postPage = (p) => {
  const b = '../';
  const others = BLOG_POSTS.filter(x => x.slug !== p.slug);
  const related = others.filter(x => x.cat === p.cat).concat(others.filter(x => x.cat !== p.cat)).slice(0, 3);
  const body = `
  ${pageHero({ b, eyebrow: esc(p.cat), title: esc(p.title), desc: esc(p.excerpt), crumbs: [['Home', 'index.html'], ['Blog', 'blog.html'], [esc(p.cat), '']] })}

  <section class="section">
    <div class="container detail">
      <article class="detail__main prose">
        <p class="lead-dark reveal">${esc(p.lead)}</p>
        ${p.sections.map(s => `
        <div class="reveal">
          <h2>${esc(s.h)}</h2>
          ${(s.p || []).map(t => `<p>${esc(t)}</p>`).join('')}
          ${s.list ? `<ul class="checks">${s.list.map(i => `<li>${icon('check')}<span>${esc(i)}</span></li>`).join('')}</ul>` : ''}
        </div>`).join('')}
        <div class="callout reveal">
          <span class="ico">${icon('target')}</span>
          <div><h3>Key takeaways</h3><ul class="takeaways">${p.takeaways.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
        </div>
        <p class="sample-note reveal">${BLOG_NOTE}</p>
      </article>
      <aside class="detail__side">
        <div class="side-card side-card--cta reveal">
          <h3>Need this handled for you?</h3>
          <p>Our team does this for online sellers every month.</p>
          <a class="btn btn--accent btn--block" href="${b}contact.html">Get a free consultation</a>
          <a class="btn btn--ghost btn--block" href="${b}ecommerce-accounting.html">E-commerce accounting</a>
        </div>
        <div class="side-card reveal">
          <h3>More articles</h3>
          <ul class="side-list">
            ${others.map(x => `<li><a href="${x.slug}.html">${esc(x.title)}</a></li>`).join('')}
          </ul>
        </div>
      </aside>
    </div>
  </section>

  <section class="section section--soft">
    <div class="container">
      ${secHead('Keep reading', 'Related articles', '')}
      <div class="grid grid--3">${related.map((x, i) => postCard(x, b, i)).join('')}</div>
    </div>
  </section>

  ${ctaBand(b)}`;
  return layout({
    title: p.title,
    desc: p.excerpt,
    file: `blog/${p.slug}.html`, depth: 1, body, active: 'blog',
    ld: [
      {
        '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.excerpt,
        articleSection: p.cat, mainEntityOfPage: `${SITE.url}/blog/${p.slug}.html`,
        author: { '@type': 'Organization', name: SITE.name }, publisher: { '@type': 'Organization', name: SITE.name }
      },
      crumbLd([['Home', 'index.html'], ['Blog', 'blog.html'], [p.title, `blog/${p.slug}.html`]])
    ]
  });
};

/* ---------- LEADS VIEWER (local demo only; not indexed) ---------- */
const leadsPage = () => `<!DOCTYPE html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Chat enquiries (local demo)</title>
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<style>
body{font:15px/1.5 system-ui,Segoe UI,Arial,sans-serif;margin:0;background:#f4f7f7;color:#10211f}
.wrap{max-width:1180px;margin:0 auto;padding:28px 20px}
h1{margin:0 0 4px;font-size:1.6rem}p.s{margin:0 0 18px;color:#52645f}
.bar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:16px}
button,a.b{padding:10px 16px;border-radius:10px;border:1px solid #cbd9d6;background:#fff;cursor:pointer;font:600 .9rem system-ui;color:#0f524e;text-decoration:none}
button:hover,a.b:hover{background:#e8f4f2}
.card{background:#fff;border:1px solid #dbe7e4;border-radius:14px;overflow:auto}
table{border-collapse:collapse;width:100%;min-width:860px}th,td{padding:11px 14px;text-align:left;border-bottom:1px solid #edf3f1;vertical-align:top}
th{background:#f1f7f6;font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:#52645f}
.empty{padding:36px;text-align:center;color:#52645f}.warn{background:#fff3dc;border:1px solid #f3d9a2;border-radius:10px;padding:10px 14px;margin-bottom:16px;font-size:.9rem}
</style></head><body><div class="wrap">
<h1>Chat enquiries</h1><p class="s">Details collected by the website chat assistant (stored in <code>data/leads.jsonl</code> on this computer).</p>
<div class="warn">Local demo viewer. It has no login — do not publish this page or the <code>data</code> folder on a live website.</div>
<div class="bar"><button id="reload">Refresh</button><button id="dl">Download JSON</button><a class="b" href="index.html">Back to site</a></div>
<div class="card"><div id="out" class="empty">Loading…</div></div></div>
<script>
var rows=[];
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function j(v){return Array.isArray(v)?v.join(', '):v}
function draw(){
  var o=document.getElementById('out');
  if(!rows.length){o.className='empty';o.textContent='No enquiries yet. Open the chat on the website and complete the conversation.';return}
  o.className='';
  o.innerHTML='<table><thead><tr><th>Received</th><th>Name</th><th>Email</th><th>Phone</th><th>Selling on</th><th>Looking for</th><th>Stage</th><th>Best time</th><th>Notes</th></tr></thead><tbody>'+
  rows.slice().reverse().map(function(r){return '<tr><td>'+esc(r.receivedAt)+'</td><td>'+esc(r.name)+'</td><td>'+esc(r.email)+'</td><td>'+esc(r.phone)+'</td><td>'+esc(j(r.channels))+'</td><td>'+esc(j(r.services))+'</td><td>'+esc(r.stage)+'</td><td>'+esc(r.preferredTime)+'</td><td>'+esc(r.requirement)+'</td></tr>'}).join('')+'</tbody></table>';
}
function load(){fetch('/api/leads').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){rows=d;draw()}).catch(function(){document.getElementById('out').className='empty';document.getElementById('out').textContent='Could not load enquiries. Start the site with run.bat (server.py) so enquiries can be saved and read.'})}
document.getElementById('reload').onclick=load;
document.getElementById('dl').onclick=function(){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}));a.download='enquiries.json';a.click()};
load();
</script></body></html>
`;



/* ---------- 404 ---------- */
pages['404.html'] = () => layout({
  title: 'Page not found', desc: 'The page you are looking for could not be found.', file: '404.html',
  body: `<section class="section"><div class="container center nf"><p class="nf__n">Oops</p><h1>Page not found</h1><p class="muted">The page you are looking for may have moved or no longer exists.</p><p class="mt"><a class="btn btn--primary" href="index.html">Back to home</a> <a class="btn btn--outline" href="services.html">View services</a></p></div></section>`
}).replace('<meta name="robots" content="index,follow,max-image-preview:large">', '<meta name="robots" content="noindex">');

/* ------------------------------------------------------------------ */
/* WRITE FILES                                                         */
/* ------------------------------------------------------------------ */
const write = (rel, content) => {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, content, 'utf8');
};
Object.entries(pages).forEach(([f, fn]) => write(f, fn()));
SERVICES.filter(s => !s.href).forEach(s => write(`services/${s.slug}.html`, servicePage(s)));
CHANNELS.forEach(c => write(`ecommerce/${c.slug}.html`, channelPage(c)));
BLOG_POSTS.forEach(p => write(`blog/${p.slug}.html`, postPage(p)));
write('leads.html', leadsPage());

const urls = ['index.html', 'ecommerce-accounting.html', ...CHANNELS.map(c => `ecommerce/${c.slug}.html`), 'services.html', ...SERVICES.filter(s => !s.href).map(s => `services/${s.slug}.html`), 'about.html', 'blog.html', ...BLOG_POSTS.map(p => `blog/${p.slug}.html`), 'tools.html', 'contact.html'];
const today = new Date().toISOString().slice(0, 10);
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${SITE.url}/${u === 'index.html' ? '' : u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /_source/\nDisallow: /leads.html\nDisallow: /data/\nDisallow: /api/\n\nSitemap: ${SITE.url}/sitemap.xml\n`);
const markSvg = (size) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"${size ? ` width="${size}" height="${size}"` : ''}><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a8f86"/><stop offset="1" stop-color="#0b3f3c"/></linearGradient><clipPath id="c"><rect width="48" height="48" rx="14"/></clipPath></defs><rect width="48" height="48" rx="14" fill="url(#g)"/><g clip-path="url(#c)"><circle cx="42" cy="4" r="18" fill="#fff" opacity=".09"/><circle cx="4" cy="46" r="16" fill="#000" opacity=".08"/></g><path d="M16 37V15a4 4 0 0 1 4-4h17" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 32.5l5.5-5.5 4 3.5 8-9.5M33.5 21h6v6" fill="none" stroke="#f5a623" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>\n`;
write('assets/favicon.svg', markSvg());
write('assets/logo-mark.svg', markSvg(256));
write('assets/logo.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 56" width="500" height="112"><g transform="translate(4 4) scale(.958)"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a8f86"/><stop offset="1" stop-color="#0b3f3c"/></linearGradient><clipPath id="c"><rect width="48" height="48" rx="14"/></clipPath></defs><rect width="48" height="48" rx="14" fill="url(#g)"/><g clip-path="url(#c)"><circle cx="42" cy="4" r="18" fill="#fff" opacity=".09"/><circle cx="4" cy="46" r="16" fill="#000" opacity=".08"/></g><path d="M16 37V15a4 4 0 0 1 4-4h17" fill="none" stroke="#fff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 32.5l5.5-5.5 4 3.5 8-9.5M33.5 21h6v6" fill="none" stroke="#f5a623" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g><text x="62" y="30" font-family="'Plus Jakarta Sans','Segoe UI',Arial,sans-serif" font-size="27" font-weight="800" fill="#072f2d" letter-spacing="-.5">${SITE.brand}</text><text x="63" y="46" font-family="'Plus Jakarta Sans','Segoe UI',Arial,sans-serif" font-size="9.5" font-weight="700" fill="#14706a" letter-spacing="4.2">${SITE.sub.toUpperCase()}</text></svg>\n`);
console.log(`Built ${Object.keys(pages).length + SERVICES.filter(s => !s.href).length + CHANNELS.length + BLOG_POSTS.length + 1} pages.`);
