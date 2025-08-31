import uuid
from pathlib import Path
from django.db import models
from django.conf import settings
from django.utils import timezone
from django.contrib.auth import get_user_model

User = get_user_model()


def user_upload_path(instance, filename: str) -> str:
    """MEDIA_ROOT / userfiles/user_<id>/<uuid><ext>"""
    ext = Path(filename).suffix
    base = getattr(settings, 'FILE_BASE_DIR', 'userfiles')
    return f"{base}/user_{instance.owner_id}/{uuid.uuid4().hex}{ext}"


class FileAsset(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(User, on_delete=models.CASCADE)

    file = models.FileField(upload_to=user_upload_path)
    original_name = models.CharField(max_length=255)
    display_name = models.CharField(max_length=255)

    size = models.BigIntegerField()
    uploaded_at = models.DateTimeField(auto_now_add=True)
    last_download_at = models.DateTimeField(null=True, blank=True)
    comment = models.TextField(blank=True)

    class Meta:
        ordering = ['-uploaded_at']

    def __str__(self):
        return f"{self.display_name} ({self.owner.username})"


class PublicLink(models.Model):
    file = models.OneToOneField(FileAsset, on_delete=models.CASCADE, related_name='public_link')
    token = models.CharField(max_length=64, unique=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)

    def is_valid(self):
        return not self.expires_at or self.expires_at > timezone.now()