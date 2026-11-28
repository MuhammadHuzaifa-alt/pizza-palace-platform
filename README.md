# 🍕 Pizza Palace Platform

A modern full-stack restaurant ordering platform built for Pizza Palace.

The platform includes a customer-facing restaurant website, a complete admin dashboard, REST APIs, authentication, menu management, orders, payments, delivery management, inventory, reports, and contact-message management.

---

## ✨ Features

### Customer Website

- Modern mobile-first restaurant experience
- Cinematic restaurant experience with video/3D-style scenes
- Menu browsing
- Category filtering
- Product details
- Shopping cart
- Customer registration and login
- JWT authentication
- Customer profile
- Address management
- Checkout
- Cash on Delivery
- Order history
- Order tracking
- Contact form
- Responsive design

### Admin Dashboard

- Admin authentication
- Dashboard overview
- Menu management
- Category management
- Image uploads
- Order management
- Order status management
- Payment management
- Delivery/rider management
- Customer/user management
- Inventory management
- Stock adjustments
- Sales reports
- Contact message management
- Search and filtering
- Responsive admin interface

---

## 🏗️ Architecture

```text
                    ┌──────────────────────┐
                    │   Customer Website   │
                    │      React + Vite    │
                    └──────────┬───────────┘
                               │
                               │ REST API
                               ▼
                    ┌──────────────────────┐
                    │    Django Backend    │
                    │  Django REST API     │
                    │                      │
                    │  Client APIs         │
                    │  Admin APIs          │
                    │  JWT Authentication  │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │       Database       │
                    │   SQLite / Postgres  │
                    └──────────────────────┘
                               ▲
                               │
                               │ REST API
                    ┌──────────┴───────────┐
                    │    Admin Dashboard   │
                    │      React + Vite    │
                    └──────────────────────┘