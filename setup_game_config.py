import os
base_dir = r"C:\Users\basel\Desktop\FindTreasure\backend"
settings_path = os.path.join(base_dir, "backend", "settings.py")
with open(settings_path, "r") as f:
    settings = f.read()

settings = settings.replace("'game',", "'game.apps.GameConfig',")

with open(settings_path, "w") as f:
    f.write(settings)
