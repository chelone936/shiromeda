from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import Address, SellerProfile, User


class SellerProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    is_verified_seller = serializers.BooleanField(source="user.is_verified_seller", read_only=True)

    class Meta:
        model = SellerProfile
        fields = [
            "id",
            "shop_name",
            "stall_location",
            "bio",
            "rating",
            "review_count",
            "username",
            "is_verified_seller",
        ]


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = [
            "id",
            "label",
            "street",
            "city",
            "region",
            "postal_code",
            "is_default",
            "created_at",
        ]
        read_only_fields = ["created_at"]


class UserSerializer(serializers.ModelSerializer):
    seller_profile = SellerProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "phone",
            "role",
            "is_verified_seller",
            "seller_profile",
        ]
        read_only_fields = ["is_verified_seller", "seller_profile"]


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)
    shop_name = serializers.CharField(write_only=True, required=False, allow_blank=True)
    stall_location = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            "username",
            "email",
            "password",
            "password_confirm",
            "first_name",
            "last_name",
            "phone",
            "role",
            "shop_name",
            "stall_location",
        ]

    def validate(self, attrs):
        if attrs["password"] != attrs.pop("password_confirm"):
            raise serializers.ValidationError({"password_confirm": "Passwords do not match."})
        role = attrs.get("role", User.Role.BUYER)
        if role == User.Role.SELLER and not attrs.get("shop_name"):
            raise serializers.ValidationError({"shop_name": "Required for seller accounts."})
        return attrs

    def create(self, validated_data):
        shop_name = validated_data.pop("shop_name", "")
        stall_location = validated_data.pop("stall_location", "")
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        if user.role == User.Role.SELLER:
            SellerProfile.objects.create(
                user=user,
                shop_name=shop_name,
                stall_location=stall_location,
            )
        return user


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data
