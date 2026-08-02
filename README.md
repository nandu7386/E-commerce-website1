# MERN E-Commerce Application

A full-stack, internship-level E-Commerce application built with the MERN stack (MongoDB, Express, React, Node.js) and styled beautifully with Tailwind CSS.

## 🚀 Project Overview

This project is a modern, responsive, and robust online shopping platform. It features comprehensive product searching, filtering, user reviews, order tracking, and a powerful admin dashboard.

## ✨ Features

- **Full Authentication**: JWT-based login, registration, and protected routes.
- **Product Management**: Browse, search by keyword, filter by category/price, and sort. Pagination included!
- **Reviews & Ratings**: Logged-in users can leave a 1-5 star review. Averages update automatically.
- **Shopping Cart & Checkout**: Add items, set quantities, and proceed to checkout.
- **Order Tracking**: Users can view their order history and current status.
- **Admin Dashboard**: Comprehensive stats (users, products, orders, revenue), recent activity tables, and ability to manage product catalogs and order statuses (`Pending`, `Processing`, `Shipped`, `Delivered`).
- **Modern UI/UX**: Built with Tailwind CSS featuring empty states, loading spinners, and toast notifications.

## 📁 Folder Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React context (Auth)
│   │   ├── pages/          # Application views (Dashboard, ProductList, etc.)
│   │   └── services/       # API wrapper (Axios)
│   ├── package.json
│   └── tailwind.config.js
├── server/                 # Node.js/Express backend
│   ├── config/             # DB and app config
│   ├── controllers/        # Business logic for routes
│   ├── middleware/         # Auth and Validation middlewares
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Express routes
│   ├── utils/              # Helper scripts (seed)
│   ├── server.js           # Entry point
│   └── package.json
└── README.md
```

## 🛠 Installation Steps

1. **Clone the repository**
2. **Install Server Dependencies**
   ```bash
   cd server
   npm install
   ```
3. **Install Client Dependencies**
   ```bash
   cd client
   npm install
   ```
4. **Environment Variables**
   Create a `.env` file in the `server` directory using `.env.example` as a template:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGO_URI=<Your MongoDB URI>
   JWT_SECRET=<Your JWT Secret>
   STRIPE_SECRET_KEY=<Your Stripe Secret Key>
   CLOUDINARY_CLOUD_NAME=<Cloudinary Info>
   CLOUDINARY_API_KEY=<Cloudinary Info>
   CLOUDINARY_API_SECRET=<Cloudinary Info>
   ```
5. **Seed the Database (Optional but recommended)**
   ```bash
   cd server
   npm run seed
   ```
6. **Run the App**
   - Start the backend: `cd server && npm run dev`
   - Start the frontend: `cd client && npm run dev`

## 📸 Screenshots

Add your own screenshots to the repository and update the links below:

- **Home Page**: `docs/screenshots/home.png`
- **Product Listing**: `docs/screenshots/products.png`
- **Admin Dashboard**: `docs/screenshots/admin.png`

## 🚀 Deployment Steps

1. Ensure all environment variables are securely set in your hosting provider (e.g. Render, Heroku).
2. For the frontend, build the production assets: `cd client && npm run build`.
3. Configure your server to serve the static frontend assets from the `client/dist` directory in production mode.
