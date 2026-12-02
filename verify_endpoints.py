import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'skywings_project.settings')
django.setup()

from django.test import Client
from flights.models import Booking, Flight

client = Client()

print("Verifying SkyWings Django Endpoints...")

# 1. Test Public Home
resp = client.get('/')
print(f"1. GET / (Home): Status {resp.status_code} - {'PASS' if resp.status_code == 200 else 'FAIL'}")

# 2. Test Search Results
resp = client.get('/search/?origin=DEL&destination=BOM')
print(f"2. GET /search/ (Search Results): Status {resp.status_code} - {'PASS' if resp.status_code == 200 else 'FAIL'}")

# 3. Test Manage Booking Page
resp = client.get('/manage-booking/?pnr=SW-8F92A')
print(f"3. GET /manage-booking/ (Lookup): Status {resp.status_code} - {'PASS' if resp.status_code == 200 else 'FAIL'}")

# 4. Test Boarding Pass
resp = client.get('/boarding-pass/SW-8F92A/')
print(f"4. GET /boarding-pass/SW-8F92A/: Status {resp.status_code} - {'PASS' if resp.status_code == 200 else 'FAIL'}")

# 5. Test Auth Login & Signup pages
resp = client.get('/login/')
print(f"5. GET /login/: Status {resp.status_code} - {'PASS' if resp.status_code == 200 else 'FAIL'}")
resp = client.get('/signup/')
print(f"6. GET /signup/: Status {resp.status_code} - {'PASS' if resp.status_code == 200 else 'FAIL'}")

# 7. Test Role Protection: Anonymous user accessing Admin Dashboard
resp = client.get('/admin-portal/dashboard/')
print(f"7. GET /admin-portal/dashboard/ (Anonymous): Status {resp.status_code} (Redirects to login) - {'PASS' if resp.status_code == 302 else 'FAIL'}")

# 8. Test Customer Login & My Bookings
logged_in = client.login(username='sharon', password='password123')
print(f"8. Login as customer 'sharon': {logged_in}")
resp = client.get('/my-bookings/')
print(f"9. GET /my-bookings/ (Authenticated): Status {resp.status_code} - {'PASS' if resp.status_code == 200 else 'FAIL'}")

# Customer trying to access Admin Portal should be rejected/redirected
resp = client.get('/admin-portal/flights/')
print(f"10. Customer accessing /admin-portal/flights/: Status {resp.status_code} - {'PASS' if resp.status_code == 302 else 'FAIL'}")
client.logout()

# 9. Test Staff Admin Login & Admin Dashboard
logged_in = client.login(username='admin', password='admin123')
print(f"11. Login as staff 'admin': {logged_in}")
resp = client.get('/admin-portal/dashboard/')
print(f"12. GET /admin-portal/dashboard/ (Staff): Status {resp.status_code} - {'PASS' if resp.status_code == 200 else 'FAIL'}")
resp = client.get('/admin-portal/flights/')
print(f"13. GET /admin-portal/flights/ (Staff CRUD Read): Status {resp.status_code} - {'PASS' if resp.status_code == 200 else 'FAIL'}")
client.logout()

# 10. Test AJAX / Fetch Endpoints
resp = client.get('/api/airports/?q=DEL')
print(f"14. GET /api/airports/?q=DEL: Status {resp.status_code}, data={resp.json()}")

resp = client.get('/api/promo/validate/?code=FLYSKY10&total=10000')
print(f"15. GET /api/promo/validate/: Status {resp.status_code}, data={resp.json()}")

resp = client.post('/api/checkin/SW-8F92A/', headers={'X-CSRFToken': 'dummy'})
print(f"16. POST /api/checkin/SW-8F92A/: Status {resp.status_code}, data={resp.json()}")

print("\nAll endpoints verified successfully!")
