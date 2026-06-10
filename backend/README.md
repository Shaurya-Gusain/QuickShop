# QuickShop Backend Documentation

Welcome to the backend documentation for the **QuickShop** e-commerce platform. This document describes the architecture, database models, business logic flows, API routes, and setup instructions in detail. It serves as a comprehensive onboarding guide for developers working on the backend.

---

## 🛠️ Technology Stack
* **Web Framework:** Django 6.0.5
* **API Framework:** Django REST Framework (DRF) 3.17.1
* **Database:** PostgreSQL (production-ready relational database)
* **Authentication:** JSON Web Tokens (stateless authentication via `django-rest-framework-simplejwt`)
* **Environment Variables:** `python-dotenv` for configuration isolation
* **CORS Handling:** `django-cors-headers` to enable frontend cross-origin requests

---

## 📂 Project Structure
```text
backend/
├── backend/                  # Django project configurations
│   ├── settings.py           # Core settings (apps, middleware, database, JWT config)
│   ├── urls.py               # Main URL router config
│   ├── wsgi.py / asgi.py     # Server gateways
│   └── __init__.py
├── store/                    # Main application app containing e-commerce logic
│   ├── migrations/           # Database migration files
│   ├── models.py             # Database schemas & relationships (Django ORM)
│   ├── serializers.py        # Object serialization & validators (DRF)
│   ├── views.py              # API view endpoints & controllers
│   ├── urls.py               # App routes under '/api/' prefix
│   └── apps.py
├── media/                    # Local storage for uploaded product images
├── .env                      # Local environment configuration file (ignored by git)
├── manage.py                 # Django command-line utility
└── requirements.txt          # Python package requirements
```

---

## 📊 Database Schema & Relationships

The database features 7 custom schemas in addition to the standard Django `User` authorization tables. Below is the Mermaid ER diagram representing the relationships:

```mermaid
erDiagram
    USER ||--|| USERPROFILE : "has profile"
    USER ||--o{ ORDER : "places"
    USER ||--o{ CART : "owns"
    CATEGORY ||--o{ PRODUCT : "contains"
    CART ||--o{ CARTITEM : "contains"
    PRODUCT ||--o{ CARTITEM : "added as"
    ORDER ||--o{ ORDERITEM : "contains"
    PRODUCT ||--o{ ORDERITEM : "purchased as"

    USER {
        int id PK
        string username
        string email
        string password
    }

    USERPROFILE {
        int id PK
        int user_id FK
        string phone
        string address
    }

    CATEGORY {
        int id PK
        string name "unique"
        string slug "unique"
    }

    PRODUCT {
        int id PK
        int category_id FK
        string name
        string description
        decimal price
        string image
        datetime created_at
    }

    CART {
        int id PK
        int user_id FK "nullable"
        datetime created_at
    }

    CARTITEM {
        int id PK
        int cart_id FK
        int product_id FK
        int quantity
        datetime added_at
    }

    ORDER {
        int id PK
        int user_id FK "nullable"
        datetime created_at
        decimal total_amount
    }

    ORDERITEM {
        int id PK
        int order_id FK
        int product_id FK
        int quantity
        decimal price "snapshot price"
    }
```

### Model Descriptions
1. **[Category](file:///c:/Users/shaur/Desktop/shopping/backend/store/models.py#L6-L11)**: Organizes products under distinct classifications. Slug is unique and used for URL routing.
2. **[Product](file:///c:/Users/shaur/Desktop/shopping/backend/store/models.py#L13-L22)**: Contains name, description, price, creation timestamp, and image fields (uploaded to the `media/products/` directory).
3. **[UserProfile](file:///c:/Users/shaur/Desktop/shopping/backend/store/models.py#L24-L30)**: Extends Django's `auth.User` model using a one-to-one mapping to add user contact details (phone, address).
4. **[Cart](file:///c:/Users/shaur/Desktop/shopping/backend/store/models.py#L49-L59)**: Tied to a `User` (authenticated) or set to `null` (guest cart). Exposes a `@property` method `subtotal` summing all nested `CartItem` prices.
5. **[CartItem](file:///c:/Users/shaur/Desktop/shopping/backend/store/models.py#L61-L72)**: Maps products to carts, tracking the chosen quantity. Exposes a `@property` method `subtotal` computed as `product.price * quantity`.
6. **[Order](file:///c:/Users/shaur/Desktop/shopping/backend/store/models.py#L32-L38)**: Stores high-level checkout meta-records (total amount, timestamps, buyer references).
7. **[OrderItem](file:///c:/Users/shaur/Desktop/shopping/backend/store/models.py#L40-L47)**: Captures a line-item snapshot of products at checkout (stores the actual purchase price, preventing future catalog updates from altering historical order data).

---

## 🔄 Core Business Logic Flows

### 1. Cart Management & Guest Cart Merging
The helper function `_get_or_create_cart(request)` handles user carts dynamically:
* **Guests**: If the user is unauthenticated, they receive a guest cart tied to `user=None`.
* **Authenticated Users**: On authentication, the API retrieves/creates a cart tied to the user.
* **Merging Logic**: If a guest cart existed and has items, those items are transferred into the user's cart:
  - If the product already exists in the user's cart, the quantities are summed.
  - If the product does not exist, a new `CartItem` is created.
  - The guest cart is subsequently cleared of all items.

### 2. Transactional Order Creation (Checkout)
Orders are placed in [views.py](file:///c:/Users/shaur/Desktop/shopping/backend/store/views.py#L200-L256) at the `create_order` API view:
1. Validates details: Requires `name`, `address`, and `phone` to process delivery.
2. Retreives the authenticated user's cart. If the cart is empty, throws a `400 Bad Request` validation error.
3. Computes the grand total using direct database decimals to prevent floating-point representation bugs.
4. Opens a **`with transaction.atomic()`** wrapper block. This ensures that if any database insert fails, the database automatically rolls back to its original state (e.g. preventing carts from being deleted without successful order generation).
5. Creates the `Order` record, creates corresponding `OrderItem` details from the active cart items, and deletes the items from the user's active cart.

---

## 🔑 Authentication Architecture
Stateless authentication uses JWTs managed by Django Simple JWT:
* Clients submit credentials to `/api/token/` to receive access and refresh tokens.
* **Access Tokens**: Used in requests via the `Authorization: Bearer <token>` header. Lifespan is configured to `60 minutes`.
* **Refresh Tokens**: Used to obtain new access tokens at `/api/token/refresh/` without prompting the user for credentials. Lifespan is `24 hours`.

---

## 📡 API Endpoint Reference

| Endpoint Route | HTTP Method | Authentication | Payload / Parameters | Description |
| :--- | :--- | :---: | :---: | :--- |
| **`/api/register/`** | `POST` | Anonymous | `{ username, email, password, password2 }` | Registers a new user. Performs password matching validations. |
| **`/api/token/`** | `POST` | Anonymous | `{ username, password }` | Generates a JWT access and refresh token pair on login. |
| **`/api/token/refresh/`** | `POST` | Anonymous | `{ refresh }` | Refreshes an expired JWT access token. |
| **`/api/products/`** | `GET` | Anonymous | None | Retrieves a list of all products in the catalog. |
| **`/api/products/<int:id>/`** | `GET` | Anonymous | URL `id` parameter | Retrieves details for a specific catalog product. Returns `440 Not Found` if invalid. |
| **`/api/categories/`** | `GET` | Anonymous | None | Retrieves a list of all catalog categories. |
| **`/api/cart/`** | `GET` | Mixed | None | Gets the guest or authenticated user's cart details. |
| **`/api/cart/add/`** | `POST` | Mixed | `{ product_id }` | Adds a product to the cart. Increments quantity if already present. |
| **`/api/cart/remove/`** | `POST` | Mixed | `{ item_id }` | Removes a specific item from the cart. |
| **`/api/cart/update/`** | `POST` | Mixed | `{ item_id, quantity }` | Updates item quantity. Deletes the item if quantity is `< 1`. |
| **`/api/checkout/`** | `POST` | Authenticated | `{ name, address, phone, payment_method }` | Places an order from cart items. Employs atomic transactions. |
| **`/api/orders/`** | `GET` | Authenticated | None | Retrieves list of orders placed by the current user (newest first). |

---

## 🚀 Environment Setup & Run Instructions

### 1. Requirements Setup
First, make sure python is installed and initialize a virtual environment:
```powershell
# Navigate to backend
cd backend

# Create virtual environment
python -m venv env

# Activate virtual environment
# Windows:
.\env\Scripts\activate
# Linux/macOS:
source env/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 2. Configure Environment Variables
Create a file named `.env` in the `backend/` root directory (where `manage.py` is located):
```ini
DB_NAME = ecommerce_db
DB_USER = postgres
DB_PASSWORD = your_postgres_password
DB_HOST = localhost
DB_PORT = 5432
```

### 3. Database Initial Setup
Make sure PostgreSQL is running on your machine, then create a database matching the `DB_NAME` value:
```sql
CREATE DATABASE ecommerce_db;
```

Apply migrations and generate schemas:
```powershell
python manage.py migrate
```

*(Optional)* Create an administrative superuser to access the Django admin portal (`/admin/`):
```powershell
python manage.py createsuperuser
```

### 4. Run Development Server
Start the Django development server:
```powershell
python manage.py runserver
```
The server will boot up and be accessible locally at `http://127.0.0.1:8000/`.
