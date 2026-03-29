from django.urls import path, include
from django.contrib import admin

admin.site.site_header = "FindTreasure Admin Dashboard"
admin.site.site_title = "FindTreasure Portal"
admin.site.index_title = "Welcome to the Scavenger Hunt Control Room"

urlpatterns = [
    path('api/game/', include('game.urls')),
    path('api/accounts/', include('accounts.urls')),
    path('admin/', admin.site.urls),
]
