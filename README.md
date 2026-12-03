# THREADS — Frontend

A premium men's fashion e-commerce storefront built with **React** and **Vite**. THREADS provides customers with a seamless shopping experience and administrators with tools to manage products, orders, customers, and inventory.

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
cd threads-frontend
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

The backend must be running and correctly configured for API-dependent functionality to work.

## Deployment

The frontend is planned for deployment using **Vercel**.

Production deployment requires:

- A deployed THREADS backend API
- Correct production API configuration
- Appropriate backend CORS configuration
- Production payment configuration where applicable

## Security

- Environment files containing secrets must not be committed.
- API credentials and private configuration must remain outside the source repository.
- Production API configuration must use the deployed backend.
- Authentication tokens are handled by the frontend application.

## Related Repository

**THREADS Backend:** Spring Boot REST API responsible for business logic, database operations, authentication, payments, and inventory management.

## Project Information

**Project:** THREADS — Men's Fashion E-commerce Platform  
**Frontend:** React + Vite  
**Backend:** Spring Boot  
**Contact:** official.threads.store@gmail.com
