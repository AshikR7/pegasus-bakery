# Pegasus Bakery 

A comprehensive web application for a local bakery to manage orders from walk-ins, phone calls, WhatsApp, and the website.

**Tech stack:** Django + Django REST Framework (backend), React + Bootstrap (frontend), SQLite (database)

**Project structure:**
```
pegasus/
├── backend/    # Django API
└── frontend/   # React app
```

---

## Problem Understanding

A growing neighborhood bakery receives orders through multiple channels: walk-ins, phone calls, and WhatsApp. As business volume increases, the owner faces critical operational challenges:

- **Missed orders** during peak hours due to manual tracking
- **Inefficient order tracking** — staff struggle to distinguish between pending, preparing, and completed orders
- **Customer inquiry overload** — frequent calls to check order status
- **Lack of business visibility** — no clear view of daily order volume, revenue, or popular products
- **Operational confusion** during busy periods leading to errors and delays

**Solution:** A centralized order management system that enables customers to place and track orders online, provides staff with a unified dashboard to manage all order sources, and gives the owner real-time business analytics for data-driven decisions.

---

## Assumptions Made

- Orders are **pickup-based** (no delivery logistics in MVP)
- **Single bakery location** with one or more staff accounts
- Customers **register with username/password** to place and track web orders
- **Walk-in, phone, and WhatsApp orders** are entered by staff via the "New Order" interface
- **Staff and owner accounts** are created by the owner via Django admin or seed command (no public staff registration)
- **SQLite** is used for easy local development; MySQL/PostgreSQL can be configured for production
- **Product prices are saved at order time** to ensure historical order accuracy even if prices change
- **JWT authentication** with 12-hour access tokens and 7-day refresh tokens
- **Role-based access control** enforces data isolation (customers see only their orders)

---

## Features Implemented

### Customer Features
- **User registration and login** with JWT-based authentication
- **Browse product menu** organized by categories
- **Shopping cart functionality** with add/remove items and quantity management
- **Place orders** with customer notes
- **View order history** with real-time status tracking (pending → preparing → ready → completed → cancelled)

### Staff Features
- **Unified order dashboard** viewing all orders from all sources (walk-in, phone, WhatsApp, web)
- **Filter orders by status** for efficient workflow management
- **Update order status** with single-click dropdown interface
- **Create manual orders** for walk-in, phone, and WhatsApp customers with full product selection
- **View order details** including customer information, items, and timestamps

### Owner Features
- **Complete staff access** plus dedicated analytics dashboard
- **Real-time business metrics:**
  - Today's order count and revenue
  - Pending order count
  - Active orders breakdown by status
  - Popular products (last 30 days)
  - Total available products

### Technical Features
- **Role-based access control** (customer / staff / owner) with permission enforcement at API level
- **RESTful API design** with proper HTTP methods and status codes
- **Database query optimization** using select_related and prefetch_related
- **CORS configuration** for secure cross-origin requests
- **Demo data seeding** via `python manage.py seed_demo` for quick testing
- **Responsive UI** with Bootstrap for mobile-friendly experience

---

## Database Design

```
User (accounts)
├── id, username, email, password (hashed with PBKDF2)
├── role: customer | staff | owner
├── phone
└── first_name, last_name

Category
└── name (unique)

Product
├── name, description, price
├── category (FK → Category, SET_NULL)
├── is_available (boolean)
└── created_at

Order
├── customer (FK → User, SET_NULL for walk-ins)
├── customer_name (snapshot)
├── customer_phone (snapshot)
├── status: pending | preparing | ready | completed | cancelled
├── source: walk_in | phone | whatsapp | web
├── notes (text)
├── total_amount (decimal)
└── created_at, updated_at

OrderItem
├── order (FK → Order, CASCADE)
├── product (FK → Product, PROTECT)
├── quantity (positive integer)
├── unit_price (decimal - snapshot at order time)
└── subtotal (calculated property)
```

**Key Design Decisions:**
- **Snapshot pattern:** Customer name/phone and product unit_price are saved at order time to preserve historical accuracy
- **PROTECT on product deletion:** Prevents deletion of products referenced in past orders
- **SET_NULL on customer:** Allows walk-in orders without user accounts
- **Ordering:** Orders sorted by created_at descending (newest first)

**Relationships:**
- One user can have many orders
- One order has many order items
- Each order item links to one product
- Products belong to categories

---

## Setup Instructions

### Prerequisites
- Python 3.10 or higher
- Node.js 18 or higher
- Git (for version control)

### Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # Mac/Linux
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

Backend API runs on: `http://127.0.0.1:8000`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend application runs on: `http://localhost:5173`

### Demo Accounts (after running seed_demo)

| Username  | Password     | Role     |
|-----------|--------------|----------|
| customer  | customer123  | Customer |
| staff     | staff123     | Staff    |
| owner     | owner123     | Owner    |

### Creating Staff Accounts in Production

1. Run `python manage.py createsuperuser` to create an admin account
2. Navigate to `http://127.0.0.1:8000/admin/`
3. Add a new user in the "Users" section
4. Set the **Role** field to `staff` or `owner`

### Production Deployment Considerations

- Set `DEBUG = False` in `config/settings.py`
- Configure `ALLOWED_HOSTS` with your domain
- Switch to MySQL or PostgreSQL for production database
- Set up HTTPS with SSL certificates
- Use environment variables for sensitive data (SECRET_KEY, database credentials)
- Configure CORS with your production frontend URL
- Set up Gunicorn or uWSGI as application server
- Configure Nginx as reverse proxy

---

## Future Improvements

### Short-term Enhancements (Next Sprint)

- **Email/SMS notifications** — Automatic alerts when order status changes to reduce customer inquiries
- **Product image support** — Upload and display product photos for better menu presentation
- **Inventory tracking** — Stock quantity management with automatic unavailability when out of stock
- **Order search functionality** — Search orders by customer name, phone number, or order ID
- **Pagination** — Implement pagination for order lists to handle large datasets efficiently
- **Staff management UI** — Owner interface to create/manage staff accounts without Django admin

### Medium-term Enhancements

- **Payment integration** — Stripe, Razorpay, or PayPal for online prepayment
- **Real-time updates** — WebSocket integration for live order status changes without page refresh
- **Order cancellation policy** — Time-based cancellation rules with refund logic
- **Customer loyalty program** — Points system for repeat customers with rewards
- **Advanced analytics** — Charts and graphs for revenue trends, peak hours, and seasonal patterns
- **Audit logging** — Track who changed order status and when for accountability

### Long-term Enhancements

- **Multi-branch support** — Manage multiple bakery locations with centralized inventory and reporting
- **Mobile applications** — React Native apps for customers and staff with offline support
- **WhatsApp Business API integration** — Direct order processing from WhatsApp messages
- **Delivery management** — Integration with delivery services and delivery tracking
- **AI-powered features** — See section below

### AI-Powered Future Improvements

- **Demand forecasting** — Machine learning models to predict daily order volume based on historical data, weather, holidays, and local events
- **Intelligent inventory recommendations** — AI suggesting optimal stock levels to minimize waste while preventing stockouts
- **Personalized product recommendations** — Recommendation engine suggesting products based on customer order history and preferences
- **Automated customer insights** — Natural language processing to analyze customer feedback and notes for sentiment and common requests
- **Smart order routing** — AI-assisted order prioritization during peak hours based on preparation time and customer patterns
- **Chatbot for customer inquiries** — AI chatbot integrated into the website to handle common questions about menu, hours, and order status
- **Anomaly detection** — ML models to detect unusual order patterns that may indicate fraud or system issues
- **Dynamic pricing optimization** — AI suggesting optimal pricing strategies based on demand elasticity and competitor analysis
- **Image recognition for quality control** — Computer vision to verify product quality in production photos
- **Voice-activated order entry** — Speech-to-text for staff to quickly enter orders during busy periods

### Infrastructure Scalability

- **Database migration** — Switch from SQLite to PostgreSQL or MySQL for production
- **Caching layer** — Redis integration for caching dashboard stats and product menu
- **Load balancing** — Nginx load balancer with multiple Gunicorn workers
- **CDN integration** — Content delivery network for static assets and product images
- **Background job processing** — Celery + Redis for asynchronous tasks (notifications, reports)
- **Database read replicas** — For high-read scenarios to distribute query load
- **Monitoring and logging** — Sentry for error tracking, Prometheus + Grafana for metrics

---

## API Overview

| Method | Endpoint | Description | Authentication |
|--------|----------|-------------|----------------|
| POST | `/api/auth/register/` | Customer registration | None |
| POST | `/api/auth/login/` | Login (returns JWT + user info) | None |
| GET | `/api/auth/me/` | Get current user info | JWT |
| GET | `/api/products/` | List all products | None |
| POST | `/api/products/` | Create product (staff/owner only) | JWT + Staff/Owner |
| GET | `/api/orders/` | Customer: own orders / Staff: all orders | JWT |
| POST | `/api/orders/` | Create new order | JWT |
| PATCH | `/api/orders/{id}/` | Update order status (staff/owner only) | JWT + Staff/Owner |
| GET | `/api/orders/dashboard/` | Owner analytics dashboard | JWT + Staff/Owner |

---

