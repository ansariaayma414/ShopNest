# ShopNest — Full-Stack E-Commerce Platform

ShopNest is a decoupled full-stack MERN e-commerce application built with a React frontend and a RESTful Express.js backend. It features session-based authentication, Redis-cached product discovery, persistent cart and wishlist management, and transaction-safe order placement and cancellation backed by MongoDB.

## Key Features

### Frontend
- **Dark-Themed Storefront:** Responsive UI built with React, React Router, Tailwind CSS (`#101412`, `#191F1C`, `#3D9B79`), and Lucide React icons.
- **Server-Driven Product Discovery:** Live search, category filtering, min/max price filtering, sorting (`price_asc`, `price_desc`, `rating`, `name_asc`), and pagination driven by backend query parameters.
- **Persistent Shopping Flows:** Cart (`add`, `increase`, `decrease`, `remove`), wishlist (`add`, `remove`, move-to-cart), checkout form validation, order confirmation, and order history synced with MongoDB.
- **Resilient UX:** Loading, empty, inline error, and `401` login-redirect states across protected actions, plus request-level disabled states to prevent duplicate submissions.

### Backend
- **Session-Based Authentication:** Protected routes guarded by `validateUser` middleware using HTTP-only session cookies and `bcrypt` password hashing.
- **Redis Caching with Graceful Degradation:** Caches paginated `GET /products` responses (`EX: 180s`) and automatically invalidates cache keys when product stock changes during checkout or order cancellation.
- **Server-Side Price Verification:** Checkout ignores client-supplied totals and computes `subtotal`, `shippingCharges`, and `totalAmount` strictly from MongoDB product prices.
- **Atomic MongoDB Transactions:**
  - **Order Placement (`POST /order/place`):** Validates stock and product availability, snapshots order items, creates the order, atomically decrements stock, and clears the user's cart inside a single transaction.
  - **Order Cancellation (`PATCH /order/cancel/:orderId`):** Restricts cancellation to `Pending` or `Confirmed` orders, updates status to `Cancelled`, and restores product stock atomically.

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js, React Router, Context API, `useReducer`, Tailwind CSS, Lucide React |
| **Backend** | Node.js, Express.js (ES Modules) |
| **Database & Caching** | MongoDB, Mongoose, Redis |
| **Auth & Security** | Express Session (`credentials: "include"`), HTTP-only cookies, `bcrypt` |

## API Endpoints

### Products (`/products`)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/products` | List active products with `search`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, and `limit` query params (Redis-cached) |
| `GET` | `/products/:id` | Get a single active product by MongoDB ID |

### Cart (`/cart`) — Protected
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/cart/view` | Fetch the authenticated user's cart |
| `POST` | `/cart/add` | Add a product or increment quantity by 1 (checks stock) |
| `DELETE` | `/cart/decrease/:productId` | Decrement item quantity by 1 (removes item when quantity reaches 1) |
| `DELETE` | `/cart/delete/:productId` | Remove an item from the cart |

### Wishlist (`/wishlist`) — Protected
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/wishlist/get` | Fetch the user's wishlist populated with product details |
| `POST` | `/wishlist/add` | Add a product to the wishlist using `$addToSet` |
| `DELETE` | `/wishlist/delete/:productId` | Remove a product from the wishlist |

### Orders (`/order`) — Protected
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/order/place` | Place an order using a MongoDB transaction and server-side totals |
| `GET` | `/order/get` | Retrieve paginated order history sorted newest-first |
| `GET` | `/order/orderDetails/:orderId` | Retrieve full details for a single order belonging to the user |
| `PATCH` | `/order/cancel/:orderId` | Cancel a `Pending`/`Confirmed` order and restore stock transactionally |

## Project Structure

```text
shopnest/
├── backend/
│   ├── config/          # Redis & database configuration
│   ├── controllers/     # Route handlers (checkout, cart, wishlist, orders, products)
│   ├── middleware/      # Session auth middleware (validateUser)
│   ├── models/          # Mongoose schemas (Product, Cart, WishList, Orders)
│   ├── routes/          # Express routers (/products, /cart, /wishlist, /order)
│   ├── utils/           # Helpers (e.g., invalidateProductCache)
│   └── server.js        # App entry point
└── frontend/
    └── src/
        ├── Components/  # ProductApi, ProductsCard, etc.
        └── Pages/       # Cart, Checkout, OrderConfirmation, OrderHistory, WishList, SearchResults
