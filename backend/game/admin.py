from django.contrib import admin
from .models import Stage, StudentProgress

@admin.register(Stage)
class StageAdmin(admin.ModelAdmin):
    list_display = ('stage_number', 'title', 'quiz_question')
    ordering = ('stage_number',)

@admin.register(StudentProgress)
class StudentProgressAdmin(admin.ModelAdmin):
    list_display = ('student', 'current_stage', 'completed_all')
