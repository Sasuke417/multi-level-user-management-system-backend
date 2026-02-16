# Hierarchy Wallet Backend

A Node.js + Express backend for a hierarchical user balance management system.

Supports:

- JWT Authentication (HTTP-only cookies)
- CAPTCHA validation
- N-level user hierarchy
- Balance transfer system
- Admin/Owner controls
- Swagger API documentation
- Dockerized setup
- MongoDB transactions support

---

## 🚀 Tech Stack

- Node.js
- Express.js
- MongoDB (Replica Set required)
- Mongoose
- JWT (cookie-based authentication)
- Google reCAPTCHA v2
- Swagger (OpenAPI)
- Docker

---

## 🔐 Features

### Authentication

- Register & Login
- JWT stored in HTTP-only cookies
- CAPTCHA verification during login
- Logout clears session cookie
- Protected routes with middleware

### User Hierarchy

- N-level structure
- Users can create next-level users only
- Users can see only their downline
- Password change allowed for direct children only

### Balance Management

- Owner can self recharge
- Users can credit next-level users
- Admin can credit any user (deducts from parent)
- Full transaction history
- MongoDB transactions used for atomicity

### Admin Features

- View next-level users
- View complete hierarchy
- View balance summary

---

# ⚠ IMPORTANT: OWNER MUST BE CREATED FIRST

This system requires one initial **Owner** user to exist.

The Owner:

- Has role: `owner`
- Has no parent
- Can self-recharge balance
- Can create Admin users
- Acts as root of hierarchy
- Run npm run seed

# 📦 Setup Instructions

## 1️⃣ Clone & Install

```bash
git clone <repo-url>
cd backend
npm install

```
