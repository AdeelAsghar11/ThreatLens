from django.urls import path
from .views import RegisterView, LoginView, ScanView, ScanHistoryView, DashboardView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('scan/', ScanView.as_view(), name='scan'),
    path('scans/', ScanHistoryView.as_view(), name='scan-history'),
    path('dashboard/', DashboardView.as_view(), name='dashboard'),
]
