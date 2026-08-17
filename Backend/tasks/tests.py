from django.contrib.auth.models import User
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from rest_framework.authtoken.models import Token
from .models import Task


class AuthenticationTests(APITestCase):
    def test_user_registration(self):
        url = reverse('auth_register')
        data = {
            'username': 'testuser',
            'email': 'test@example.com',
            'password': 'password123',
            'password_confirm': 'password123'
        }
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('token', response.data)
        self.assertIn('user', response.data)
        self.assertEqual(response.data['user']['username'], 'testuser')
        self.assertTrue(User.objects.filter(username='testuser').exists())

    def test_user_login(self):
        user = User.objects.create_user(username='loginuser', password='securepass123')
        url = reverse('auth_login')
        data = {'username': 'loginuser', 'password': 'securepass123'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('token', response.data)
        self.assertEqual(response.data['user']['username'], 'loginuser')

    def test_user_login_invalid_credentials(self):
        User.objects.create_user(username='loginuser', password='securepass123')
        url = reverse('auth_login')
        data = {'username': 'loginuser', 'password': 'wrongpassword'}
        response = self.client.post(url, data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_user_logout(self):
        user = User.objects.create_user(username='logoutuser', password='password123')
        token = Token.objects.create(user=user)
        self.client.credentials(HTTP_AUTHORIZATION='Token ' + token.key)
        
        url = reverse('auth_logout')
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(Token.objects.filter(key=token.key).exists())


class TaskAPITests(APITestCase):
    def setUp(self):
        self.user1 = User.objects.create_user(username='alice', password='password123')
        self.token1 = Token.objects.create(user=self.user1)

        self.user2 = User.objects.create_user(username='bob', password='password123')
        self.token2 = Token.objects.create(user=self.user2)

        self.client.credentials(HTTP_AUTHORIZATION='Token ' + self.token1.key)

    def test_unauthenticated_request_rejected(self):
        self.client.credentials()  # Remove credentials
        response = self.client.get('/api/tasks/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_user_can_create_task(self):
        data = {'title': 'Finish Django API'}
        response = self.client.post('/api/tasks/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['title'], 'Finish Django API')
        self.assertFalse(response.data['is_completed'])
        self.assertEqual(response.data['owner'], self.user1.id)

        task = Task.objects.get(id=response.data['id'])
        self.assertEqual(task.owner, self.user1)

    def test_cannot_spoof_task_owner(self):
        # Attempting to send user2's ID as owner
        data = {'title': 'Malicious Task', 'owner': self.user2.id}
        response = self.client.post('/api/tasks/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        task = Task.objects.get(id=response.data['id'])
        # Owner must still be user1
        self.assertEqual(task.owner, self.user1)

    def test_empty_title_rejected(self):
        data = {'title': '   '}
        response = self.client.post('/api/tasks/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('title', response.data)

    def test_user_can_only_see_their_own_tasks(self):
        Task.objects.create(title='Alice Task 1', owner=self.user1)
        Task.objects.create(title='Alice Task 2', owner=self.user1)
        Task.objects.create(title='Bob Task 1', owner=self.user2)

        response = self.client.get('/api/tasks/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
        titles = [task['title'] for task in response.data]
        self.assertIn('Alice Task 1', titles)
        self.assertIn('Alice Task 2', titles)
        self.assertNotIn('Bob Task 1', titles)

    def test_user_can_complete_and_uncomplete_task(self):
        task = Task.objects.create(title='Toggle Task', owner=self.user1, is_completed=False)

        # Complete task
        response = self.client.patch(f'/api/tasks/{task.id}/', {'is_completed': True}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['is_completed'])
        self.assertIsNotNone(response.data['completed_at'])

        task.refresh_from_db()
        self.assertTrue(task.is_completed)
        self.assertIsNotNone(task.completed_at)

        # Uncomplete task
        response = self.client.patch(f'/api/tasks/{task.id}/', {'is_completed': False}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertFalse(response.data['is_completed'])
        self.assertIsNone(response.data['completed_at'])

    def test_user_can_update_task_title(self):
        task = Task.objects.create(title='Old Title', owner=self.user1)
        response = self.client.patch(f'/api/tasks/{task.id}/', {'title': 'Updated Title'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], 'Updated Title')

    def test_user_can_delete_own_task(self):
        task = Task.objects.create(title='To be deleted', owner=self.user1)
        response = self.client.delete(f'/api/tasks/{task.id}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Task.objects.filter(id=task.id).exists())

    def test_user_cannot_access_or_modify_other_users_task(self):
        bob_task = Task.objects.create(title='Bob Secret Task', owner=self.user2)

        # Alice tries to GET Bob's task
        response = self.client.get(f'/api/tasks/{bob_task.id}/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

        # Alice tries to PATCH Bob's task
        response = self.client.patch(f'/api/tasks/{bob_task.id}/', {'title': 'Hacked Title'})
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

        # Alice tries to DELETE Bob's task
        response = self.client.delete(f'/api/tasks/{bob_task.id}/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

        # Verify Bob's task was untouched
        bob_task.refresh_from_db()
        self.assertEqual(bob_task.title, 'Bob Secret Task')
