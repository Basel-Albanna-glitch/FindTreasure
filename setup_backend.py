import os

base_dir = r"C:\Users\basel\Desktop\FindTreasure\backend"
os.chdir(base_dir)

# 1. Create app
os.system(r"..\venv\Scripts\python.exe manage.py startapp accounts")

# 2. Update settings.py
settings_path = os.path.join(base_dir, "backend", "settings.py")
with open(settings_path, "r") as f:
    settings = f.read()

if "rest_framework" not in settings:
    settings = settings.replace(
        "INSTALLED_APPS = [",
        "INSTALLED_APPS = [\n    'rest_framework',\n    'corsheaders',\n    'accounts',"
    )

if "CorsMiddleware" not in settings:
    settings = settings.replace(
        "MIDDLEWARE = [",
        "MIDDLEWARE = [\n    'corsheaders.middleware.CorsMiddleware',"
    )

if "CORS_ALLOW_ALL_ORIGINS" not in settings:
    settings += "\nCORS_ALLOW_ALL_ORIGINS = True\n"
    settings += "REST_FRAMEWORK = { 'DEFAULT_PERMISSION_CLASSES': ['rest_framework.permissions.AllowAny'] }\n"

with open(settings_path, "w") as f:
    f.write(settings)

# 3. Write models.py
with open(os.path.join(base_dir, "accounts", "models.py"), "w") as f:
    f.write("""from django.db import models

class Student(models.Model):
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    student_id = models.CharField(max_length=50, unique=True)
    email = models.EmailField(unique=True)
    password = models.CharField(max_length=128)

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.student_id})"
""")

# 4. Write serializers.py
with open(os.path.join(base_dir, "accounts", "serializers.py"), "w") as f:
    f.write("""from rest_framework import serializers
from .models import Student
from django.contrib.auth.hashers import make_password

class StudentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = ['id', 'first_name', 'last_name', 'student_id', 'email', 'password']
        extra_kwargs = {'password': {'write_only': True}}

    def create(self, validated_data):
        validated_data['password'] = make_password(validated_data['password'])
        return super().create(validated_data)
""")

# 5. Write views.py
with open(os.path.join(base_dir, "accounts", "views.py"), "w") as f:
    f.write("""from rest_framework import generics
from .models import Student
from .serializers import StudentSerializer

class StudentRegisterView(generics.CreateAPIView):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
""")

# 6. Write accounts/urls.py
with open(os.path.join(base_dir, "accounts", "urls.py"), "w") as f:
    f.write("""from django.urls import path
from .views import StudentRegisterView

urlpatterns = [
    path('register/', StudentRegisterView.as_view(), name='student-register'),
]
""")

# 7. Update backend/urls.py
urls_path = os.path.join(base_dir, "backend", "urls.py")
with open(urls_path, "r") as f:
    urls = f.read()

if "include" not in urls:
    urls = urls.replace(
        "from django.urls import path",
        "from django.urls import path, include"
    )
if "api/accounts/" not in urls:
    urls = urls.replace(
        "urlpatterns = [",
        "urlpatterns = [\n    path('api/accounts/', include('accounts.urls')),"
    )

with open(urls_path, "w") as f:
    f.write(urls)

# 8. Migrate
os.system(r"..\venv\Scripts\python.exe manage.py makemigrations")
os.system(r"..\venv\Scripts\python.exe manage.py migrate")
