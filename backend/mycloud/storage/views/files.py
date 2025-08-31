import logging
import secrets
from django.http import FileResponse
from django.utils import timezone
from drf_spectacular.utils import extend_schema, OpenApiResponse
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from ..models import FileAsset, PublicLink
from ..serializers import FileAssetSerializer, FileUploadSerializer, PublicLinkSerializer
from ..permissions import IsOwnerOrAdmin

logger = logging.getLogger(__name__)
TagFiles = ["Файлы"]


class FileAssetViewSet(viewsets.ModelViewSet):
    queryset = FileAsset.objects.select_related('owner')
    serializer_class = FileAssetSerializer
    permission_classes = [IsOwnerOrAdmin]
    http_method_names = ['get', 'post', 'patch', 'delete', 'head', 'options']

    @extend_schema(
        summary="Список файлов",
        description="Возвращает список файлов текущего пользователя. Администратор видит все файлы.",
        tags=TagFiles,
    )
    def list(self, request, *args, **kwargs):
        return super().list(request, *args, **kwargs)

    @extend_schema(
        summary="Загрузить файл",
        description="Загружает новый файл в личное хранилище пользователя.  Поля `file` (обязательное) и `comment` (опционально).",
        tags=TagFiles,
        request={
            'multipart/form-data': {
                'type': 'object',
                'properties': {
                    'file': {
                        'type': 'string',
                        'format': 'binary',
                        'description': 'Файл для загрузки'
                    },
                    'comment': {
                        'type': 'string',
                        'description': 'Комментарий к файлу (необязательно)'
                    }
                },
                'required': ['file']
            }
        },
        responses=FileAssetSerializer,
    )
    def create(self, request, *args, **kwargs):
        return super().create(request, *args, **kwargs)

    @extend_schema(
        summary="Получить файл по ID",
        description="Возвращает метаданные о файле.",
        tags=TagFiles,
    )
    def retrieve(self, request, *args, **kwargs):
        return super().retrieve(request, *args, **kwargs)

    @extend_schema(
        summary="Обновить данные файла",
        description="Изменяет только указанные поля файла.",
        tags=TagFiles
    )
    def partial_update(self, request, *args, **kwargs):
        return super().partial_update(request, *args, **kwargs)

    @extend_schema(
        summary="Удалить файл",
        description="Удаляет файл из хранилища.",
        tags=TagFiles,
        responses={204: OpenApiResponse(description="Файл удалён")},
    )
    def destroy(self, request, *args, **kwargs):
        return super().destroy(request, *args, **kwargs)


    filterset_fields = ['owner']
    search_fields = ['display_name', 'original_name', 'comment']
    ordering_fields = ['uploaded_at', 'size', 'display_name']

    def get_queryset(self):
        qs = super().get_queryset()
        user = self.request.user
        if user.is_staff:
            return qs
        return qs.filter(owner=user)

    def get_serializer_class(self):
        if self.action == 'create':
            return FileUploadSerializer
        return FileAssetSerializer

    def perform_create(self, serializer):
        return serializer.save()

    @extend_schema(
        summary="Скачать файл (требуется авторизация)",
        description=(
                "Скачивание своего файла (или любого файла, если вы администратор). "
                "Требуется авторизация. "
                "Возвращает сам файл в бинарном виде."
        ),
        responses={200: OpenApiResponse(description="Файл в бинарном виде")},
        tags=TagFiles,
    )

    @action(detail=True, methods=['get'])
    def download(self, request, pk=None):
        asset = self.get_object()
        logger.info('Download (auth): %s -> %s', request.user.username, asset.display_name)
        asset.last_download_at = timezone.now()
        asset.save(update_fields=['last_download_at'])
        response = FileResponse(asset.file.open('rb'), as_attachment=True, filename=asset.display_name)
        return response

    @extend_schema(
        summary="Опубликовать файл",
        description=(
                "Создаёт уникальную ссылку, по которой файл можно скачать без авторизации. "
                "Возвращает URL публичного доступа и параметры ссылки."
        ),
        responses=PublicLinkSerializer,
        tags=TagFiles,
    )

    @action(detail=True, methods=['post'])
    def publish(self, request, pk=None):
        asset = self.get_object()
        token = secrets.token_urlsafe(32)
        pl, _ = PublicLink.objects.update_or_create(file=asset, defaults={'token': token})
        logger.info('Publish link: %s', asset.id)
        ser = PublicLinkSerializer(pl, context={'request': request})
        url = request.build_absolute_uri(f"/api/public/{pl.token}/download/")
        return Response({'public_url': url, **ser.data})

    @extend_schema(
        summary="Отозвать публичную ссылку",
        responses={200: OpenApiResponse(description="Флаг revoked")},
        tags=TagFiles,
        request=None,
    )

    @action(detail=True, methods=['post'])
    def revoke(self, request, pk=None):
        asset = self.get_object()
        deleted = 0
        if hasattr(asset, 'public_link'):
            asset.public_link.delete()
            deleted = 1
        logger.info('Revoke link: %s (deleted=%s)', asset.id, deleted)
        return Response({'revoked': bool(deleted)})