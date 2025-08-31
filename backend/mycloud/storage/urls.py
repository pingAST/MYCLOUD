from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import FileAssetViewSet, public_download

router = DefaultRouter()
router.register(r'files', FileAssetViewSet, basename='files')


urlpatterns = [
    path('', include(router.urls)),
    path('public/<str:token>/download/', public_download),
]