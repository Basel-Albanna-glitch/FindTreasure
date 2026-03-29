from django.urls import path
from .views import StudentRegisterView, StudentLoginView

urlpatterns = [
    path('register/', StudentRegisterView.as_view(), name='student-register'),
    path('login/', StudentLoginView.as_view(), name='student-login'),
]