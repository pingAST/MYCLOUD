import logging
from django.http import FileResponse, Http404
from django.utils import timezone
from drf_spectacular.utils import extend_schema, OpenApiResponse, OpenApiParameter
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny

from ..models import PublicLink

logger = logging.getLogger(__name__)

@extend_schema(
    summary="Публичное скачивание файла по токену",
    description=(
            "Позволяет скачать файл по специальному токену, без авторизации. "
            "Если ссылка просрочена или не существует — возвращает 404."
    ),
    parameters=[OpenApiParameter("token", str, OpenApiParameter.PATH)],
    responses={200: OpenApiResponse(description="Файл в бинарном виде")},
    tags=["Публичные ссылки"],
)
@api_view(['GET'])
@permission_classes([AllowAny])
def public_download(request, token: str):
    try:
        link = PublicLink.objects.select_related('file').get(token=token)
    except PublicLink.DoesNotExist:
        raise Http404
    if not link.is_valid():
        raise Http404
    asset = link.file
    logger.info('Download (public): %s', asset.original_name)
    asset.last_download_at = timezone.now()
    asset.save(update_fields=['last_download_at'])
    # По требованию: при скачивании по спец‑ссылке — оригинальное имя
    return FileResponse(asset.file.open('rb'), as_attachment=True, filename=asset.original_name)