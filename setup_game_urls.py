import os
base_dir = r"C:\Users\basel\Desktop\FindTreasure\backend"
urls_path = os.path.join(base_dir, "backend", "urls.py")
with open(urls_path, "r") as f:
    urls = f.read()

if "api/game/" not in urls:
    urls = urls.replace(
        "urlpatterns = [",
        "urlpatterns = [\n    path('api/game/', include('game.urls')),"
    )
    with open(urls_path, "w") as f:
        f.write(urls)
