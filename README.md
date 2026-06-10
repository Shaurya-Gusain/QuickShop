# 🛍️ QuickShop

Welcome to **QuickShop**, a dual-themed, high-performance e-commerce platform built using a modern **React + Vite** frontend and a robust **Django + PostgreSQL** backend.

QuickShop features a state-of-the-art styling architecture that supports a global **Theme Switcher**—toggling between a bold, contemporary **Modern Brutalist** aesthetic and a nostalgic **Retro '97 Vintage** experience.

---

## 🎨 Themes & Visual Tour
QuickShop comes with a global theme switcher button (represented by the **Clock icon 🕒** in the right side of the navigation header). Clicking it instantly swaps the stylesheet classes across the entire application.

### 🖼️ Page Showcase (Brutalist vs. Retro)

| Page View | Brutalist (Modern) | Retro ('97 Vintage) |
| :--- | :---: | :---: |
| **Catalog / Products** | ![Brutalist Catalog](screenshots/brutalist_catalog.png) | ![Retro Catalog](screenshots/retro_catalog.png) |
| **Product Details** | ![Brutalist Details](screenshots/brutalist_product_details.png) | ![Retro Details](screenshots/retro_product_details.png) |
| **Order History** | ![Brutalist Orders](screenshots/brutalist_order_history.png) | ![Retro Orders](screenshots/retro_order_history.png) |
| **Login** | ![Brutalist Login](screenshots/brutalist_login.png) | ![Retro Login](screenshots/retro_login.png) |
| **Register** | ![Brutalist Register](screenshots/brutalist_register.png) | ![Retro Register](screenshots/retro_register.png) |

### ⭐ Reviews System
*   **Write a Review (Brutalist):**  
    ![Brutalist Write Review](screenshots/brutalist_write_review.png)
*   **Customer Reviews List (Retro):**  
    ![Retro Reviews List](screenshots/retro_reviews_list.png)

---

## 🚀 Key Features

1.  **User Authentication:** Secure signup and signin using stateless JSON Web Tokens (JWT) powered by SimpleJWT in Django.
2.  **Product Catalog & Filters:** Real-time search with input debouncing (300ms) to limit API requests, alongside category-based catalog filtering.
3.  **Active Cart System:** Full cart support for both guest shoppers and logged-in users, featuring automatic cart merging upon login.
4.  **Persistent Wishlist:** Add and toggle items in your wishlist, stored securely on the database.
5.  **Verified Reviews & Ratings:** Star-ratings selector with comments, aggregated average ratings, and review deletion.
6.  **Secure Checkout:** Atomic-wrapped transactions to prevent database inconsistency, complete with simulated Cash on Delivery and Card Payment selections.
7.  **Order Logs:** User order receipts mapping historical product details and prices at checkout.

---

## 📂 Tech Stack
*   **Frontend:** React 19, Vite, React Router DOM (v6), Tailwind CSS (integrated with custom CSS).
*   **Backend:** Python, Django 6.x, Django REST Framework, SimpleJWT.
*   **Database:** PostgreSQL (with Django ORM models).

---

## 🛠️ Installation & Setup

### 1. Backend Setup (Django)
Navigate to the `backend/` directory:
```bash
cd backend
```

Create and activate a virtual environment:
```bash
# Windows
python -m venv env
.\env\Scripts\activate

# macOS / Linux
python -m venv env
source env/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Create a `.env` file in the backend folder:
```ini
DB_NAME = ecommerce_db
DB_USER = postgres
DB_PASSWORD = your_postgres_password
DB_HOST = localhost
DB_PORT = 5432
```

Create a PostgreSQL database named `ecommerce_db`, apply migrations, and start the backend development server:
```bash
python manage.py migrate
python manage.py runserver
```
The backend server runs at `http://127.0.0.1:8000/`.

---

### 2. Frontend Setup (React)
Navigate to the `frontend/` directory:
```bash
cd frontend
```

Install packages:
```bash
npm install
```

Create a `.env` file in the frontend folder:
```ini
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the Vite development server:
```bash
npm run dev
```
The frontend application will be active at `http://localhost:5173/`.
