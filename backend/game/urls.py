from django.urls import path
from .views import AdminStageListView, AdminStageDetailView, AdminStudentProgressView, AdminStudentProgressDetailView, BulkStageCreateView, StudentPlayView, LeaderboardView

urlpatterns = [
    path('admin/stages/', AdminStageListView.as_view(), name='admin-stages'),
    path('admin/stages/<int:pk>/', AdminStageDetailView.as_view(), name='admin-stage-detail'),
    path('admin/stages/bulk/', BulkStageCreateView.as_view(), name='admin-stages-bulk'),
    path('admin/progress/', AdminStudentProgressView.as_view(), name='admin-progress'),
    path('admin/progress/<int:pk>/', AdminStudentProgressDetailView.as_view(), name='admin-progress-detail'),
    path('play/<str:student_id>/', StudentPlayView.as_view(), name='play-game'),
    path('leaderboard/', LeaderboardView.as_view(), name='leaderboard'),
]

