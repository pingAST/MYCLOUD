from django.contrib import admin
from .models import FileAsset, PublicLink


@admin.register(FileAsset)
class FileAssetAdmin(admin.ModelAdmin):
    list_display = ("id", "owner", "display_name", "size", "uploaded_at", "last_download_at")
    search_fields = ("display_name", "original_name", "owner__username")


@admin.register(PublicLink)
class PublicLinkAdmin(admin.ModelAdmin):
    list_display = ("file", "token", "created_at", "expires_at")