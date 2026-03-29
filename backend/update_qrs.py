import os
import django
import sys

base_dir = r"C:\Users\basel\Desktop\FindTreasure\backend"
sys.path.append(base_dir)
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "backend.settings")
django.setup()

import uuid
from game.models import Stage

for s in Stage.objects.all():
    if not s.qr_secret:
        s.qr_secret = str(uuid.uuid4())[:8]
        s.save()
