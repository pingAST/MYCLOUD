import logging
from django.contrib.auth import get_user_model
from django.db.models import Count, Sum
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema, OpenApiResponse

from ..serializers import UserListSerializer
from ..permissions import IsAdmin

logger = logging.getLogger(__name__)

User = get_user_model()
TegUser = ["Пользователи"]


class UsersViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all().order_by('id')
    serializer_class = UserListSerializer
    permission_classes = [IsAdmin]
    http_method_names = ['get', 'post', 'patch', 'delete', 'head', 'options']

    @extend_schema(
        summary="Список пользователей",
        description=(
            "Доступно только администратору."
            "Возвращает всех пользователей с количеством файлов и их общим размером."
        ),
        tags=TegUser,
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @extend_schema(
        summary="Создать пользователя",
        description="Создаёт нового пользователя (только для админа).",
        tags=TegUser,
    )
    def create(self, request, *args, **kwargs):
        return super().create(request, *args, **kwargs)

    @extend_schema(
        summary="Получить информацию о пользователе",
        description="Возвращает информацию о пользователе по ID.",
        tags=TegUser,
    )
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)

    @extend_schema(
        summary="Обновить данные пользователя",
        description=(
            "Изменяет указанные поля пользователя."
        ),
        tags=TegUser,
    )
    def partial_update(self, request, *args, **kwargs):
        return super().partial_update(request, *args, **kwargs)

    @extend_schema(
        summary="Удалить пользователя по ID",
        description="Удаляет пользователя по ID.",
        tags=TegUser,
        responses={204: OpenApiResponse(description="Пользователь удалён")},
    )
    def destroy(self, request, *args, **kwargs):
        return super().destroy(request, *args, **kwargs)


    def get_queryset(self):
        return (
            User.objects
            .annotate(files_count=Count('fileasset'), total_size=Sum('fileasset__size'))
            .order_by('id')
        )

    @extend_schema(
        summary="Переключить флаг администратора",
        description="Меняет `is_staff` (админ/не админ) у пользователя.",
        tags=TegUser,
        responses={200: OpenApiResponse(description="Новый статус администратора")},
        request=None,
    )

    @action(detail=True, methods=['post'])
    def toggle_admin(self, request, pk=None):
        user = self.get_object()
        user.is_staff = not user.is_staff
        user.save(update_fields=['is_staff'])
        logger.info('Toggle admin: %s -> %s', user.username, user.is_staff)
        return Response({'id': user.id, 'is_staff': user.is_staff})