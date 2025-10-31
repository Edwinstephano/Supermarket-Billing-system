from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db import IntegrityError

User = get_user_model()


class Command(BaseCommand):
    help = 'Create a superuser with admin role'

    def add_arguments(self, parser):
        parser.add_argument('--username', help='Username for the superuser')
        parser.add_argument('--email', help='Email for the superuser')
        parser.add_argument('--password', help='Password for the superuser')

    def handle(self, *args, **options):
        # Check if admin already exists
        if User.objects.filter(role='admin').exists():
            self.stdout.write(
                self.style.WARNING('Admin user already exists! Only one admin is allowed.')
            )
            return

        username = options.get('username')
        email = options.get('email')
        password = options.get('password')

        if not username:
            username = input('Username: ')
        if not email:
            email = input('Email: ')
        if not password:
            password = input('Password: ')

        try:
            user = User.objects.create_superuser(
                username=username,
                email=email,
                password=password
            )
            self.stdout.write(
                self.style.SUCCESS(f'Successfully created admin user: {username}')
            )
        except IntegrityError:
            self.stdout.write(
                self.style.ERROR('User with this username or email already exists!')
            )
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f'Error creating admin user: {str(e)}')
            )
