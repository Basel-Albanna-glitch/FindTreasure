from django.db import models
import uuid

class Stage(models.Model):
    stage_number = models.IntegerField(unique=True, help_text="The sequence of this stage (1, 2, 3...)")
    title = models.CharField(max_length=200, help_text="Name of the stage/location")
    information_text = models.TextField(help_text="The story, facts, or lore they read at this stage")
    quiz_question = models.CharField(max_length=500, null=True, blank=True, help_text="(Legacy) The question they must answer to pass")
    quiz_answer = models.CharField(max_length=200, null=True, blank=True, help_text="(Legacy) The exact answer to the question (case-insensitive)")
    next_location_clue = models.TextField(null=True, blank=True, help_text="The clue revealed ONLY AFTER they get the right answer")
    qr_secret = models.CharField(max_length=100, default="", blank=True, help_text="Secret code for the QR scanner")

    def save(self, *args, **kwargs):
        if not self.qr_secret:
            self.qr_secret = str(uuid.uuid4())[:8]
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Stage {self.stage_number}: {self.title}"

class Question(models.Model):
    stage = models.ForeignKey(Stage, on_delete=models.CASCADE, related_name="questions")
    question_text = models.CharField(max_length=500)
    option_a = models.CharField(max_length=200)
    option_b = models.CharField(max_length=200)
    option_c = models.CharField(max_length=200)
    option_d = models.CharField(max_length=200)
    correct_option = models.CharField(max_length=1, choices=[("A","A"), ("B","B"), ("C","C"), ("D","D")])

    def __str__(self):
        return f"{self.stage.stage_number} - {self.question_text[:20]}"

class StudentProgress(models.Model):
    student = models.OneToOneField('accounts.Student', on_delete=models.CASCADE, related_name='progress')
    current_stage = models.ForeignKey(Stage, on_delete=models.SET_NULL, null=True, blank=True)
    completed_all = models.BooleanField(default=False)
    points = models.IntegerField(default=0)

    def __str__(self):
        stage_num = self.current_stage.stage_number if self.current_stage else 'Finished'
        return f"{self.student.first_name} - Stage {stage_num}"
