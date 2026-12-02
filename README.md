# SkyWings Flight Reservation & Fleet Management System

A full-stack **Django 6.1 + SQLite + Tailwind CSS** flight booking, passenger management, and airline fleet administration platform developed by **Sharon Shajiee George** (Reg. No. `2648052`).

---

## Key Features

- **Flight Search & Filtering (`/`, `/search/`)**: Search active schedules by origin airport, destination airport, travel date, and airline; sort by cheapest fare, fastest duration, or airline rating.
- **Step-by-Step Booking & Fare Engine (`/book/<flight_id>/`)**: Dynamic pricing across fare tiers (`Saver`, `Standard Flex`, `Premium Flex`), 12% aviation taxes, seat upgrades (`Extra Legroom`, `Business Class`), promo voucher discounts, PNR generation (`SW-XXXXX`), and 1-to-1 `Payment` recording.
- **Travel Document Upload**: Optional Passport / Government ID upload (`.pdf`, `.jpg`, `.jpeg`, `.png`, `.webp`, max 5 MB) attached to `Passenger` records and viewable from e-ticket receipts and booking lookup.
- **Instant Confirmation & Printable Boarding Pass (`/booking/confirmation/<pnr>/`, `/boarding-pass/<pnr>/`)**: Print-formatted e-ticket receipts and electronic boarding passes with print-safe styling.
- **Manage Booking & AJAX Web Check-In (`/manage-booking/`)**: Look up reservations by PNR and passenger surname, execute asynchronous web check-in via Fetch API (`POST /api/checkin/<pnr>/`), or cancel bookings with automatic refund status updates.
- **User Profile Image Manager (`/profile/`, `/admin-portal/profiles/`)**: Upload custom avatars, pick or shuffle curated non-person illustrated PNG avatars, or remove profile images; includes circular avatar badges in the navbar and thumbnail previews in Django Admin.
- **Role-Protected Staff Admin Portal (`/admin-portal/dashboard/`, `/admin-portal/flights/`)**: Live Django ORM aggregations (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, `GROUP BY`) and full flight fleet CRUD (`Create`, `Read`, `Update`, `Delete`).

---

## Project Structure

```text
flight-booking-app/
├── skywings_project/
│   ├── settings.py          # Database, static, media, and auth settings
│   ├── urls.py              # Root URL routing & /django-admin/ + media serving
│   └── wsgi.py
├── flights/
│   ├── models.py            # 9 normalized tables + DB CheckConstraints & signals
│   ├── views.py             # Public, auth, profile, staff CRUD & JSON API views
│   ├── forms.py             # ModelForms & custom field/file validators
│   ├── urls.py              # Application & /api/* routes
│   ├── admin.py             # Custom UserAdmin inline & UserProfile previews
│   ├── avatars.py           # Non-person avatar catalog & PNG generator
│   ├── tests.py             # Automated Django unit & integration tests
│   └── migrations/          # Schema migrations (0001 to 0003)
├── templates/flights/       # DTL templates extending base.html (Tailwind CSS)
├── static/flights/avatars/  # Curated non-person PNG profile images
├── media/                   # Uploaded travel_documents/ & profile_images/
├── db.sqlite3               # Pre-seeded SQLite database
├── queries.sql              # SQL practical verification queries
├── requirements.txt         # Python dependencies
├── manage.py
└── run_django.bat
```

---

## Quick Start

1. **Install dependencies**:
   ```powershell
   py -m pip install -r requirements.txt
   ```
2. **Apply database migrations**:
   ```powershell
   py manage.py migrate
   ```
3. **Run the automated test suite**:
   ```powershell
   py manage.py test flights
   ```
4. **Start the development server**:
   ```powershell
   py manage.py runserver 8000
   ```
   Open **http://127.0.0.1:8000/** in your browser (or **http://127.0.0.1:8000/django-admin/** for Django Admin).

---

## Evaluation Accounts & Test Data

- **Customer Account**: `sharon` / `password123`
- **Staff Admin Account**: `admin` / `admin123`
- **Sample Promo Codes**: Check active vouchers displayed on the home page (e.g., `FLYSKY10`, `FLAT1000`).
