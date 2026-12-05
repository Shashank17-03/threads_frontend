# THREADS — Frontend

A premium men's fashion e-commerce storefront built with **React** and **Vite**. THREADS provides customers with a seamless shopping experience and administrators with tools to manage products, orders, customers, and inventory.

## Live Application

**Live Website:** [THREADS — Men's Fashion](https://threads-frontend-one.vercel.app/)

## Overview

The THREADS frontend is the customer-facing storefront and administrative dashboard for the THREADS e-commerce platform.

It communicates with the Spring Boot backend through REST APIs to support authentication, product browsing, cart management, checkout, order processing, and administration.

## Features

### Customer Storefront

- Premium, responsive shopping interface
- Product catalogue and product detail pages
- Product search and category browsing
- Shopping cart management
- Customer registration and login
- Secure checkout and order placement
- Online payment integration through Cashfree
- Cash on Delivery support
- Customer profile management
- Order history and order tracking
- Delivery confirmation
- Find Your Fit preferences

### Admin Dashboard

- Dashboard overview and statistics
- Product creation and management
- Product images and variant management
- Inventory and stock management
- Customer management
- Order management and status updates
- Order and inventory monitoring

## Project Screenshots

The following screenshots demonstrate the customer shopping experience and administrative features of THREADS.

### Customer Storefront

#### 01. Homepage

![THREADS Homepage](screenshots/homepage.png)

#### 02. Categories

![Categories](screenshots/categories.png)

#### 03. Collections

![Collections](screenshots/collections.png)

#### 04. Product Search

![Product Search](screenshots/productsearching.png)

#### 05. Find Your Fit

![Find Your Fit](screenshots/find_your_fit.png)

#### 06. Shopping Cart

![Shopping Cart](screenshots/cart.png)

#### 07. Checkout

![Checkout](screenshots/checkout.png)

### Order Placement and Payments

#### 08. Cash on Delivery Order Confirmation

![COD Order Confirmation](screenshots/orderconfirmationCOD.png)

#### 09. Cashfree Payment

![Cashfree Payment](screenshots/cashfree_payment.png)

#### 10. Cashfree Card Payment

![Cashfree Card Payment](screenshots/cashfree_cardpayment.png)

#### 11. Cashfree Payment Success

![Cashfree Payment Success](screenshots/cashfree_payment_success.png)

#### 12. Online Order Confirmation

![Online Order Confirmation](screenshots/orderconfirmationcashfree.png)

### Customer Account

#### 13. Customer Login

![Customer Login](screenshots/customer_login.png)

#### 14. Customer Registration

![Customer Registration](screenshots/customer_createaccount.png)

#### 15. Customer Profile

![Customer Profile](screenshots/customer_profile.png)

#### 16. Customer Order Confirmation

![Customer Order Confirmation](screenshots/customer_order_confirming.png)

#### 17. Order Delivered

![Order Delivered](screenshots/order_delivered.png)

### Admin Dashboard

#### 18. Admin Login

![Admin Login](screenshots/admin_login.png)

#### 19. Admin Dashboard

![Admin Dashboard](screenshots/admin_dashboard.png)

#### 20. Product Management

![Admin Product Management](screenshots/admin_products.png)

#### 21. Order Management

![Admin Order Management](screenshots/admin_orders.png)

#### 22. Order Processing

![Admin Order Processing](screenshots/admin_orderconfirming.png)

#### 23. Customer Management

![Admin Customer Management](screenshots/admin_customers.png)

### Email Notifications

THREADS also provides transactional email notifications to keep customers informed throughout their shopping journey.

#### 24. Welcome Email

![Welcome Email](screenshots/email_welcome.png)

#### 25. Order Confirmation Email

![Order Confirmation Email](screenshots/email_order_confirmation.png)

#### 26. Order Delivered Email

![Order Delivered Email](screenshots/email_order_delivered.png)

## Technology Stack

| Technology   | Purpose                           |
| ------------ | --------------------------------- |
| React        | User interface                    |
| Vite         | Development server and build tool |
| JavaScript   | Application logic                 |
| HTML5        | Page structure                    |
| CSS3         | Styling and responsive layouts    |
| Axios        | REST API communication            |
| React Router | Application navigation            |
| ESLint       | Code quality and linting          |

## Project Structure

```text
threads-frontend/
├── public/
├── screenshots/
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── services/
│   ├── styles/
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

_The structure above provides an overview; individual folders may contain additional files and subfolders._

## Getting Started

### Prerequisites

- Node.js
- npm
- Git
- THREADS backend running locally or an accessible backend API

### Installation

1. Clone the repository:

```bash
git clone https://github.com/Shashank17-03/threads_frontend.git
```

2. Navigate into the project:

```bash
cd threads_frontend
```

3. Install dependencies:

```bash
npm install
```

4. Start the development server:

```bash
npm run dev
```

5. Open the local URL displayed in your terminal.

### Production Build

To create an optimized production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## Backend Integration

The frontend communicates with the THREADS backend, developed using Spring Boot.

The backend provides APIs for:

- Customer authentication
- Product catalogue
- Shopping cart
- Checkout and payments
- Customer profiles
- Orders
- Inventory
- Admin operations

**Backend Repository:** [THREADS Backend](https://github.com/Shashank17-03/threads_backend)

## Deployment

The frontend is deployed using **Vercel**.

Production deployment uses:

- Vercel for frontend hosting
- Render for Spring Boot backend hosting
- TiDB Cloud for the production MySQL-compatible database

The production frontend communicates with the deployed backend API.

## Security

- Environment files containing secrets must not be committed.
- API credentials and private configuration must remain outside the source repository.
- Production API configuration uses the deployed backend.
- Authentication tokens are handled by the frontend application.
- Payment processing is integrated through Cashfree.

## Project Information

**Project:** THREADS — Men's Fashion E-commerce Platform  
**Frontend:** React + Vite  
**Backend:** Spring Boot  
**Database:** TiDB Cloud  
**Frontend Hosting:** Vercel  
**Backend Hosting:** Render  
**Payment Gateway:** Cashfree  
**Contact:** official.threads.store@gmail.com
