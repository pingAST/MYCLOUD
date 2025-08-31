from django.contrib import admin
from .models import User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ("id", "username", "full_name", "email", "is_staff", "storage_path")
    search_fields = ("username", "full_name", "email")
    list_filter = ("is_staff",)