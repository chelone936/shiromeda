from django.urls import path

from .views import PreorderDetailView, PreorderListCreateView

urlpatterns = [
    path("", PreorderListCreateView.as_view(), name="preorder-list"),
    path("<int:pk>/", PreorderDetailView.as_view(), name="preorder-detail"),
]
