# D'Tarang Jewellery – Customer Frontend

A React + Vite customer-facing jewellery storefront based on the supplied design reference.

## 1. Requirements
- Node.js 18 or newer
- VS Code
- Internet connection for Google Fonts and remote demo product photography

## 2. Install and run
Open this folder in VS Code, open its terminal, and run:

```bash
npm install
npm run dev
```

Open the local URL shown by Vite, usually `http://localhost:5173`.

## 3. Current pages
- `/` – Homepage
- `/collections` – Product collection with category, price and sorting controls
- `/collections/earrings` – Example filtered collection
- `/product/royal-heritage-necklace` – Product details

## 4. Where to edit
- `src/data/products.js` – Demo products, categories, images and prices
- `src/pages/Home.jsx` – Homepage sections
- `src/pages/Collection.jsx` – Collection page and filters
- `src/pages/ProductDetails.jsx` – Product detail layout
- `src/components/layout/Header.jsx` – Header and navigation
- `src/styles/global.css` – All visual styling and responsive rules
- `src/context/ShopContext.jsx` – Temporary in-memory cart and wishlist

## 5. Important notes
This is the frontend stage only. Product data is currently stored in a JavaScript array, not MongoDB. Cart and wishlist state reset when the browser refreshes. Checkout, login, payment and order submission are not connected yet.

The jewellery photos are remote demo images. Replace them with the shop's licensed product photographs before launch. Demo product names, weights and prices are placeholders and must be verified before being shown to customers.

## 6. Planned next stages
1. Build the Express + Node backend and MongoDB models.
2. Create product, category, customer, cart and order APIs.
3. Replace `products.js` with API calls.
4. Build a separate React admin application for products, inventory, orders, customers and reports.
5. Add authentication, role-based access and payment integration.
