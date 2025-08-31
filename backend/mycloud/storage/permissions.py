from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsOwnerOrAdmin(BasePermission):
    def has_object_permission(self, request, view, obj):
        return bool(request.user and (request.user.is_staff or obj.owner_id == request.user.id))

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)