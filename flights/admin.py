from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.contrib.auth.models import User
from django.utils.html import format_html
from .avatars import assign_preset_avatar
from .models import (
    Airline,
    Airport,
    Flight,
    Passenger,
    Booking,
    BookingPassenger,
    Payment,
    PromoCode,
    UserProfile,
)


@admin.register(Airline)
class AirlineAdmin(admin.ModelAdmin):
    list_display = ('code', 'name', 'country', 'alliance', 'rating')
    search_fields = ('code', 'name', 'country')
    list_filter = ('alliance', 'rating')


@admin.register(Airport)
class AirportAdmin(admin.ModelAdmin):
    list_display = ('code', 'city', 'country', 'name', 'timezone')
    search_fields = ('code', 'city', 'country', 'name')
    list_filter = ('country',)


class BookingPassengerInline(admin.TabularInline):
    model = BookingPassenger
    extra = 1


@admin.register(Flight)
class FlightAdmin(admin.ModelAdmin):
    list_display = ('flight_number', 'airline', 'origin', 'destination', 'departure_time', 'arrival_time', 'base_price', 'is_active')
    search_fields = ('flight_number', 'airline__name', 'origin__city', 'destination__city')
    list_filter = ('airline', 'is_active', 'aircraft_model')


@admin.register(Passenger)
class PassengerAdmin(admin.ModelAdmin):
    list_display = ('first_name', 'last_name', 'gender', 'passport_number', 'nationality', 'email', 'phone')
    search_fields = ('first_name', 'last_name', 'passport_number', 'email')
    list_filter = ('gender', 'nationality')


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('pnr', 'user', 'flight', 'travel_date', 'tier', 'status', 'total_amount', 'booking_date')
    search_fields = ('pnr', 'contact_email', 'contact_phone', 'user__username')
    list_filter = ('status', 'tier', 'travel_date')
    inlines = [BookingPassengerInline]


@admin.register(BookingPassenger)
class BookingPassengerAdmin(admin.ModelAdmin):
    list_display = ('booking', 'passenger', 'seat_number', 'seat_type', 'baggage_kg', 'meal_preference')
    search_fields = ('booking__pnr', 'passenger__first_name', 'passenger__last_name', 'seat_number')
    list_filter = ('seat_type', 'meal_preference')


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('transaction_id', 'booking', 'payment_method', 'amount', 'payment_status', 'paid_at')
    search_fields = ('transaction_id', 'booking__pnr')
    list_filter = ('payment_method', 'payment_status')


@admin.register(PromoCode)
class PromoCodeAdmin(admin.ModelAdmin):
    list_display = ('code', 'discount_type', 'discount_value', 'min_spend', 'max_discount', 'is_active')
    search_fields = ('code', 'description')
    list_filter = ('discount_type', 'is_active')


def _render_avatar_preview(profile, size=44):
    if profile and profile.profile_image:
        return format_html(
            '<img src="{}" alt="{}" style="width:{}px;height:{}px;border-radius:50%;object-fit:cover;border:2px solid #cbd5e1;" />',
            profile.profile_image.url,
            profile.user.username,
            size,
            size,
        )
    return "No image"


@admin.action(description="Assign random non-person profile image")
def assign_random_profile_images(modeladmin, request, queryset):
    updated = 0
    for profile in queryset:
        assign_preset_avatar(profile, exclude_key=profile.avatar_theme or None)
        updated += 1
    modeladmin.message_user(request, f"Assigned random non-person profile images to {updated} profile(s).")


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'avatar_preview', 'avatar_theme', 'bio', 'updated_at')
    search_fields = ('user__username', 'user__email', 'user__first_name', 'user__last_name', 'avatar_theme')
    readonly_fields = ('avatar_preview', 'updated_at')
    actions = [assign_random_profile_images]

    def avatar_preview(self, obj):
        return _render_avatar_preview(obj, size=44)
    avatar_preview.short_description = "Profile Image"


class UserProfileInline(admin.StackedInline):
    model = UserProfile
    can_delete = False
    verbose_name_plural = "Profile Image & Bio"
    readonly_fields = ('avatar_preview', 'updated_at')
    fields = ('avatar_preview', 'profile_image', 'avatar_theme', 'bio', 'updated_at')

    def avatar_preview(self, obj):
        return _render_avatar_preview(obj, size=64)
    avatar_preview.short_description = "Current Avatar"


class CustomUserAdmin(BaseUserAdmin):
    inlines = (UserProfileInline,)
    list_display = BaseUserAdmin.list_display + ('avatar_preview',)

    def avatar_preview(self, obj):
        profile = getattr(obj, 'profile', None)
        return _render_avatar_preview(profile, size=32)
    avatar_preview.short_description = "Avatar"


admin.site.unregister(User)
admin.site.register(User, CustomUserAdmin)
