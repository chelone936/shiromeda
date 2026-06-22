from django.urls import path

from .views import NegotiationListCreateView, NegotiationRespondView

urlpatterns = [
    path("", NegotiationListCreateView.as_view(), name="negotiation-list"),
    path("<int:pk>/respond/", NegotiationRespondView.as_view(), name="negotiation-respond"),
]
