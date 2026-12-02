import os
from django import forms
from django.contrib.auth.models import User
from .models import Flight, Passenger, Booking, BookingPassenger, Airport, UserProfile


# ==============================================================================
# Flight Search Form
# ==============================================================================
class FlightSearchForm(forms.Form):
    TRIP_CHOICES = [
        ('one_way', 'One-way Trip'),
        ('round_trip', 'Round-trip'),
    ]
    CABIN_CHOICES = [
        ('economy', 'Economy Class'),
        ('premium_economy', 'Premium Economy'),
        ('business', 'Business Class'),
    ]

    trip_type = forms.ChoiceField(
        choices=TRIP_CHOICES,
        initial='one_way',
        widget=forms.Select(attrs={'class': 'w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'})
    )
    origin = forms.ModelChoiceField(
        queryset=Airport.objects.all(),
        empty_label="Select Departure Airport",
        widget=forms.Select(attrs={'class': 'w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'})
    )
    destination = forms.ModelChoiceField(
        queryset=Airport.objects.all(),
        empty_label="Select Arrival Airport",
        widget=forms.Select(attrs={'class': 'w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'})
    )
    travel_date = forms.DateField(
        widget=forms.DateInput(attrs={
            'type': 'date',
            'class': 'w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
        })
    )
    return_date = forms.DateField(
        required=False,
        widget=forms.DateInput(attrs={
            'type': 'date',
            'class': 'w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
        })
    )
    cabin_class = forms.ChoiceField(
        choices=CABIN_CHOICES,
        initial='economy',
        widget=forms.Select(attrs={'class': 'w-full bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500'})
    )

    def clean(self):
        cleaned_data = super().clean()
        orig = cleaned_data.get('origin')
        dest = cleaned_data.get('destination')
        dep_date = cleaned_data.get('travel_date')
        ret_date = cleaned_data.get('return_date')
        trip_type = cleaned_data.get('trip_type')

        if orig and dest and orig == dest:
            raise forms.ValidationError("Departure airport and arrival airport cannot be identical.")

        if trip_type == 'round_trip' and ret_date and dep_date and ret_date < dep_date:
            raise forms.ValidationError("Return date cannot precede departure date.")

        return cleaned_data


# ==============================================================================
# Passenger ModelForm (Data entry & validation)
# ==============================================================================
class PassengerModelForm(forms.ModelForm):
    class Meta:
        model = Passenger
        fields = ['first_name', 'last_name', 'gender', 'passport_number', 'nationality', 'email', 'phone', 'date_of_birth', 'travel_document']
        widgets = {
            'first_name': forms.TextInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500', 'placeholder': 'e.g. John'}),
            'last_name': forms.TextInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500', 'placeholder': 'e.g. Doe'}),
            'gender': forms.Select(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500'}),
            'passport_number': forms.TextInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium uppercase font-mono focus:ring-2 focus:ring-blue-500', 'placeholder': 'e.g. P84729105'}),
            'nationality': forms.TextInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500', 'placeholder': 'e.g. India'}),
            'email': forms.EmailInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500', 'placeholder': 'john.doe@example.com'}),
            'phone': forms.TextInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500', 'placeholder': '+91 98765 43210'}),
            'date_of_birth': forms.DateInput(attrs={'type': 'date', 'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500'}),
            'travel_document': forms.FileInput(attrs={'class': 'w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 dark:file:bg-brand-950 dark:file:text-brand-300 hover:file:bg-brand-100 dark:hover:file:bg-brand-900 border border-slate-300 dark:border-slate-700 rounded-xl p-1.5 focus:outline-none'}),
        }

    def validate_unique(self):
        # Allow existing passenger records to be updated during new flight bookings
        pass

    def clean_passport_number(self):
        passport = self.cleaned_data['passport_number'].strip().upper()
        if len(passport) < 6:
            raise forms.ValidationError("Passport number must be at least 6 characters.")
        return passport

    def clean_travel_document(self):
        doc = self.cleaned_data.get('travel_document')
        if doc and hasattr(doc, 'size'):
            # Max 5 MB check
            if doc.size > 5 * 1024 * 1024:
                raise forms.ValidationError("Travel document file size cannot exceed 5 MB.")
            # Allowed extensions check
            ext = os.path.splitext(doc.name)[1].lower()
            if ext not in ['.pdf', '.jpg', '.jpeg', '.png', '.webp']:
                raise forms.ValidationError("Supported formats: PDF, JPG, PNG, WEBP.")
        return doc


# ==============================================================================
# Booking Details Form (Tier, Addons, Contact)
# ==============================================================================
class BookingModelForm(forms.ModelForm):
    class Meta:
        model = Booking
        fields = ['tier', 'contact_email', 'contact_phone']
        widgets = {
            'tier': forms.Select(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500'}),
            'contact_email': forms.EmailInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500', 'placeholder': 'billing@example.com'}),
            'contact_phone': forms.TextInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500', 'placeholder': '+91 98765 43210'}),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['tier'].required = False
        self.fields['contact_email'].required = False
        self.fields['contact_phone'].required = False


# ==============================================================================
# BookingPassenger ModelForm (Junction table configuration)
# ==============================================================================
class BookingPassengerModelForm(forms.ModelForm):
    class Meta:
        model = BookingPassenger
        fields = ['seat_type', 'meal_preference', 'baggage_kg']
        widgets = {
            'seat_type': forms.Select(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500'}),
            'meal_preference': forms.Select(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500'}),
            'baggage_kg': forms.NumberInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500', 'min': 15, 'max': 40}),
        }

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields['baggage_kg'].required = False
        self.fields['seat_type'].required = False
        self.fields['meal_preference'].required = False


# ==============================================================================
# Flight Admin CRUD ModelForm (Used for staff operations)
# ==============================================================================
class FlightCRUDForm(forms.ModelForm):
    class Meta:
        model = Flight
        fields = [
            'flight_number', 'airline', 'origin', 'destination',
            'departure_time', 'arrival_time', 'duration_minutes',
            'base_price', 'aircraft_model', 'total_seats', 'is_active'
        ]
        widgets = {
            'flight_number': forms.TextInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-mono font-bold uppercase', 'placeholder': 'e.g. AI-902'}),
            'airline': forms.Select(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm'}),
            'origin': forms.Select(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm'}),
            'destination': forms.Select(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm'}),
            'departure_time': forms.TimeInput(attrs={'type': 'time', 'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm'}),
            'arrival_time': forms.TimeInput(attrs={'type': 'time', 'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm'}),
            'duration_minutes': forms.NumberInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm', 'min': 1}),
            'base_price': forms.NumberInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm', 'min': 100, 'step': 10}),
            'aircraft_model': forms.TextInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm'}),
            'total_seats': forms.NumberInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm', 'min': 10}),
            'is_active': forms.CheckboxInput(attrs={'class': 'w-4 h-4 text-blue-600 rounded focus:ring-blue-500'}),
        }


# ==============================================================================
# User Signup Form (Customer Registration)
# ==============================================================================
class UserRegistrationForm(forms.ModelForm):
    password = forms.CharField(
        widget=forms.PasswordInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500', 'placeholder': '••••••••'})
    )
    confirm_password = forms.CharField(
        widget=forms.PasswordInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500', 'placeholder': '••••••••'})
    )

    class Meta:
        model = User
        fields = ['username', 'first_name', 'last_name', 'email']
        widgets = {
            'username': forms.TextInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500', 'placeholder': 'username'}),
            'first_name': forms.TextInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500', 'placeholder': 'Sharon'}),
            'last_name': forms.TextInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500', 'placeholder': 'George'}),
            'email': forms.EmailInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500', 'placeholder': 'sharon@example.com'}),
        }

    def clean(self):
        cleaned_data = super().clean()
        pwd = cleaned_data.get('password')
        cpwd = cleaned_data.get('confirm_password')

        if pwd and cpwd and pwd != cpwd:
            raise forms.ValidationError("Passwords do not match.")
        return cleaned_data


# ==============================================================================
# User Profile & Avatar Forms (Upload & Manage Profile Images)
# ==============================================================================
class UserAccountUpdateForm(forms.ModelForm):
    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'email']
        widgets = {
            'first_name': forms.TextInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500'}),
            'last_name': forms.TextInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500'}),
            'email': forms.EmailInput(attrs={'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500'}),
        }


class UserProfileForm(forms.ModelForm):
    class Meta:
        model = UserProfile
        fields = ['profile_image', 'bio']
        widgets = {
            'profile_image': forms.FileInput(attrs={
                'accept': '.png,.jpg,.jpeg,.webp,.gif,.svg,image/*',
                'class': 'w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-brand-50 file:text-brand-700 dark:file:bg-brand-950 dark:file:text-brand-300 hover:file:bg-brand-100 dark:hover:file:bg-brand-900 border border-slate-300 dark:border-slate-700 rounded-xl p-1.5 focus:outline-none',
            }),
            'bio': forms.TextInput(attrs={
                'placeholder': 'e.g. Frequent flyer & sunset chaser',
                'class': 'w-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm font-medium focus:ring-2 focus:ring-blue-500',
            }),
        }

    def clean_profile_image(self):
        img = self.cleaned_data.get('profile_image')
        if img and hasattr(img, 'size'):
            if img.size > 5 * 1024 * 1024:
                raise forms.ValidationError("Profile image file size cannot exceed 5 MB.")
            ext = os.path.splitext(img.name)[1].lower()
            if ext not in ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg']:
                raise forms.ValidationError("Supported image formats: PNG, JPG, JPEG, WEBP, GIF, SVG.")
        return img
