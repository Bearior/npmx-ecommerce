# NPMX Ecommerce

A complete, scalable, production-ready full-stack ecommerce application for online fashion shopping.

## Tech Stack

### Frontend
- **Next.js 14** (App Router) with TypeScript
- **Tailwind CSS 3** + **Material UI 6** for styling
- **Zustand 4** for state management
- **Recharts 2** for admin analytics charts

### Backend
- **Node.js** with **Express 4**
- **Supabase** (PostgreSQL + Auth + Storage)
- Modular handler-based API architecture

## Features

### Customer-Facing
- Product browsing with categories & subcategories
- Full-text search with suggestions
- Advanced filtering (category, price range, brand) & sorting
- Product detail with image gallery, variant selection
- Shopping cart with quantity management
- Multi-step checkout (shipping → payment → review)
- Order history & tracking
- User profile management

### Admin Panel
- Dashboard with revenue, orders, products, users KPIs
- Interactive charts (line, bar, pie) via Recharts
- Product CRUD management
- Category tree management
- Order management with status updates
- User management with role assignment

## Project Structure

```
npmx-ecommerce/
├── backend/
│   ├── api/
│   │   ├── auth/           # Authentication & profile
│   │   ├── products/       # Product listing & details
│   │   ├── categories/     # Category tree & navigation
│   │   ├── cart/            # Shopping cart operations
│   │   ├── orders/         # Order creation & management
│   │   ├── search/         # Full-text search & suggestions
│   │   ├── admin/          # Admin CRUD operations
│   │   └── analytics/      # Dashboard analytics & charts
│   ├── config/
│   │   ├── config.env       # Environment variables
│   │   └── supabase.js      # Supabase client setup
│   ├── middleware/
│   │   ├── auth.js          # JWT authentication middleware
│   │   └── validators.js    # Request validation
│   ├── migrations/
│   │   ├── 001_schema.sql   # Database schema (11 tables)
│   │   └── seeds/seed.js    # Mock data (fashion products)
│   ├── router.js            # Route mounting
│   ├── server.js            # Express server
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── (store)/     # Customer pages
│   │   │   │   ├── page.tsx           # Home
│   │   │   │   ├── shop/page.tsx      # Shop + filters
│   │   │   │   ├── product/[slug]/    # Product detail
│   │   │   │   ├── cart/page.tsx      # Shopping cart
│   │   │   │   ├── checkout/page.tsx  # Checkout flow
│   │   │   │   ├── login/page.tsx     # Sign in
│   │   │   │   ├── register/page.tsx  # Sign up
│   │   │   │   ├── account/page.tsx   # Profile
│   │   │   │   └── account/orders/    # Order history
│   │   │   ├── admin/       # Admin panel
│   │   │   │   ├── page.tsx           # Dashboard
│   │   │   │   ├── products/page.tsx  # Product management
│   │   │   │   ├── categories/page.tsx# Category management
│   │   │   │   ├── orders/page.tsx    # Order management
│   │   │   │   └── users/page.tsx     # User management
│   │   │   ├── layout.tsx   # Root layout
│   │   │   └── globals.css
│   │   ├── components/      # Reusable components
│   │   ├── libs/            # API client, store, utils
│   │   ├── providers/       # MUI theme provider
│   │   └── types/           # TypeScript interfaces
│   ├── package.json
│   ├── tailwind.config.ts
│   └── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project

### 1. Setup Supabase

1. Create a new Supabase project
2. Run the migration SQL in **SQL Editor**:
   - Copy contents of `backend/migrations/001_schema.sql`
   - Execute in your Supabase SQL Editor

### 2. Backend Setup

```bash
cd backend
cp config/config.env.example config/config.env
# Edit config.env with your Supabase credentials
npm install
```

Update `config/config.env`:
```
PORT=5000
NODE_ENV=development
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
JWT_SECRET=your-jwt-secret
CORS_ORIGIN=http://localhost:3000
```

### 3. Seed Database

```bash
cd backend
node migrations/seeds/seed.js
```

### 4. Start Backend

```bash
cd backend
npm run dev
```

Server runs at `http://localhost:5000`

### 5. Frontend Setup

```bash
cd frontend
cp .env.local.example .env.local
# Edit .env.local with your values
npm install
```

Update `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 6. Start Frontend

```bash
cd frontend
npm run dev
```

App runs at `http://localhost:3000`

## API Endpoints

### Auth
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get profile
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/change-password` - Change password

### Products
- `GET /api/products` - List products (with filters & pagination)
- `GET /api/products/featured` - Featured products
- `GET /api/products/:id` - Product by ID
- `GET /api/products/slug/:slug` - Product by slug
- `GET /api/products/:id/reviews` - Product reviews

### Categories
- `GET /api/categories` - All categories
- `GET /api/categories/tree` - Category tree
- `GET /api/categories/slug/:slug` - Category by slug
- `GET /api/categories/:id/products` - Category products

### Cart
- `GET /api/cart` - Get cart
- `POST /api/cart` - Add to cart
- `PUT /api/cart/:id` - Update quantity
- `DELETE /api/cart/:id` - Remove item
- `DELETE /api/cart` - Clear cart

### Orders
- `GET /api/orders` - List orders
- `GET /api/orders/:id` - Order details
- `POST /api/orders` - Create order
- `PUT /api/orders/:id/cancel` - Cancel order

### Search
- `GET /api/search?q=query` - Search products
- `GET /api/search/suggestions?q=query` - Search suggestions

### Admin
- `GET/POST /api/admin/products` - Manage products
- `PUT/DELETE /api/admin/products/:id` - Product CRUD
- `GET/POST /api/admin/categories` - Manage categories
- `PUT/DELETE /api/admin/categories/:id` - Category CRUD
- `GET /api/admin/orders` - List all orders
- `PUT /api/admin/orders/:id/status` - Update order status
- `GET /api/admin/users` - List users
- `PUT /api/admin/users/:id/role` - Update user role

### Analytics
- `GET /api/analytics/dashboard` - Dashboard stats
- `GET /api/analytics/revenue` - Revenue data
- `GET /api/analytics/top-products` - Top selling products
- `GET /api/analytics/orders-by-status` - Orders distribution

## Database

11 tables with Row Level Security (RLS):
- `profiles` - User profiles (auto-created)
- `categories` - Product categories (hierarchical)
- `products` - Product catalog
- `product_images` - Product image gallery
- `product_variants` - Size/color/style variants
- `cart_items` - Shopping cart
- `orders` - Order records
- `order_items` - Order line items
- `product_reviews` - Product reviews
- `wishlist_items` - Wishlist
- `addresses` - Saved addresses

## License

MIT
