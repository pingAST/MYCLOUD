from django.contrib.auth import get_user_model
from rest_framework import serializers
from .models import FileAsset, PublicLink

User = get_user_model()


class FileAssetSerializer(serializers.ModelSerializer):
    owner = serializers.PrimaryKeyRelatedField(read_only=True)
    public_url = serializers.SerializerMethodField()

    class Meta:
        model = FileAsset
        fields = (
            'id', 'owner', 'display_name', 'original_name', 'size',
            'uploaded_at', 'last_download_at', 'comment', 'public_url'
        )
        read_only_fields = ('original_name', 'size', 'uploaded_at', 'last_download_at')

    def get_public_url(self, obj):
        request = self.context.get('request')
        if hasattr(obj, 'public_link'):
            return request.build_absolute_uri(f"/api/public/{obj.public_link.token}/download/") if request else None
        return None


class FileUploadSerializer(serializers.ModelSerializer):
    file = serializers.FileField(write_only=True)
    owner = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.all(),
        required=False,
        write_only=True
    )

    class Meta:
        model = FileAsset
        fields = ('id', 'file', 'comment', 'owner')

    def create(self, validated_data):
        user = self.context['request'].user
        owner = validated_data.pop('owner', None)

        if owner is not None and user.is_staff:
            pass
        else:
            owner = user

        upfile = validated_data.pop('file')
        asset = FileAsset(
            owner=owner,
            file=upfile,
            original_name=upfile.name,
            display_name=upfile.name,
            size=upfile.size,
            comment=validated_data.get('comment', '')
        )
        asset.save()
        return asset


class PublicLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = PublicLink
        fields = ('token', 'created_at', 'expires_at')