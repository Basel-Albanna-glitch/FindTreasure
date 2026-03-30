from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Stage, StudentProgress
from .serializers import StageSerializer, StudentProgressSerializer
from rest_framework.permissions import AllowAny
from accounts.models import Student

class AdminStageDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Stage.objects.all()
    serializer_class = StageSerializer
    permission_classes = [AllowAny]

class AdminStageListView(generics.ListCreateAPIView):
    queryset = Stage.objects.all().order_by('stage_number')
    serializer_class = StageSerializer
    permission_classes = [AllowAny]

class BulkStageCreateView(APIView):
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        stages_data = request.data
        if not isinstance(stages_data, list):
            return Response({"error": "Expected a list of stages"}, status=status.HTTP_400_BAD_REQUEST)
        
        created_stages = []
        for stage_data in stages_data:
            serializer = StageSerializer(data=stage_data)
            if serializer.is_valid():
                serializer.save()
                created_stages.append(serializer.data)
            else:
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        return Response(created_stages, status=status.HTTP_201_CREATED)

class AdminStudentProgressDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = StudentProgress.objects.all()
    serializer_class = StudentProgressSerializer
    permission_classes = [AllowAny]

class AdminStudentProgressView(generics.ListCreateAPIView):
    queryset = StudentProgress.objects.all().order_by('id')
    serializer_class = StudentProgressSerializer
    permission_classes = [AllowAny]

class LeaderboardView(APIView):
    permission_classes = [AllowAny]
    def get(self, request):
        top_players = StudentProgress.objects.all().order_by('-points', 'id')[:10]
        data = []
        for p in top_players:
            data.append({
                "student_name": f"{p.student.first_name} {p.student.last_name}",
                "points": p.points,
                "completed_all": p.completed_all,
                "stage_number": p.current_stage.stage_number if p.current_stage else "Finished"
            })
        return Response(data)

class StudentPlayView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, student_id):
        try:
            student = Student.objects.get(student_id=student_id)
        except Student.DoesNotExist:
            return Response({"error": "Student not found"}, status=404)

        progress, created = StudentProgress.objects.get_or_create(student=student)
        if not progress.current_stage and not progress.completed_all:
            first_stage = Stage.objects.filter(stage_number=1).first()
            progress.current_stage = first_stage
            progress.save()

        all_stages_qs = Stage.objects.all().order_by('stage_number')
        all_stages = [{"number": s.stage_number, "title": s.title} for s in all_stages_qs]

        base_data = {
            "student_name": f"{student.first_name} {student.last_name}",
            "student_id": student.student_id,
            "points": progress.points,
            "all_stages": all_stages
        }

        if progress.completed_all:
            base_data.update({"status": "won", "message": "You found all the treasure!"})
            return Response(base_data)
        
        stage = progress.current_stage
        if not stage:
            base_data.update({"status": "error", "message": "No stages available yet."})
            return Response(base_data)

        # Build questions array
        questions_data = [
            {
                "id": q.id,
                "text": q.question_text,
                "options": [
                    {"key": "A", "val": q.option_a},
                    {"key": "B", "val": q.option_b},
                    {"key": "C", "val": q.option_c},
                    {"key": "D", "val": q.option_d}
                ]
            } for q in stage.questions.all()
        ]

        base_data.update({
            "status": "playing",
            "stage_number": stage.stage_number,
            "title": stage.title,
            "information_text": stage.information_text,
            "questions": questions_data,
            "qr_secret": stage.qr_secret,
        })
        return Response(base_data)

    def post(self, request, student_id):
        answers = request.data.get("answers", {})
        
        try:
            student = Student.objects.get(student_id=student_id)
            progress = StudentProgress.objects.get(student=student)
        except:
            return Response({"error": "Student not found"}, status=404)
            
        if progress.completed_all:
            return Response({"error": "Already finished!"}, status=400)

        stage = progress.current_stage
        questions = stage.questions.all()
        
        if not questions.exists():
            return Response({"error": "No questions for this stage yet!"}, status=400)
            
        # Evaluate all answers
        correct_count = 0
        wrong_count = 0
        for q in questions:
            user_answer = answers.get(str(q.id))
            if user_answer == q.correct_option:
                correct_count += 1
            else:
                wrong_count += 1
                
        # Award 10 points for correct. Wrong answers get 0 points.
        points_awarded = (correct_count * 10)
        
        progress.points += points_awarded
        clue = stage.next_location_clue
        
        if wrong_count == 0:
            msg_prefix = f"Perfect! +{points_awarded} Points."
        else:
            msg_prefix = f"You got {correct_count} right and {wrong_count} wrong. Earned {points_awarded} Points."
            
        next_stage = Stage.objects.filter(stage_number__gt=stage.stage_number).order_by('stage_number').first()
        
        if next_stage:
            progress.current_stage = next_stage
            progress.save()
            return Response({
                "correct": True, 
                "clue": clue,
                "points_awarded": points_awarded,
                "total_points": progress.points,
                "message": f"{msg_prefix} Here is your clue to the next location."
            })
        else:
            progress.completed_all = True
            progress.current_stage = None
            progress.save()
            return Response({
                "correct": True, 
                "clue": clue,
                "points_awarded": points_awarded,
                "total_points": progress.points,
                "message": f"{msg_prefix} You've found the final treasure! You won the game!"
            })
