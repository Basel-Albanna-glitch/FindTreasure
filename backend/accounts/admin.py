from django.contrib import admin
from .models import Student

@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ('first_name', 'last_name', 'student_id', 'email')
    search_fields = ('student_id', 'email', 'first_name', 'last_name')
    ordering = ('-id',)
