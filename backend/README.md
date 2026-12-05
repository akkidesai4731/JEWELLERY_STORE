# D'Tarang Jewellery Backend

Express + Node.js + MongoDB API starter.

## 1. Requirements
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- VS Code

## 2. Install
Open a terminal inside the `backend` folder:

```bash
npm install
```

Copy `.env.example` to `.env`, then fill in:
- `MONGODB_URI`: your MongoDB connection string
- `JWT_SECRET`: a long random secret
- `CLIENT_URL`: your React frontend URL
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: initial admin account credentials

Do not commit `.env` to GitHub.

## 3. Start the API

```bash
npm run dev
```

API runs at `http://localhost:8000`.

Test in browser/Postman:
- `GET http://localhost:8000/api/health`
- `GET http://localhost:8000/api/categories`
- `GET http://localhost:8000/api/products`

## 4. Create the first admin account

After setting a strong `ADMIN_PASSWORD` (at least 12 characters) in `.env`:

```bash
npm run seed:admin
```

Then login using:

`POST http://localhost:8000/api/auth/login`

```json
{
  "email": "admin@dtarang.com",
  "password": "YOUR_ADMIN_PASSWORD"
}
```

Use the returned token in admin API requests:

`Authorization: Bearer YOUR_TOKEN`

Public registration always creates a `customer`; it cannot create admin accounts.

## 5. API endpoints

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | API health |
| GET | `/api/categories` | Public | Categories and their detail fields |
| GET | `/api/products` | Public | Product list, filters, sorting, pagination |
| GET | `/api/products/:slug` | Public | Product details |
| POST | `/api/auth/register` | Public | Customer registration |
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/products` | Admin | Create product |
| PATCH | `/api/products/:id` | Admin | Update product |
| DELETE | `/api/products/:id` | Admin | Soft-delete product |

## 6. Product example: necklace

```json
{
  "name": "Royal Heritage Necklace",
  "description": "Handcrafted traditional necklace.",
  "category": "Necklaces",
  "price": 185000,
  "compareAtPrice": 210000,
  "metal": "Gold",
  "purity": "22K",
  "grossWeight": 32.5,
  "netWeight": 30.8,
  "stock": 4,
  "images": [
    "https://your-image-host.com/necklace-front.jpg",
    "https://your-image-host.com/necklace-side.jpg"
  ],
  "thumbnail": "https://your-image-host.com/necklace-front.jpg",
  "highlights": ["Traditional handcrafted design", "22K gold"],
  "specifications": [
    { "label": "Occasion", "value": "Wedding" },
    { "label": "Finish", "value": "Antique" }
  ],
  "categoryDetails": {
    "necklaceType": "Bridal",
    "length": "18 inches",
    "stoneType": "Ruby",
    "closure": "Hook"
  },
  "isFeatured": true
}
```

For earrings, `categoryDetails` can instead contain `earringType`, `closure`, `stoneType`, and `pairWeight`. The same Product collection supports all categories.

## 7. Query examples

- `/api/products?category=Necklaces`
- `/api/products?category=Rings&minPrice=10000&maxPrice=80000`
- `/api/products?sort=price_low`
- `/api/products?featured=true`
- `/api/products?search=bridal&page=1&limit=12`

## 8. Important next work
This starter does not yet include image uploads, payment gateway, customer order APIs, stock reservation, email notifications or production-grade admin audit logging. Add these before going live. Jewellery price calculation and hallmark/certification information should be verified with the shop owner and displayed accurately.
