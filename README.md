# MM Clothing website

A lightweight, responsive static storefront designed for GitHub Pages. No paid theme, plugin, Shopify plan, or server is required for this first version.

## Included
- Responsive homepage and navigation
- Product catalogue driven by `products.js`
- Shopping bag stored in the visitor's browser
- WhatsApp order-enquiry flow (requires business number configuration)
- Basic SEO metadata
- Shipping/returns and privacy placeholder pages
- Original MM monogram crop in `assets/mm-monogram.jpg`

## Before launch
1. Open `config.js`.
2. Add the official business WhatsApp number in international digits-only format (Pakistan example: `923001234567`).
3. Add official social links only after the pages exist.
4. Add verified products to `products.js` and upload their real photographs under `assets/products/`.
5. Replace the shipping/returns placeholder with the actual courier and returns policy.
6. Test the website on a phone and desktop, and place a test order enquiry.

## Add a product
Copy this object into the `window.MM_PRODUCTS` array in `products.js`:

```js
{
  id: "MM001",
  name: "Printed Lawn Three-Piece",
  category: "Everyday",
  fabric: "Lawn",
  details: "Unstitched 3-piece suit",
  price: 3500,
  description: "Verified product description.",
  images: ["assets/products/MM001-front.jpg"],
  available: true,
  featured: true
}
```

Use only real product photos and verified details. `price` is the customer-facing price in PKR.

## Publish on GitHub Pages
1. Create a GitHub repository named `mm-clothing` (or another available name).
2. Upload all files and folders from this project to the repository root.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select the `main` branch and `/ (root)`, then Save.
6. GitHub will provide a free address similar to `https://YOUR-USERNAME.github.io/mm-clothing/`.

A custom domain is optional and is not needed for this first launch.

## Important technical limits
GitHub Pages is static hosting. This version does not have a private database, admin dashboard, secure payment processing, server-side inventory control, or automatic order storage. WhatsApp is used for manual order enquiry and confirmation. Do not publish private customer records, credentials, API keys, or payment details in this repository.

The product catalogue is intentionally empty until the inventory spreadsheet and photos are verified.
