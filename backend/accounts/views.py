from rest_framework import generics
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.hashers import check_password
from django.contrib.auth import authenticate
from .models import Student
from .serializers import StudentSerializer

class StudentRegisterView(generics.CreateAPIView):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer

class StudentLoginView(generics.GenericAPIView):
    def post(self, request, *args, **kwargs):
        student_id = request.data.get('student_id')
        password = request.data.get('password')

        if not student_id or not password:
            return Response({'error': 'Please provide both Student ID and Password'}, status=status.HTTP_400_BAD_REQUEST)

        # 1. Check if it's an Admin (Superuser)
        admin_user = authenticate(username=student_id, password=password)
        if admin_user is not None and admin_user.is_superuser:
            return Response({
                'message': 'Admin login successful',
                'is_admin': True,
                'student': {
                    'first_name': 'Admin',
                    'last_name': 'User',
                    'student_id': admin_user.username,
                }
            }, status=status.HTTP_200_OK)

        # 2. Check if it's a regular Student
        try:
            student = Student.objects.get(student_id=student_id)
        except Student.DoesNotExist:
            return Response({'error': 'Invalid Student ID or Username'}, status=status.HTTP_401_UNAUTHORIZED)

        if check_password(password, student.password):
            return Response({
                'message': 'Login successful',
                'is_admin': False,
                'student': {
                    'id': student.id,
                    'first_name': student.first_name,
                    'last_name': student.last_name,
                    'student_id': student.student_id,
                }
            }, status=status.HTTP_200_OK)
        else:
            return Response({'error': 'Invalid Password'}, status=status.HTTP_401_UNAUTHORIZED)
