import json
import random
import string
from decimal import Decimal
from datetime import date, datetime, timedelta

from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from django.contrib.auth.decorators import login_required, user_passes_test
from django.http import JsonResponse, HttpResponseBadRequest, HttpResponseForbidden
from django.views.decorators.http import require_POST
from django.db.models import Count, Avg, Sum, Min, Max, Q
from django.utils import timezone

from .models import (
    Airline, Airport, Flight, Passenger, Booking, BookingPassenger, Payment, PromoCode, UserProfile
)
from .forms import (
    FlightSearchForm, PassengerModelForm, BookingModelForm,
    BookingPassengerModelForm, FlightCRUDForm, UserRegistrationForm,
    UserAccountUpdateForm, UserProfileForm
)
from .avatars import AVATAR_CATALOG, assign_preset_avatar


# Helper: Check if user is staff/airline admin
def is_admin(user):
    return user.is_authenticated and user.is_staff


# Helper: Generate random 6-character PNR (e.g. SW-7A9B2)
def generate_unique_pnr():
    chars = string.ascii_uppercase + string.digits
    while True:
        suffix = ''.join(random.choices(chars, k=5))
        pnr = f"SW-{suffix}"
        if not Booking.objects.filter(pnr=pnr).exists():
            return pnr


# ==============================================================================
# 1. PUBLIC / CUSTOMER VIEWS
# ==============================================================================

def home_view(request):
    """
    Landing page with flight search form, trending routes, and curated tourist destinations.
    """
    form = FlightSearchForm(initial={
        'travel_date': (date.today() + timedelta(days=2)).isoformat()
    })
    
    airports = Airport.objects.all()
    airlines = Airline.objects.all()
    promos = PromoCode.objects.filter(is_active=True)[:4]

    # Curated destination cards with sights & facts
    destinations = [
        {
            'city': 'Goa', 'country': 'India', 'code': 'GOI', 'price': 4850,
            'image': 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80',
            'tag': 'Beach & Sunshine', 'duration': '2h 15m',
            'sights': 'Baga Beach, Dudhsagar Waterfalls, Fort Aguada',
            'fact': 'Home to Dudhsagar Falls where scenic trains pass through misty tropical spray!'
        },
        {
            'city': 'Dubai', 'country': 'UAE', 'code': 'DXB', 'price': 18500,
            'image': 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=800&q=80',
            'tag': 'Modern Wonder', 'duration': '3h 45m',
            'sights': 'Burj Khalifa, Dubai Mall, Palm Jumeirah, Desert Safari',
            'fact': 'The Burj Khalifa is so tall you can watch the sunset from the ground, take the elevator, and watch it again!'
        },
        {
            'city': 'London', 'country': 'United Kingdom', 'code': 'LHR', 'price': 38900,
            'image': 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=800&q=80',
            'tag': 'Royalty & Heritage', 'duration': '9h 30m',
            'sights': 'Tower Bridge, British Museum, Buckingham Palace, Big Ben',
            'fact': 'Big Ben is the name of the massive 13.7-tonne bell, not the clock tower itself!'
        },
        {
            'city': 'Zurich & Swiss Alps', 'country': 'Switzerland', 'code': 'ZRH', 'price': 44000,
            'image': 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=800&q=80',
            'tag': 'Alpine Serenity', 'duration': '8h 45m',
            'sights': 'Jungfraujoch Top of Europe, Matterhorn, Lake Zurich',
            'fact': 'Jungfraujoch is Europe highest railway station sitting at an astonishing 3,454m altitude!'
        },
        {
            'city': 'Singapore', 'country': 'Singapore', 'code': 'SIN', 'price': 16200,
            'image': 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80',
            'tag': 'Garden City', 'duration': '4h 45m',
            'sights': 'Marina Bay Sands, Gardens by the Bay, Changi Jewel Vortex',
            'fact': 'Changi Airport features the world tallest indoor waterfall dropping 40m through a seven-story forest!'
        },
        {
            'city': 'Jaipur', 'country': 'India', 'code': 'JAI', 'price': 2850,
            'image': 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=800&q=80',
            'tag': 'Pink City', 'duration': '1h 05m',
            'sights': 'Hawa Mahal, Amber Fort, City Palace, Jal Mahal',
            'fact': 'Painted pink in 1876 to welcome the Prince of Wales, a tradition maintained by law to this day!'
        }
    ]

    context = {
        'form': form,
        'airports': airports,
        'airlines': airlines,
        'promos': promos,
        'destinations': destinations,
    }
    return render(request, 'flights/home.html', context)


def flight_search_results_view(request):
    """
    Search results view with live filtering by stops, airline, and sorting.
    """
    form = FlightSearchForm(request.GET or None)
    flights = Flight.objects.filter(is_active=True).select_related('airline', 'origin', 'destination')

    origin_code = request.GET.get('origin_code') or request.GET.get('origin')
    dest_code = request.GET.get('destination_code') or request.GET.get('destination')
    travel_date = request.GET.get('travel_date') or (date.today() + timedelta(days=2)).isoformat()
    sort_by = request.GET.get('sort', 'cheapest')
    selected_airline = request.GET.get('airline')

    if origin_code:
        flights = flights.filter(Q(origin__code__iexact=origin_code) | Q(origin__id__iexact=origin_code))
    if dest_code:
        flights = flights.filter(Q(destination__code__iexact=dest_code) | Q(destination__id__iexact=dest_code))
    if selected_airline:
        flights = flights.filter(airline__code__iexact=selected_airline)

    # Sort logic
    if sort_by == 'cheapest':
        flights = flights.order_by('base_price')
    elif sort_by == 'fastest':
        flights = flights.order_by('duration_minutes')
    elif sort_by == 'rating':
        flights = flights.order_by('-airline__rating')
    else:
        flights = flights.order_by('base_price')

    airlines = Airline.objects.all()

    context = {
        'flights': flights,
        'form': form,
        'origin_code': origin_code,
        'dest_code': dest_code,
        'travel_date': travel_date,
        'sort_by': sort_by,
        'airlines': airlines,
        'total_count': flights.count(),
    }
    return render(request, 'flights/search_results.html', context)


def book_flight_view(request, flight_id):
    """
    Step-by-step flight booking view using Django ModelForms.
    Demonstrates ModelForm data entry, validation, transaction handling, and payment.
    """
    flight = get_object_or_404(Flight, id=flight_id)
    travel_date_str = request.GET.get('travel_date') or (date.today() + timedelta(days=2)).isoformat()

    if request.method == 'POST':
        post_data = request.POST.copy()

        # Fallback defaults to ensure seamless booking completion
        if not post_data.get('booking-contact_email') and post_data.get('pax-email'):
            post_data['booking-contact_email'] = post_data.get('pax-email')
        if not post_data.get('booking-contact_phone') and post_data.get('pax-phone'):
            post_data['booking-contact_phone'] = post_data.get('pax-phone')
        if not post_data.get('booking-tier'):
            post_data['booking-tier'] = 'standard'
        if not post_data.get('bp-baggage_kg'):
            post_data['bp-baggage_kg'] = '15'
        if not post_data.get('bp-seat_type'):
            post_data['bp-seat_type'] = 'standard'
        if not post_data.get('bp-meal_preference'):
            post_data['bp-meal_preference'] = 'Standard'

        passenger_form = PassengerModelForm(post_data, request.FILES, prefix='pax')
        booking_form = BookingModelForm(post_data, prefix='booking')
        bp_form = BookingPassengerModelForm(post_data, prefix='bp')
        promo_code_input = post_data.get('promo_code', '').strip().upper()

        if passenger_form.is_valid() and booking_form.is_valid() and bp_form.is_valid():
            # 1. Save or retrieve passenger by unique passport
            passport = passenger_form.cleaned_data['passport_number']
            passenger, _ = Passenger.objects.update_or_create(
                passport_number=passport,
                defaults=passenger_form.cleaned_data
            )

            # 2. Compute verified pricing
            tier = booking_form.cleaned_data.get('tier') or 'standard'
            tier_markup = Decimal('0.00')
            if tier == 'standard':
                tier_markup = Decimal('450.00')
            elif tier == 'flex':
                tier_markup = Decimal('1250.00')

            base_fare = flight.base_price + tier_markup
            taxes = round(base_fare * Decimal('0.12'), 2) # 12% airport taxes
            seat_type = bp_form.cleaned_data.get('seat_type') or 'standard'
            seat_charge = Decimal('800.00') if seat_type == 'extra_legroom' else (
                Decimal('2500.00') if seat_type == 'business' else Decimal('0.00')
            )

            subtotal = base_fare + taxes + seat_charge
            discount = Decimal('0.00')

            # Validate Promo Code if applied
            if promo_code_input:
                try:
                    promo = PromoCode.objects.get(code=promo_code_input, is_active=True)
                    discount = Decimal(str(promo.calculate_discount(float(subtotal))))
                except PromoCode.DoesNotExist:
                    pass

            final_total = max(Decimal('0.00'), subtotal - discount)

            # 3. Create Booking instance
            pnr = generate_unique_pnr()
            booking = booking_form.save(commit=False)
            booking.pnr = pnr
            booking.flight = flight
            booking.travel_date = travel_date_str
            booking.total_amount = final_total
            booking.tier = tier
            booking.contact_email = booking_form.cleaned_data.get('contact_email') or passenger.email
            booking.contact_phone = booking_form.cleaned_data.get('contact_phone') or passenger.phone or '+91 98765 43210'
            if request.user.is_authenticated:
                booking.user = request.user
            booking.save()

            # 4. Create Junction Table Record (BookingPassenger)
            bp = bp_form.save(commit=False)
            bp.booking = booking
            bp.passenger = passenger
            bp.seat_type = seat_type
            bp.meal_preference = bp_form.cleaned_data.get('meal_preference') or 'Standard'
            bp.baggage_kg = bp_form.cleaned_data.get('baggage_kg') or 15
            bp.seat_number = f"{random.randint(4, 28)}{random.choice(['A', 'B', 'C', 'D', 'E', 'F'])}"
            bp.save()

            # 5. Create Payment Record (OneToOne)
            payment_method = request.POST.get('payment_method', 'Credit Card')
            card_last4 = request.POST.get('card_last_four', '4242')[:4] or '4242'
            Payment.objects.create(
                booking=booking,
                transaction_id=f"TXN-{random.randint(10000000, 99999999)}",
                payment_method=payment_method,
                amount=final_total,
                payment_status='SUCCESS',
                card_last4=card_last4
            )

            messages.success(request, f"🎉 Booking Confirmed! Your PNR is {booking.pnr}.")
            return redirect('booking_confirmation', pnr=booking.pnr)
    else:
        # Prepopulate with current user profile if logged in
        initial_pax = {}
        if request.user.is_authenticated:
            initial_pax = {
                'first_name': request.user.first_name,
                'last_name': request.user.last_name,
                'email': request.user.email,
            }
        passenger_form = PassengerModelForm(prefix='pax', initial=initial_pax)
        booking_form = BookingModelForm(prefix='booking', initial={'contact_email': request.user.email if request.user.is_authenticated else ''})
        bp_form = BookingPassengerModelForm(prefix='bp', initial={'baggage_kg': 15})

    context = {
        'flight': flight,
        'travel_date': travel_date_str,
        'passenger_form': passenger_form,
        'booking_form': booking_form,
        'bp_form': bp_form,
        'promos': PromoCode.objects.filter(is_active=True),
    }
    return render(request, 'flights/book_flight.html', context)


def booking_confirmation_view(request, pnr):
    """
    E-Ticket receipt & confirmation page.
    """
    booking = get_object_or_404(Booking.objects.select_related('flight', 'flight__airline', 'flight__origin', 'flight__destination', 'payment'), pnr=pnr)
    booking_passengers = BookingPassenger.objects.filter(booking=booking).select_related('passenger')

    context = {
        'booking': booking,
        'booking_passengers': booking_passengers,
        'payment': getattr(booking, 'payment', None),
    }
    return render(request, 'flights/booking_confirmation.html', context)


def manage_booking_view(request):
    """
    Look up booking by PNR and Last Name, check-in, or cancel reservation.
    """
    searched_booking = None
    booking_passengers = []
    error = None

    pnr_query = request.GET.get('pnr', '').strip().upper()
    lastname_query = request.GET.get('last_name', '').strip().lower()

    if pnr_query:
        try:
            booking = Booking.objects.select_related('flight', 'flight__airline', 'payment').get(pnr=pnr_query)
            # Verify surname matches at least one passenger or user (or allow search if last_name not passed)
            matched = True
            if lastname_query:
                matched = BookingPassenger.objects.filter(
                    booking=booking,
                    passenger__last_name__iexact=lastname_query
                ).exists() or (request.user.is_authenticated and booking.user == request.user)

            if matched:
                searched_booking = booking
                booking_passengers = BookingPassenger.objects.filter(booking=booking).select_related('passenger')
            else:
                error = "Passenger surname does not match reservation records."
        except Booking.DoesNotExist:
            error = f"No reservation found for reference PNR {pnr_query}."

    # Handle Cancellation POST
    if request.method == 'POST' and ('cancel_booking' in request.POST or request.POST.get('action') == 'cancel'):
        cancel_pnr = request.POST.get('cancel_pnr') or request.POST.get('pnr')
        booking_to_cancel = get_object_or_404(Booking, pnr=cancel_pnr)
        
        booking_to_cancel.status = 'CANCELLED'
        booking_to_cancel.save()
        
        # Update payment status
        if hasattr(booking_to_cancel, 'payment'):
            booking_to_cancel.payment.payment_status = 'REFUNDED'
            booking_to_cancel.payment.save()
            
        messages.success(request, f"Booking {cancel_pnr} has been successfully cancelled. Refund initiated.")
        return redirect(f"{request.path}?pnr={cancel_pnr}&last_name={lastname_query}")

    context = {
        'searched_booking': searched_booking,
        'booking': searched_booking,
        'booking_passengers': booking_passengers,
        'pnr_query': pnr_query,
        'lastname_query': lastname_query,
        'error': error,
    }
    return render(request, 'flights/manage_booking.html', context)


@login_required
def my_bookings_view(request):
    """
    Customer portal view: lists all bookings belonging to the currently logged in customer.
    """
    bookings = Booking.objects.filter(user=request.user).select_related('flight', 'flight__airline', 'payment').order_by('-booking_date')
    context = {
        'bookings': bookings,
    }
    return render(request, 'flights/my_bookings.html', context)


def boarding_pass_view(request, pnr):
    """
    Digital boarding pass view with simulated barcode.
    """
    booking = get_object_or_404(Booking.objects.select_related('flight', 'flight__airline', 'flight__origin', 'flight__destination'), pnr=pnr)
    booking_passengers = BookingPassenger.objects.filter(booking=booking).select_related('passenger')

    context = {
        'booking': booking,
        'booking_passengers': booking_passengers,
        'bp': booking_passengers.first(),
    }
    return render(request, 'flights/boarding_pass.html', context)


# ==============================================================================
# 2. AUTHENTICATION & ROLE-BASED ACCESS
# ==============================================================================

def login_user_view(request):
    """
    Custom login view with 1-click test credentials for customer and admin.
    """
    if request.user.is_authenticated:
        return redirect('home')

    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')
        user = authenticate(request, username=username, password=password)

        if user is not None:
            login(request, user)
            role_label = "Airline Administrator" if user.is_staff else "Traveler"
            messages.success(request, f"Welcome back, {user.first_name or user.username}! Signed in as {role_label}.")
            
            # Role-based redirect
            if user.is_staff:
                return redirect('admin_dashboard')
            return redirect('home')
        else:
            messages.error(request, "Invalid username or password. Please try again.")

    return render(request, 'flights/login.html')


def signup_user_view(request):
    """
    Customer registration view.
    """
    if request.user.is_authenticated:
        return redirect('home')

    if request.method == 'POST':
        form = UserRegistrationForm(request.POST)
        if form.is_valid():
            user = form.save(commit=False)
            user.set_password(form.cleaned_data['password'])
            user.is_staff = False # Customer role
            user.save()

            profile, _ = UserProfile.objects.get_or_create(user=user)
            assign_preset_avatar(profile)

            login(request, user)
            messages.success(request, "Welcome to SkyWings! Your account has been created with a starter avatar.")
            return redirect('home')
    else:
        form = UserRegistrationForm()

    return render(request, 'flights/signup.html', {'form': form})


def logout_user_view(request):
    """
    Safe logout with user feedback.
    """
    logout(request)
    messages.info(request, "You have been signed out successfully.")
    return redirect('home')


@login_required
def profile_view(request):
    """
    User profile page for uploading custom profile images, picking or randomizing
    non-person avatars, removing profile images, and updating account details.
    """
    profile, _ = UserProfile.objects.get_or_create(user=request.user)

    if request.method == 'POST':
        action = request.POST.get('action', 'save_profile')

        if action == 'randomize':
            chosen = assign_preset_avatar(profile, exclude_key=profile.avatar_theme or None)
            messages.success(request, f"Assigned random avatar: {chosen['label']} ({chosen['category']}).")
            return redirect('profile')

        if action == 'select_preset':
            preset_key = request.POST.get('preset_key', '').strip()
            valid_keys = {item['key'] for item in AVATAR_CATALOG}
            if preset_key in valid_keys:
                chosen = assign_preset_avatar(profile, avatar_key=preset_key)
                messages.success(request, f"Profile image updated to {chosen['label']}.")
            else:
                messages.error(request, "Selected preset avatar was not found.")
            return redirect('profile')

        if action == 'remove_image':
            if profile.profile_image:
                profile.profile_image.delete(save=False)
            profile.profile_image = None
            profile.avatar_theme = ''
            profile.save()
            messages.info(request, "Profile image removed.")
            return redirect('profile')

        old_image_name = profile.profile_image.name if profile.profile_image else None
        user_form = UserAccountUpdateForm(request.POST, instance=request.user)
        profile_form = UserProfileForm(request.POST, request.FILES, instance=profile)
        if user_form.is_valid() and profile_form.is_valid():
            user_form.save()
            updated_profile = profile_form.save(commit=False)
            if request.FILES.get('profile_image'):
                if old_image_name and old_image_name != updated_profile.profile_image.name:
                    profile.profile_image.storage.delete(old_image_name)
                updated_profile.avatar_theme = 'custom'
            updated_profile.save()
            messages.success(request, "Profile details and avatar updated successfully.")
            return redirect('profile')
    else:
        user_form = UserAccountUpdateForm(instance=request.user)
        profile_form = UserProfileForm(instance=profile)

    context = {
        'profile': profile,
        'user_form': user_form,
        'profile_form': profile_form,
        'avatar_catalog': AVATAR_CATALOG,
        'booking_count': Booking.objects.filter(user=request.user).count(),
    }
    return render(request, 'flights/profile.html', context)


# ==============================================================================
# 3. AIRLINE ADMIN / STAFF PORTAL (Role-based access restriction: is_staff=True)
# ==============================================================================

@user_passes_test(is_admin, login_url='login')
def admin_dashboard_view(request):
    """
    Airline Admin Portal dashboard demonstrating Django ORM aggregations:
    COUNT, AVG, SUM, MIN, MAX.
    """
    # ORM Aggregations (demonstrating DBMS concepts through Django ORM!)
    total_flights = Flight.objects.count()
    active_flights = Flight.objects.filter(is_active=True).count()
    total_bookings = Booking.objects.count()
    total_passengers = Passenger.objects.count()
    
    revenue_metrics = Payment.objects.filter(payment_status='SUCCESS').aggregate(
        total_revenue=Sum('amount'),
        avg_payment=Avg('amount'),
        min_payment=Min('amount'),
        max_payment=Max('amount')
    )

    flight_price_metrics = Flight.objects.aggregate(
        avg_price=Avg('base_price'),
        min_price=Min('base_price'),
        max_price=Max('base_price')
    )

    # Group by Airline with flight count (ORM GROUP BY)
    airline_stats = Airline.objects.annotate(flight_count=Count('flights')).order_by('-flight_count')

    # Recent bookings
    recent_bookings = Booking.objects.select_related('flight', 'flight__airline', 'user').order_by('-booking_date')[:10]

    context = {
        'total_flights': total_flights,
        'active_flights': active_flights,
        'total_bookings': total_bookings,
        'total_passengers': total_passengers,
        'revenue_metrics': revenue_metrics,
        'flight_price_metrics': flight_price_metrics,
        'total_revenue': revenue_metrics.get('total_revenue') or Decimal('0.00'),
        'avg_price': flight_price_metrics.get('avg_price') or Decimal('0.00'),
        'airline_stats': airline_stats,
        'recent_bookings': recent_bookings,
        'airlines': Airline.objects.all(),
    }
    return render(request, 'flights/admin_dashboard.html', context)


@user_passes_test(is_admin, login_url='login')
def admin_flight_list_view(request):
    """
    Admin: Read all flights with search & status filters (CRUD: Read).
    """
    flights = Flight.objects.select_related('airline', 'origin', 'destination').order_by('-id')
    return render(request, 'flights/admin_flight_list.html', {'flights': flights})


@user_passes_test(is_admin, login_url='login')
def admin_flight_create_view(request):
    """
    Admin: Create a new flight (CRUD: Create).
    """
    if request.method == 'POST':
        form = FlightCRUDForm(request.POST)
        if form.is_valid():
            flight = form.save()
            messages.success(request, f"Flight {flight.flight_number} created successfully!")
            return redirect('admin_flight_list')
    else:
        form = FlightCRUDForm()

    return render(request, 'flights/admin_flight_form.html', {'form': form, 'title': 'Create New Flight'})


@user_passes_test(is_admin, login_url='login')
def admin_flight_edit_view(request, flight_id):
    """
    Admin: Update an existing flight (CRUD: Update).
    """
    flight = get_object_or_404(Flight, id=flight_id)
    if request.method == 'POST':
        form = FlightCRUDForm(request.POST, instance=flight)
        if form.is_valid():
            form.save()
            messages.success(request, f"Flight {flight.flight_number} updated successfully!")
            return redirect('admin_flight_list')
    else:
        form = FlightCRUDForm(instance=flight)

    return render(request, 'flights/admin_flight_form.html', {'form': form, 'title': f'Edit Flight {flight.flight_number}', 'flight': flight})


@user_passes_test(is_admin, login_url='login')
def admin_flight_delete_view(request, flight_id):
    """
    Admin: Delete a flight (CRUD: Delete).
    """
    flight = get_object_or_404(Flight, id=flight_id)
    if request.method == 'POST':
        num = flight.flight_number
        flight.delete()
        messages.success(request, f"Flight {num} deleted successfully.")
        return redirect('admin_flight_list')

    return render(request, 'flights/admin_flight_confirm_delete.html', {'flight': flight})


@user_passes_test(is_admin, login_url='login')
def admin_profiles_view(request):
    """
    Admin: View and manage all users' profile images (upload, randomize, remove).
    """
    for u in User.objects.all():
        UserProfile.objects.get_or_create(user=u)

    if request.method == 'POST':
        action = request.POST.get('action', '')
        if action == 'randomize_all':
            profiles = UserProfile.objects.select_related('user').all()
            for prof in profiles:
                assign_preset_avatar(prof, exclude_key=prof.avatar_theme or None)
            messages.success(request, f"Assigned new random non-person avatars to all {profiles.count()} users.")
            return redirect('admin_profiles')

        target_user_id = request.POST.get('user_id')
        target_profile = get_object_or_404(UserProfile, user_id=target_user_id)

        if action == 'randomize_one':
            chosen = assign_preset_avatar(target_profile, exclude_key=target_profile.avatar_theme or None)
            messages.success(request, f"Updated {target_profile.user.username}'s avatar to {chosen['label']}.")
            return redirect('admin_profiles')

        if action == 'remove_one':
            if target_profile.profile_image:
                target_profile.profile_image.delete(save=False)
            target_profile.profile_image = None
            target_profile.avatar_theme = ''
            target_profile.save()
            messages.info(request, f"Removed profile image for {target_profile.user.username}.")
            return redirect('admin_profiles')

        if action == 'upload_one':
            old_name = target_profile.profile_image.name if target_profile.profile_image else None
            form = UserProfileForm(request.POST, request.FILES, instance=target_profile)
            if form.is_valid() and request.FILES.get('profile_image'):
                updated = form.save(commit=False)
                if old_name and old_name != updated.profile_image.name:
                    target_profile.profile_image.storage.delete(old_name)
                updated.avatar_theme = 'custom'
                updated.save()
                messages.success(request, f"Uploaded new profile image for {target_profile.user.username}.")
            else:
                err_msg = form.errors.as_text() if form.errors else "Please select a valid image file."
                messages.error(request, f"Upload failed for {target_profile.user.username}: {err_msg}")
            return redirect('admin_profiles')

    profiles = UserProfile.objects.select_related('user').order_by('user__id')
    return render(request, 'flights/admin_profiles.html', {
        'profiles': profiles,
        'avatar_catalog': AVATAR_CATALOG,
    })


# ==============================================================================
# 4. AJAX / FETCH API ENDPOINTS
# ==============================================================================

def api_airport_search(request):
    """
    Working AJAX/Fetch API endpoint: Live airport autocomplete.
    """
    query = request.GET.get('q', '').strip().lower()
    if not query:
        airports = Airport.objects.all()[:10]
    else:
        airports = Airport.objects.filter(
            Q(code__icontains=query) |
            Q(city__icontains=query) |
            Q(name__icontains=query) |
            Q(country__icontains=query)
        )[:10]

    data = [
        {
            'id': a.id,
            'code': a.code,
            'city': a.city,
            'name': a.name,
            'country': a.country
        } for a in airports
    ]
    return JsonResponse({'airports': data})


def api_promo_validate(request):
    """
    Working AJAX/Fetch API endpoint: Validates promo voucher code in real-time.
    Accepts both GET and POST requests.
    """
    try:
        if request.method == 'POST':
            try:
                payload = json.loads(request.body)
            except Exception:
                payload = request.POST
            code_str = payload.get('code', '').strip().upper()
            amount = float(payload.get('amount') or payload.get('total') or 0)
        else:
            code_str = request.GET.get('code', '').strip().upper()
            amount = float(request.GET.get('total') or request.GET.get('amount') or 0)

        promo = PromoCode.objects.get(code=code_str, is_active=True)
        if amount < float(promo.min_spend):
            return JsonResponse({
                'valid': False,
                'error': f"Coupon requires a minimum spend of ₹{promo.min_spend:,.2f}",
                'message': f"Coupon requires a minimum spend of ₹{promo.min_spend:,.2f}"
            })

        discount = promo.calculate_discount(Decimal(str(amount)))
        new_total = max(0.0, amount - float(discount))
        return JsonResponse({
            'valid': True,
            'code': promo.code,
            'discount_amount': float(discount),
            'discount_formatted': f"₹{float(discount):,.0f}",
            'discount': float(discount),
            'new_total': new_total,
            'final_amount': new_total,
            'description': promo.description
        })
    except PromoCode.DoesNotExist:
        return JsonResponse({'valid': False, 'error': 'Invalid or inactive promo code.'})
    except Exception as e:
        return JsonResponse({'valid': False, 'error': str(e)}, status=400)


@require_POST
def api_checkin_ajax(request, pnr):
    """
    Working AJAX/Fetch API endpoint: Instant Web Check-in without full page refresh.
    """
    try:
        booking = Booking.objects.get(pnr=pnr)
        if booking.status == 'CANCELLED':
            return JsonResponse({'success': False, 'message': 'Cannot check in for a cancelled booking.'}, status=400)
            
        booking.status = 'CHECKED_IN'
        booking.save()
        return JsonResponse({
            'success': True,
            'message': 'Web Check-In successful! Boarding pass issued.',
            'status': 'CHECKED_IN',
            'pnr': booking.pnr
        })
    except Booking.DoesNotExist:
        return JsonResponse({'success': False, 'message': 'Booking not found.'}, status=404)


