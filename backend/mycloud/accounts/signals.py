from django.conf import settings
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import User


@receiver(post_save, sender=User)
def set_storage_path(sender, instance: User, created, **kwargs):
    if created and not instance.storage_path:
        base = getattr(settings, 'FILE_BASE_DIR', 'userfiles')
        instance.storage_path = f"{base}/user_{instance.pk}"
        User.objects.filter(pk=instance.pk).update(storage_path=instance.storage_path)