import tempfile
from django.contrib.auth.models import User
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.urls import reverse

from .avatars import AVATAR_CATALOG
from .models import Airline, Airport, Booking, BookingPassenger, Flight, Passenger, UserProfile


TINY_PNG = (
    b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01'
    b'\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\xcf\xc0'
    b'\x00\x00\x03\x01\x01\x00\xc9\xfe\x92\xef\x00\x00\x00\x00IEND\xaeB`\x82'
)


class UserProfileImageTests(TestCase):
    def setUp(self):
        self._tmp_media = tempfile.TemporaryDirectory()
        self._override = override_settings(MEDIA_ROOT=self._tmp_media.name)
        self._override.enable()

        self.customer = User.objects.create_user(
            username='traveler1',
            password='Password123!',
            first_name='Sky',
            last_name='Flyer',
            email='sky@example.com',
        )
        self.staff = User.objects.create_user(
            username='staff1',
            password='StaffPassword123!',
            email='staff@example.com',
            is_staff=True,
        )

    def tearDown(self):
        self._override.disable()
        self._tmp_media.cleanup()

    def test_profile_created_automatically(self):
        self.assertTrue(UserProfile.objects.filter(user=self.customer).exists())

    def test_randomize_and_select_preset_avatar(self):
        self.client.force_login(self.customer)
        resp = self.client.post(reverse('profile'), {'action': 'randomize'}, follow=True)
        self.assertEqual(resp.status_code, 200)
        profile = UserProfile.objects.get(user=self.customer)
        valid_keys = {item['key'] for item in AVATAR_CATALOG}
        self.assertIn(profile.avatar_theme, valid_keys)
        self.assertTrue(bool(profile.profile_image))

        # Selecting a specific non-person preset
        resp2 = self.client.post(
            reverse('profile'),
            {'action': 'select_preset', 'preset_key': 'cosmic_saturn'},
            follow=True,
        )
        self.assertEqual(resp2.status_code, 200)
        profile.refresh_from_db()
        self.assertEqual(profile.avatar_theme, 'cosmic_saturn')

    def test_custom_upload_validation_and_removal(self):
        self.client.force_login(self.customer)

        # Invalid extension rejected
        bad_file = SimpleUploadedFile('malware.exe', b'not an image', content_type='application/octet-stream')
        resp_bad = self.client.post(reverse('profile'), {
            'action': 'save_profile',
            'first_name': 'Sky',
            'last_name': 'Flyer',
            'email': 'sky@example.com',
            'profile_image': bad_file,
        })
        self.assertEqual(resp_bad.status_code, 200)
        self.assertContains(resp_bad, 'Supported image formats')

        # Valid PNG accepted and saved
        good_file = SimpleUploadedFile('custom_fox.png', TINY_PNG, content_type='image/png')
        resp_ok = self.client.post(reverse('profile'), {
            'action': 'save_profile',
            'first_name': 'Sky',
            'last_name': 'Flyer',
            'email': 'sky@example.com',
            'bio': 'Aviation enthusiast',
            'profile_image': good_file,
        }, follow=True)
        self.assertEqual(resp_ok.status_code, 200)
        profile = UserProfile.objects.get(user=self.customer)
        self.assertEqual(profile.avatar_theme, 'custom')
        self.assertEqual(profile.bio, 'Aviation enthusiast')
        self.assertTrue(profile.profile_image.name.startswith('profile_images/'))

        # Navbar displays uploaded image
        self.assertContains(resp_ok, profile.profile_image.url)

        # Remove profile image
        resp_del = self.client.post(reverse('profile'), {'action': 'remove_image'}, follow=True)
        self.assertEqual(resp_del.status_code, 200)
        profile.refresh_from_db()
        self.assertFalse(bool(profile.profile_image))
        self.assertEqual(profile.avatar_theme, '')

    def test_admin_profiles_access_and_bulk_randomize(self):
        self.client.force_login(self.customer)
        resp_forbidden = self.client.get(reverse('admin_profiles'))
        self.assertEqual(resp_forbidden.status_code, 302)

        self.client.force_login(self.staff)
        resp_ok = self.client.post(reverse('admin_profiles'), {'action': 'randomize_all'}, follow=True)
        self.assertEqual(resp_ok.status_code, 200)
        for u in (self.customer, self.staff):
            p = UserProfile.objects.get(user=u)
            self.assertTrue(bool(p.profile_image))


class BoardingPassViewTests(TestCase):
    def test_boarding_pass_renders_passenger_and_flight_details(self):
        airline = Airline.objects.create(code='SW', name='SkyWings Airways')
        origin = Airport.objects.create(code='DEL', name='Indira Gandhi Intl', city='New Delhi', country='India')
        dest = Airport.objects.create(code='BOM', name='Chhatrapati Shivaji', city='Mumbai', country='India')
        flight = Flight.objects.create(
            flight_number='SW-101',
            airline=airline,
            origin=origin,
            destination=dest,
            departure_time='09:30:00',
            arrival_time='11:45:00',
            duration_minutes=135,
            base_price='4500.00',
        )
        passenger = Passenger.objects.create(
            first_name='Sharon',
            last_name='George',
            passport_number='P1234567',
            email='sharon@example.com',
        )
        booking = Booking.objects.create(
            pnr='SW-TEST1',
            flight=flight,
            travel_date='2026-12-15',
            contact_email='sharon@example.com',
            contact_phone='+91 98765 43210',
            total_amount='4500.00',
            status='CHECKED_IN',
        )
        BookingPassenger.objects.create(
            booking=booking,
            passenger=passenger,
            seat_number='12A',
        )

        resp = self.client.get(reverse('boarding_pass', kwargs={'pnr': booking.pnr}))
        self.assertEqual(resp.status_code, 200)
        self.assertContains(resp, 'Sharon George')
        self.assertContains(resp, 'SW-TEST1')
        self.assertContains(resp, 'SW-101')
        self.assertContains(resp, '12A')
        self.assertContains(resp, 'SKYWINGS-ELECTRONIC-BP')
