import logging
from django.contrib.auth import login, logout
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from drf_spectacular.utils import extend_schema, OpenApiResponse, OpenApiTypes

from ..serializers import RegisterSerializer, LoginSerializer

logger = logging.getLogger(__name__)
TagAuth = ["Аутентификация"]


class RegisterView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(
        summary="Регистрация",
        description=(
            "Создаёт нового пользователя. "
            "Возвращает ID и логин созданного аккаунта."
        ),
        request=RegisterSerializer,
        responses={
            201: OpenApiResponse(response=OpenApiTypes.OBJECT, description="ID и логин нового пользователя"),
            400: OpenApiResponse(description="Ошибка валидации")
        },
        tags=TagAuth,
    )

    def post(self, request):
        ser = RegisterSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        user = ser.save()
        logger.info('Register: %s', user.username)
        return Response({'id': user.id, 'username': user.username}, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(
        summary="Авторизация",
        description=(
                "Вход в систему по логину и паролю. "
                "При успешной аутентификации создаётся сессия. "
                "Возвращает ID, логин и статус администратора."
        ),
        request=LoginSerializer,
        responses={200: OpenApiResponse(description="Успешный вход")},
        tags=TagAuth,
    )

    def post(self, request):
        ser = LoginSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        user = ser.validated_data['user']
        login(request, user)
        logger.info('Login: %s', user.username)
        return Response({'id': user.id, 'username': user.username, 'is_admin': user.is_staff})


class LogoutView(APIView):

    @extend_schema(
        summary="Выход",
        description="Завершает текущую сессию пользователя.",
        responses={200: OpenApiResponse(description="Сессия успешно завершена")},
        tags=TagAuth,
    )

    def post(self, request):
        logger.info('Logout: %s', request.user.username)
        logout(request)
        return Response({'detail': 'ok'})
