from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

def root_welcome(request):
    return JsonResponse({
        "message": "Task Manager API is running!",
        "endpoints": {
            "tasks": "/api/tasks/",
            "admin": "/admin/"
        }
    })

urlpatterns = [
    path('', root_welcome, name='root-welcome'),
    path('admin/', admin.site.urls),
    path('api/', include('tasks.urls')),
]