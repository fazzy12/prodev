from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class UsersAndRBACTests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create_superuser(
            username='owner_admin',
            email='owner@natureswigshop.com',
            password='StrongPassword123!',
        )
        self.staff = User.objects.create_user(
            username='ada_staff',
            email='ada@natureswigshop.com',
            password='StaffPassword123!',
            first_name='Ada',
            is_staff=True,
            is_superuser=False,
        )

    def test_auth_login_returns_jwt(self):
        res = self.client.post(
            '/api/auth/login/',
            {'email': 'owner@natureswigshop.com',
                'password': 'StrongPassword123!'},
            format='json',
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertIn('access', res.data)

    def test_me_endpoint_requires_auth(self):
        res = self.client.get('/api/auth/me/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

        self.client.force_authenticate(user=self.staff)
        res_auth = self.client.get('/api/auth/me/')
        self.assertEqual(res_auth.status_code, status.HTTP_200_OK)
        self.assertEqual(res_auth.data['username'], 'ada_staff')

    def test_staff_cannot_access_team_management(self):
        self.client.force_authenticate(user=self.staff)
        self.assertEqual(
            self.client.get('/api/auth/staff/').status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.post(
                '/api/auth/staff/',
                {
                    'username': 'hacker_staff',
                    'email': 'hacker@test.com',
                    'password': 'password123',
                },
                format='json',
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )

    def test_owner_can_create_pause_and_delete_staff(self):
        self.client.force_authenticate(user=self.owner)

        # Create
        create_res = self.client.post(
            '/api/auth/staff/',
            {
                'username': 'chidi_staff',
                'email': 'chidi@natureswigshop.com',
                'first_name': 'Chidi',
                'last_name': 'Okafor',
                'password': 'TempPassword123',
            },
            format='json',
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        new_id = create_res.data['id']
        self.assertTrue(create_res.data['is_staff'])
        self.assertFalse(create_res.data['is_superuser'])

        # Pause
        patch_res = self.client.patch(
            f'/api/auth/staff/{new_id}/',
            {'is_active': False},
            format='json',
        )
        self.assertEqual(patch_res.status_code, status.HTTP_200_OK)
        self.assertFalse(patch_res.data['is_active'])

        # Delete
        del_res = self.client.delete(f'/api/auth/staff/{new_id}/')
        self.assertEqual(del_res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(User.objects.filter(id=new_id).exists())

    def test_owner_cannot_self_delete_via_staff_endpoint(self):
        self.client.force_authenticate(user=self.owner)
        self.client.delete(f'/api/auth/staff/{self.owner.id}/')
        self.assertTrue(User.objects.filter(id=self.owner.id).exists())
