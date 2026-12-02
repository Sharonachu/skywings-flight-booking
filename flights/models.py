from django.db import models
from django.db.models import Q, F
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.contrib.auth.models import User
from django.utils import timezone
from django.core.validators import MinValueValidator, MaxValueValidator


# ==============================================================================
# TABLE 1: Airline
# ==============================================================================
class Airline(models.Model):
    ALLIANCE_CHOICES = [
        ('Star Alliance', 'Star Alliance'),
        ('Oneworld', 'Oneworld'),
        ('SkyTeam', 'SkyTeam'),
        ('Independent', 'Independent'),
    ]

    code = models.CharField(max_length=3, unique=True, help_text="IATA 2-3 letter code, e.g. EK, AI, BA")
    name = models.CharField(max_length=100)
    country = models.CharField(max_length=100, default='International')
    alliance = models.CharField(max_length=50, choices=ALLIANCE_CHOICES, default='Independent')
    rating = models.DecimalField(max_digits=2, decimal_places=1, default=4.5)
    logo_color = models.CharField(max_length=20, default='#1e40af')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'flights_airline'
        ordering = ['name']
        constraints = [
            models.CheckConstraint(
                condition=Q(rating__gte=1.0) & Q(rating__lte=5.0),
                name='check_valid_airline_rating'
            )
        ]

    def __str__(self):
        return f"{self.name} ({self.code})"


# ==============================================================================
# TABLE 2: Airport
# ==============================================================================
class Airport(models.Model):
    code = models.CharField(max_length=3, unique=True, help_text="IATA 3-letter code, e.g. DEL, BOM, DXB")
    name = models.CharField(max_length=150)
    city = models.CharField(max_length=100)
    country = models.CharField(max_length=100)
    timezone = models.CharField(max_length=50, default='Asia/Kolkata')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'flights_airport'
        ordering = ['city', 'name']

    def __str__(self):
        return f"{self.city} ({self.code}) - {self.name}"


# ==============================================================================
# TABLE 3: Flight (One-to-Many with Airline & Airport)
# ==============================================================================
class Flight(models.Model):
    flight_number = models.CharField(max_length=10, unique=True, help_text="e.g. EK-501, AI-102")
    airline = models.ForeignKey(Airline, on_delete=models.CASCADE, related_name='flights')
    origin = models.ForeignKey(Airport, on_delete=models.CASCADE, related_name='departing_flights')
    destination = models.ForeignKey(Airport, on_delete=models.CASCADE, related_name='arriving_flights')
    departure_time = models.TimeField()
    arrival_time = models.TimeField()
    duration_minutes = models.PositiveIntegerField(help_text="Flight duration in minutes")
    base_price = models.DecimalField(max_digits=10, decimal_places=2, help_text="Base economy fare in INR")
    aircraft_model = models.CharField(max_length=100, default='Boeing 787-9 Dreamliner')
    total_seats = models.PositiveIntegerField(default=180)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'flights_flight'
        ordering = ['base_price', 'departure_time']
        constraints = [
            models.CheckConstraint(
                condition=Q(base_price__gt=0),
                name='check_positive_flight_price'
            ),
            models.CheckConstraint(
                condition=Q(duration_minutes__gt=0),
                name='check_positive_flight_duration'
            ),
            models.CheckConstraint(
                condition=~Q(origin=F('destination')),
                name='check_different_origin_destination'
            )
        ]

    @property
    def aircraft_type(self):
        return self.aircraft_model

    def formatted_duration(self):
        hrs = self.duration_minutes // 60
        mins = self.duration_minutes % 60
        return f"{hrs}h {mins}m"

    def __str__(self):
        return f"{self.flight_number}: {self.origin.code} -> {self.destination.code} (₹{self.base_price})"


# ==============================================================================
# TABLE 4: Passenger
# ==============================================================================
class Passenger(models.Model):
    GENDER_CHOICES = [
        ('Male', 'Male'),
        ('Female', 'Female'),
        ('Other', 'Other'),
    ]

    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    date_of_birth = models.DateField(null=True, blank=True)
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, default='Male')
    passport_number = models.CharField(max_length=30, unique=True)
    nationality = models.CharField(max_length=100, default='India')
    email = models.EmailField()
    phone = models.CharField(max_length=20, blank=True)
    travel_document = models.FileField(
        upload_to='travel_documents/',
        null=True,
        blank=True,
        help_text="Uploaded passport copy or government photo ID (PDF/JPG/PNG, max 5 MB)"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'flights_passenger'
        ordering = ['last_name', 'first_name']

    def full_name(self):
        return f"{self.first_name} {self.last_name}"

    def masked_passport(self):
        if len(self.passport_number) > 4:
            return '•' * (len(self.passport_number) - 4) + self.passport_number[-4:]
        return self.passport_number

    def __str__(self):
        return f"{self.full_name()} ({self.passport_number})"


# ==============================================================================
# TABLE 5: Booking (Many-to-Many with Passenger via BookingPassenger junction)
# ==============================================================================
class Booking(models.Model):
    TIER_CHOICES = [
        ('saver', 'Saver (Basic)'),
        ('standard', 'Standard Flex'),
        ('flex', 'Premium Flex'),
    ]
    STATUS_CHOICES = [
        ('CONFIRMED', 'Confirmed'),
        ('CHECKED_IN', 'Checked In'),
        ('CANCELLED', 'Cancelled'),
    ]

    pnr = models.CharField(max_length=10, unique=True, help_text="6-character Passenger Name Record, e.g. SW-A87F2")
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='bookings')
    flight = models.ForeignKey(Flight, on_delete=models.CASCADE, related_name='bookings')
    booking_date = models.DateTimeField(default=timezone.now)
    travel_date = models.DateField()
    tier = models.CharField(max_length=20, choices=TIER_CHOICES, default='standard')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='CONFIRMED')
    contact_email = models.EmailField()
    contact_phone = models.CharField(max_length=20)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    
    # Many-to-Many Relationship with explicit junction table
    passengers = models.ManyToManyField(
        Passenger,
        through='BookingPassenger',
        related_name='bookings',
        blank=True
    )

    class Meta:
        db_table = 'flights_booking'
        ordering = ['-booking_date']
        constraints = [
            models.CheckConstraint(
                condition=Q(total_amount__gte=0),
                name='check_non_negative_booking_total'
            )
        ]

    @property
    def total_price(self):
        return self.total_amount

    @property
    def booking_status(self):
        return self.status

    @property
    def fare_tier(self):
        return self.get_tier_display()

    @property
    def contact_name(self):
        bp = self.booking_passengers.first()
        if bp and bp.passenger:
            return bp.passenger.full_name()
        if self.user:
            name = f"{self.user.first_name} {self.user.last_name}".strip()
            return name if name else self.user.username
        return self.contact_email

    def __str__(self):
        return f"PNR: {self.pnr} | {self.flight.flight_number} | {self.status}"


# ==============================================================================
# TABLE 6: BookingPassenger (Explicit Junction Table for Many-to-Many)
# ==============================================================================
class BookingPassenger(models.Model):
    SEAT_TYPES = [
        ('standard', 'Standard Economy'),
        ('extra_legroom', 'Extra Legroom (+₹800)'),
        ('business', 'Business Class (+₹2,500)'),
    ]
    MEAL_CHOICES = [
        ('Standard', 'Standard Meal'),
        ('Vegetarian', 'Vegetarian Hindu Meal'),
        ('Vegan', 'Strict Vegan'),
        ('Jain', 'Jain Vegetarian'),
        ('Non-Vegetarian', 'Non-Vegetarian Feast'),
    ]

    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='booking_passengers')
    passenger = models.ForeignKey(Passenger, on_delete=models.CASCADE, related_name='passenger_bookings')
    seat_number = models.CharField(max_length=10, default='Auto-Assigned')
    seat_type = models.CharField(max_length=20, choices=SEAT_TYPES, default='standard')
    baggage_kg = models.PositiveIntegerField(default=15)
    meal_preference = models.CharField(max_length=50, choices=MEAL_CHOICES, default='Standard')
    assigned_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'flights_booking_passenger'
        unique_together = [('booking', 'passenger')]

    @property
    def baggage_allowance_kg(self):
        return self.baggage_kg

    @property
    def is_checked_in(self):
        return self.booking.status == 'CHECKED_IN'

    def __str__(self):
        return f"{self.passenger.full_name()} on {self.booking.pnr} (Seat: {self.seat_number})"


# ==============================================================================
# TABLE 7: Payment (One-to-One with Booking)
# ==============================================================================
class Payment(models.Model):
    PAYMENT_METHODS = [
        ('Credit Card', 'Credit Card'),
        ('Debit Card', 'Debit Card'),
        ('NetBanking', 'NetBanking'),
        ('UPI', 'Unified Payments Interface (UPI)'),
        ('Wallet', 'Digital Wallet / PayPal'),
    ]
    PAYMENT_STATUS = [
        ('SUCCESS', 'Successful'),
        ('FAILED', 'Failed'),
        ('REFUNDED', 'Refunded'),
    ]

    booking = models.OneToOneField(Booking, on_delete=models.CASCADE, related_name='payment')
    transaction_id = models.CharField(max_length=50, unique=True, help_text="e.g. TXN-739182")
    payment_method = models.CharField(max_length=30, choices=PAYMENT_METHODS, default='Credit Card')
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS, default='SUCCESS')
    card_last4 = models.CharField(max_length=4, default='4242')
    paid_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = 'flights_payment'
        ordering = ['-paid_at']
        constraints = [
            models.CheckConstraint(
                condition=Q(amount__gt=0),
                name='check_positive_payment_amount'
            )
        ]

    def __str__(self):
        return f"{self.transaction_id} | ₹{self.amount} ({self.payment_status})"


# ==============================================================================
# TABLE 8: PromoCode (Promotional Discount System)
# ==============================================================================
class PromoCode(models.Model):
    DISCOUNT_TYPES = [
        ('percentage', 'Percentage Discount'),
        ('flat', 'Flat Amount Discount'),
    ]

    code = models.CharField(max_length=20, unique=True)
    discount_type = models.CharField(max_length=20, choices=DISCOUNT_TYPES, default='flat')
    discount_value = models.DecimalField(max_digits=8, decimal_places=2)
    min_spend = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    max_discount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    is_active = models.BooleanField(default=True)
    description = models.CharField(max_length=255)

    class Meta:
        db_table = 'flights_promocode'
        ordering = ['code']

    def calculate_discount(self, subtotal):
        if subtotal < self.min_spend or not self.is_active:
            return 0
        if self.discount_type == 'percentage':
            disc = (subtotal * self.discount_value) / 100
            if self.max_discount:
                disc = min(disc, self.max_discount)
            return round(disc, 2)
        return min(self.discount_value, subtotal)

    def __str__(self):
        return f"{self.code} ({self.description})"


# ==============================================================================
# TABLE 9: UserProfile (One-to-One extension of User for Profile Images)
# ==============================================================================
class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    profile_image = models.FileField(
        upload_to='profile_images/',
        null=True,
        blank=True,
        help_text="Profile image file (PNG, JPG, WEBP, GIF, SVG, max 5 MB)"
    )
    avatar_theme = models.CharField(
        max_length=50,
        blank=True,
        default='',
        help_text="Preset theme identifier when using a non-person generated avatar"
    )
    bio = models.CharField(max_length=255, blank=True, default='')
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'flights_user_profile'
        ordering = ['user__username']

    @property
    def image_url(self):
        if self.profile_image:
            return self.profile_image.url
        return None

    def __str__(self):
        return f"{self.user.username} Profile"


@receiver(post_save, sender=User)
def ensure_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.get_or_create(user=instance)
