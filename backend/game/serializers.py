from rest_framework import serializers
from accounts.models import Student
from .models import Stage, StudentProgress, Question

class QuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Question
        fields = ['id', 'question_text', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_option']
        read_only_fields = ['id']

class StageSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, required=False)

    class Meta:
        model = Stage
        fields = '__all__'

    def create(self, validated_data):
        questions_data = validated_data.pop('questions', [])
        stage = Stage.objects.create(**validated_data)
        for question_data in questions_data:
            Question.objects.create(stage=stage, **question_data)
        return stage

    def update(self, instance, validated_data):
        questions_data = validated_data.pop('questions', None)
        
        # Update stage fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        
        # Recreate questions if provided
        if questions_data is not None:
            instance.questions.all().delete()
            for question_data in questions_data:
                Question.objects.create(stage=instance, **question_data)
                
        return instance

class StudentProgressSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    student_id = serializers.CharField(source='student.student_id')
    stage_title = serializers.CharField(source='current_stage.title', read_only=True)
    stage_number = serializers.IntegerField(source='current_stage.stage_number', read_only=True)

    class Meta:
        model = StudentProgress
        fields = ['id', 'student_name', 'student_id', 'stage_title', 'stage_number', 'completed_all', 'points']

    def get_student_name(self, obj):
        return f"{obj.student.first_name} {obj.student.last_name}"
