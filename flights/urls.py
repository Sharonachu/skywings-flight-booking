from django.urls import path
from . import views

urlpatterns = [
    # Customer / Public routes
    path('', views.home_view, name='home'),
    path('search/', views.flight_search_results_view, name='search_results'),
    path('book/<int:flight_id>/', views.book_flight_view, name='book_flight'),
    path('booking/confirmation/<str:pnr>/', views.booking_confirmation_view, name='booking_confirmation'),
    path('manage-booking/', views.manage_booking_view, name='manage_booking'),
    path('my-bookings/', views.my_bookings_view, name='my_bookings'),
    path('boarding-pass/<str:pnr>/', views.boarding_pass_view, name='boarding_pass'),

    # Authentication routes
    path('login/', views.login_user_view, name='login'),
    path('signup/', views.signup_user_view, name='signup'),
    path('logout/', views.logout_user_view, name='logout'),
    path('profile/', views.profile_view, name='profile'),

    # Airline Admin / Staff Management routes (Role Protected)
    path('admin-portal/dashboard/', views.admin_dashboard_view, name='admin_dashboard'),
    path('admin-portal/profiles/', views.admin_profiles_view, name='admin_profiles'),
    path('admin-portal/flights/', views.admin_flight_list_view, name='admin_flight_list'),
    path('admin-portal/flights/new/', views.admin_flight_create_view, name='admin_flight_create'),
    path('admin-portal/flights/<int:flight_id>/edit/', views.admin_flight_edit_view, name='admin_flight_edit'),
    path('admin-portal/flights/<int:flight_id>/delete/', views.admin_flight_delete_view, name='admin_flight_delete'),

    # Working AJAX / Fetch API Endpoints
    path('api/airports/', views.api_airport_search, name='api_airport_search'),
    path('api/promo/validate/', views.api_promo_validate, name='api_promo_validate'),
    path('api/checkin/<str:pnr>/', views.api_checkin_ajax, name='api_checkin_ajax'),
]
