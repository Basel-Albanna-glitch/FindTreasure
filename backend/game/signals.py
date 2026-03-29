from django.db.models.signals import post_save
from django.dispatch import receiver
from accounts.models import Student
from .models import StudentProgress, Stage

@receiver(post_save, sender=Student)
def create_student_progress(sender, instance, created, **kwargs):
    if created:
        # Start the student at Stage 1, if it exists
        first_stage = Stage.objects.filter(stage_number=1).first()
        StudentProgress.objects.create(student=instance, current_stage=first_stage)
