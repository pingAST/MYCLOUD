import re
from django.contrib.auth import get_user_model, authenticate
from rest_framework import serializers

User = get_user_model()

USERNAME_RE = re.compile(r'^[A-Za-z][A-Za-z0-9]{3,19}$')
PASSWORD_RE = re.compile(r'^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{6,}$')


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('username', 'full_name', 'email', 'password')

    def validate_username(self, v):
        if not USERNAME_RE.match(v):
            raise serializers.ValidationError(
                'Логин: латиница+цифры, с буквы, 4–20 символов'
            )
        return v

    def validate_password(self, v):
        if not PASSWORD_RE.match(v):
            raise serializers.ValidationError(
                'Пароль ≥6 символов, минимум: 1 заглавная, 1 цифра, 1 спецсимвол'
            )
        return v

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        user = authenticate(username=attrs['username'], password=attrs['password'])
        if not user:
            raise serializers.ValidationError('Неверные логин или пароль')
        attrs['user'] = user
        return attrs


class UserListSerializer(serializers.ModelSerializer):
    files_count = serializers.IntegerField(read_only=True)
    total_size = serializers.IntegerField(read_only=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'full_name', 'email', 'is_staff', 'storage_path', 'files_count', 'total_size')