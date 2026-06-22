from rest_framework.permissions import BasePermission

from .models import User


class IsBuyer(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == User.Role.BUYER
        )


class IsSeller(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role == User.Role.SELLER
        )


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and (request.user.role == User.Role.ADMIN or request.user.is_superuser)
        )


class IsSellerOrAdmin(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and (
                request.user.role == User.Role.SELLER
                or request.user.role == User.Role.ADMIN
                or request.user.is_superuser
            )
        )


class IsBuyerSellerOrAdmin(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and (
                request.user.role in (User.Role.BUYER, User.Role.SELLER, User.Role.ADMIN)
                or request.user.is_superuser
            )
        )


class IsBuyerOrSeller(BasePermission):
    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.role in (User.Role.BUYER, User.Role.SELLER)
        )
