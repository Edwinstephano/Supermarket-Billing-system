# Backend — Django REST API

Django REST API for the Supermarket Billing application.

---

## Stack
- **Django 5.x**
- **Django REST Framework**
- **Simple JWT** for auth
- **django-cors-headers**
- **SQLite** (dev default)

## Structure
- Project: `supermarket_backend/`
- App: `billing/`
- Settings: `supermarket_backend/settings.py`
- URLs: `supermarket_backend/urls.py` → mounts `api/` to `billing/urls.py`

## Quick Start (Windows)
1) Create and activate venv
```bash
py -m venv venv
venv\Scripts\activate
```
2) Install dependencies
```bash
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers Pillow
```
3) Apply migrations
```bash
py manage.py migrate
```
4) Create superuser
```bash
py manage.py createsuperuser
```
5) Run server
```bash
py manage.py runserver
```
- API base: `http://localhost:8000/api/`
- Admin: `http://localhost:8000/admin/`

## Authentication
- Register: `POST /api/auth/register/`
- Login (JWT): `POST /api/auth/login/`
- Profile: `GET /api/auth/profile/`
- Use header: `Authorization: Bearer <access_token>`

## Main Endpoints
- Customers: `GET/POST /api/customers/`, `GET/PUT/PATCH/DELETE /api/customers/{id}/`
- Products: `GET/POST /api/products/`, `GET/PUT/PATCH/DELETE /api/products/{id}/`, `GET /api/products/categories/`
- Public Products: `GET /api/public/products/` (no auth)
- Bills: `GET/POST /api/bills/`, `GET/PUT/PATCH/DELETE /api/bills/{id}/`
- Dashboard (admin): `GET /api/dashboard/stats/`, `GET /api/dashboard/recent-activity/`
- Users (admin): `/api/users/`

## CORS
Allowed origins in dev: `http://localhost:3000`, `http://127.0.0.1:3000`, `http://localhost:5173`, `http://127.0.0.1:5173`.

## Media
- Upload path: `MEDIA_ROOT = backend/media/`
- Served in dev at `http://localhost:8000/media/`

## Notes
- Custom user model: `billing.User` (`AUTH_USER_MODEL`).
- Default DB: `backend/db.sqlite3`. Configure `DATABASES` for production.
- JWT lifetimes set in `SIMPLE_JWT` in `settings.py`.
