import os

f = r'C:\Users\basel\Desktop\FindTreasure\backend\game\models.py'
with open(f, 'r', encoding='utf-8') as file:
    txt = file.read()

txt = txt.replace(
    'quiz_question = models.CharField(max_length=500, help_text="The question they must answer to pass")',
    'quiz_question = models.CharField(max_length=500, null=True, blank=True, help_text="(Legacy) The question they must answer to pass")'
)

txt = txt.replace(
    'quiz_answer = models.CharField(max_length=200, help_text="The exact answer to the question (case-insensitive)")',
    'quiz_answer = models.CharField(max_length=200, null=True, blank=True, help_text="(Legacy) The exact answer to the question (case-insensitive)")\n\nclass Question(models.Model):\n    stage = models.ForeignKey(Stage, on_delete=models.CASCADE, related_name="questions")\n    question_text = models.CharField(max_length=500)\n    option_a = models.CharField(max_length=200)\n    option_b = models.CharField(max_length=200)\n    option_c = models.CharField(max_length=200)\n    option_d = models.CharField(max_length=200)\n    correct_option = models.CharField(max_length=1, choices=[("A","A"), ("B","B"), ("C","C"), ("D","D")])\n\n    def __str__(self):\n        return f"{self.stage.stage_number} - {self.question_text[:20]}"'
)

with open(f, 'w', encoding='utf-8') as file:
    file.write(txt)
