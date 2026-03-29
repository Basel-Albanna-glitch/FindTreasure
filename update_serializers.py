import os
f = 'backend/game/serializers.py'
with open(f, 'r', encoding='utf-8') as file:
    t = file.read()

t = t.replace(
    "fields = ['id', 'student_name', 'student_id', 'stage_title', 'stage_number', 'completed_all']",
    "fields = ['id', 'student_name', 'student_id', 'stage_title', 'stage_number', 'completed_all', 'points']"
)

with open(f, 'w', encoding='utf-8') as file:
    file.write(t)
