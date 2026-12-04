# The Medical Collectivee — Website

The current site is a static resource overview for healthcare students. It uses plain HTML, CSS, and JavaScript with no build step. Serve the repository root to preview it; on Netlify, the contact and newsletter forms use Netlify Forms.

This repository does not contain the original product catalog, shop pages, or payment and delivery functions. The notes below describe the original storefront template and apply only if those files are restored.

---

## 📁 What's in here

```
the-medical-collectivee/
├── netlify.toml                  ← Netlify settings (publish folder, functions, headers)
├── README.md                     ← this guide
├── .gitignore
├── public/                       ← THE WEBSITE (everything here is public)
│   ├── index.html                ← Home: hero, professions, featured, categories, about, FAQ, newsletter, contact
│   ├── shop.html                 ← Shop with search, category / profession filters, sorting
│   ├── product.html              ← Product page (product.html?id=product-id)
│   ├── cart.html                 ← Full cart page
│   ├── success.html              ← Order confirmation + downloads (after real Stripe payment)
│   ├── policies.html             ← Refund, terms & privacy (fill in the highlighted [brackets])
│   ├── 404.html
│   ├── css/styles.css            ← All styling & animations
│   ├── js/products.js            ← ⭐ YOUR PRODUCT CATALOG — edit this to add/change products
│   ├── js/config.js              ← ⭐ Store settings: email, social links, announcement bar
│   ├── js/app.js                 ← Cart, search, header/footer, animations, checkout call
│   ├── js/pages.js               ← Page-specific rendering
│   ├── js/vendor/lenis.min.js    ← Smooth-scrolling library (MIT license)
│   └── assets/
│       ├── brand-symbol.png
│       ├── og-image.png          ← Image shown when your link is shared on social media
│       └── products/             ← (create it) your product cover & preview images
└── netlify/                      ← SERVER CODE (never sent to browsers)
    ├── functions/
    │   ├── create-checkout-session.js   ← Starts Stripe Checkout with server-verified prices
    │   ├── stripe-webhook.js            ← Emails download links after payment is confirmed
    │   ├── order-status.js              ← Confirms payment for the success page
    │   └── download.js                  ← Checks expiring download links, then serves the file
    └── lib/
        ├── shop.js                      ← Shared helpers (Stripe API, signed links)
        └── delivery-files.js            ← ⭐ PRIVATE map of product → file location
```

---

## 🚀 Deploy (GitHub → Netlify)

1. **Create a GitHub repository.** Make it **Private**, because `netlify/lib/delivery-files.js` will hold your file links.
2. **Upload this whole folder** to the repository (drag and drop on GitHub, or use GitHub Desktop).
3. In **Netlify → Add new site → Import an existing project**, pick the repository.
   Netlify reads `netlify.toml` automatically, so leave the build command **empty**. Publish directory is `public`.
4. Click **Deploy**. The site goes live straight away; checkout starts working once you finish the setup below.
5. **Turn on Forms:** Netlify → *Site configuration → Forms → Enable form detection*, then redeploy once.
   The newsletter and contact forms then show up under **Forms**, and you can add email notifications there.
6. Optional: add your own domain under *Domain management*.

**Preview on your computer:** from the `public` folder, run `python3 -m http.server`, then open http://localhost:8000.
Shopping, search and animations all work locally. **Checkout and forms only work on Netlify**, so locally they show a clear "not available yet" message. They never pretend to succeed.

---

## 🛍️ Managing products — `public/js/products.js`

Everything about products lives in this one file. The storefront and the secure checkout both read it, so changing a price here changes it everywhere, including what Stripe charges.

> ⚠️ The 17 products included are **sample listings** to show the design. Replace the names, descriptions, page counts and prices with your real products.

**Add a product:** copy an existing `{ ... }` block in `PRODUCTS`, paste it below, and edit it:

| Field | What it does |
|---|---|
| `id` | Unique, lowercase-with-dashes. Becomes the link: `product.html?id=your-id` |
| `price` / `compareAt` | Price in dollars. `compareAt` (optional) shows a crossed-out "was" price and a Save badge |
| `category` | One `id` from `CATEGORIES` |
| `professions` | One or more `id`s from `PROFESSIONS` (powers "Shop by profession") |
| `image` | Optional, e.g. `"assets/products/nclex-cover.jpg"`. Leave `""` to use the auto-designed cover |
| `previews` | Optional list of preview page images. If empty, sample page layouts are shown |
| `cover` | Colors/icon for the auto cover: themes `teal navy rose gold sage plum slate`; icons are listed at the top of the file |
| `featured` / `bestseller` / `isNew` | Control homepage tabs and badges. **Only set `bestseller` from real sales.** |
| `includes` | Bullet list shown under "What's inside" |

**Upload images:** put files in `public/assets/products/` (JPG/PNG/WebP, about 1200×1500 px, under 300 KB) and reference them in `image` or `previews`.

**Add a category or profession:** add an entry to `CATEGORIES` or `PROFESSIONS`. The filters, homepage tiles, footer and counts update automatically. A profession needs an `image` URL.

**After adding a product**, also add its `id` to `netlify/lib/delivery-files.js` with its file link (see below).

---

## 💳 Payment processing — required external service: **Stripe**

Payments go through **Stripe Checkout**, Stripe's hosted, PCI-compliant payment page. Your site never handles card numbers. The cart sends only product IDs to your Netlify function, and the function looks up the real prices in `products.js`, so prices can't be tampered with in the browser.

**Setup**

1. Create an account at **stripe.com** and finish account activation (business details and bank account).
2. Stripe Dashboard → **Developers → API keys** → copy the **Secret key** (`sk_test_…` while testing, `sk_live_…` for real sales).
3. Netlify → *Site configuration → Environment variables* → add `STRIPE_SECRET_KEY`.
4. Stripe Dashboard → **Settings → Emails** → turn on **successful payment receipts** so customers get a Stripe receipt.
5. Redeploy. The **Secure checkout** button now opens Stripe.

**Test it** with test keys and card `4242 4242 4242 4242`, any future date and any CVC. Switch to live keys only when you're ready to sell.

**Sales tax / VAT (optional):** to have Stripe calculate tax, set up **Stripe Tax** in the dashboard, then add `STRIPE_AUTOMATIC_TAX` = `true`. Digital-goods tax rules vary by state and country, so check with an accountant.

**Discount codes:** create Promotion Codes in Stripe → *Products → Coupons*. Customers enter them on the Stripe checkout page.

---

## 📦 Automated digital delivery — required external services

After a **confirmed** payment, customers get their files two ways:

1. **On the success page.** `success.html` asks Stripe whether the order is actually paid, and only then shows download buttons.
2. **By email.** Stripe notifies `stripe-webhook.js`, which verifies Stripe's signature and emails the download links through **Resend**.

Download links are **signed and expire** (7 days by default). The real file location is only revealed to someone holding a valid, paid link.

### A) Connect the Stripe webhook
1. Stripe → **Developers → Webhooks → Add endpoint**
2. URL: `https://YOUR-SITE.netlify.app/.netlify/functions/stripe-webhook`
3. Events: `checkout.session.completed` and `checkout.session.async_payment_succeeded`
4. Copy the **Signing secret** (`whsec_…`) → Netlify env var `STRIPE_WEBHOOK_SECRET`

### B) Delivery email — Resend (resend.com, free tier available)
1. Create an account, then **verify your domain** (they walk you through adding DNS records).
2. Create an API key → Netlify env var `RESEND_API_KEY`
3. Netlify env var `FROM_EMAIL`, e.g. `The Medical Collectivee <orders@yourdomain.com>`
4. Optional: `REPLY_TO_EMAIL` set to your support inbox

If you skip Resend, customers still get their downloads on the success page. They just won't get the email.

### C) Download link security
Netlify env var `DOWNLOAD_SECRET` = a long random password (40+ random characters). This signs the download links.

### D) Hosting your product files
Upload your finished PDFs **outside** the public website, somewhere that gives you a **direct download link**, then paste each link into `netlify/lib/delivery-files.js`:

```js
"cna-complete-study-guide": "https://your-storage.example.com/cna-guide.pdf",
```

Options, from simplest to most secure:
- **Dropbox / Google Drive share link** set to direct download. Easy, but once a customer has the link they could pass it on.
- **Cloudflare R2 / Amazon S3** (a private bucket with a public file URL). Cheap and reliable.
- If you need links that can't be shared, use storage that supports *signed URLs*, or a dedicated digital-delivery platform.

Instead of editing the file, you can paste the same map as JSON into a Netlify env var called `DELIVERY_FILES`. That lets you keep file links out of GitHub entirely.

A product without a file link can still be sold. The customer is told the file will be sent shortly, and you can email it yourself.

### Environment variables summary (Netlify → Site configuration → Environment variables)

| Variable | Required | Purpose |
|---|---|---|
| `STRIPE_SECRET_KEY` | ✅ | Creates checkout sessions, confirms payments |
| `STRIPE_WEBHOOK_SECRET` | ✅ for emails | Verifies webhooks really come from Stripe |
| `DOWNLOAD_SECRET` | ✅ for downloads | Signs expiring download links |
| `RESEND_API_KEY` | ✅ for emails | Sends the delivery email |
| `FROM_EMAIL` | ✅ for emails | Sender address on a domain verified in Resend |
| `REPLY_TO_EMAIL` | optional | Where customer replies go |
| `DELIVERY_FILES` | optional | JSON map that overrides `delivery-files.js` |
| `DOWNLOAD_LINK_DAYS` | optional | Link lifetime in days (default 7) |
| `STRIPE_AUTOMATIC_TAX` | optional | `true` to enable Stripe Tax |
| `STORE_CURRENCY` | optional | Default `usd` (also update `currency` in `config.js`) |
| `SITE_URL` | optional | Your custom domain, e.g. `https://themedicalcollectivee.com` (Netlify fills this in otherwise) |

Redeploy after changing environment variables.

**Prefer no-code delivery?** A merchant-of-record platform (for example Lemon Squeezy, Payhip or Gumroad) handles payment, sales tax and file delivery for a higher fee. You'd link each product to its checkout page instead of using the cart. The Stripe setup above keeps fees lowest and keeps customers on your branded site.

---

## ✉️ Newsletter, contact & social

- **Forms** use **Netlify Forms** (free tier included). Turn on form detection (see Deploy step 5). To push newsletter sign-ups into Mailchimp, Kit (ConvertKit), Klaviyo and similar tools, use Netlify's form notifications/webhooks or Zapier.
- **Email address, social links, announcement bar:** edit `public/js/config.js`. Delete a social line to hide that icon.
- **Social sharing:** pages include Open Graph tags and `assets/og-image.png`. Product pages have Pinterest, Facebook, X and copy-link buttons. Once you have a domain, change `og:image` in the HTML files to a full URL (e.g. `https://yourdomain.com/assets/og-image.png`). Some platforms require that.

---

## 🖼️ Photography

Lifestyle photos load from **Unsplash** (free for commercial use under the Unsplash License). To use your own, put images in `public/assets/` and replace the `images.unsplash.com/...` links in `index.html` and in `PROFESSIONS` inside `products.js`.

---

## ✅ Launch checklist

- [ ] Replace sample products, prices and descriptions in `products.js`
- [ ] Set your support email and social links in `config.js`
- [ ] Fill in every highlighted `[bracket]` in `policies.html` and have it reviewed
- [ ] Add Stripe, webhook, Resend and download secrets in Netlify
- [ ] Add file links in `delivery-files.js` (repo kept private) or `DELIVERY_FILES`
- [ ] Turn on Netlify form detection
- [ ] Make a test purchase in Stripe **test mode** and confirm the success page and email
- [ ] Switch to live Stripe keys

*Built with semantic HTML, keyboard-accessible menus/drawers, and full support for reduced-motion preferences.*
