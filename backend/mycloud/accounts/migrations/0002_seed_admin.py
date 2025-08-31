from django.db import migrations
from django.conf import settings
from django.contrib.auth.hashers import make_password
import os


def seed_admin(apps, schema_editor):
    User = apps.get_model('accounts', 'User')
    username = os.getenv('ADMIN_USERNAME', 'admin')
    password = os.getenv('ADMIN_PASSWORD', 'Admin123!')
    email = os.getenv('ADMIN_EMAIL', 'admin@example.com')
    full = os.getenv('ADMIN_FULL_NAME', 'Administrator')

    if not User.objects.filter(username=username).exists():
        User.objects.create(
            username=username,
            email=email,
            full_name=full,
            is_staff=True,
            is_superuser=True,
            password=make_password(password),
        )


def unseed_admin(apps, schema_editor):
    User = apps.get_model('accounts', 'User')
    username = os.getenv('ADMIN_USERNAME', getattr(settings, 'ADMIN_USERNAME', 'admin'))
    User.objects.filter(username=username).delete()


class Migration(migrations.Migration):
    dependencies = [
        ('accounts', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(seed_admin, reverse_code=unseed_admin),
    ]
