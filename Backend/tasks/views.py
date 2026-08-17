from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from .models import Task
from .serializers import TaskSerializer
from .permissions import IsOwner


class TaskViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing tasks:
    - GET /api/tasks/ (List tasks for authenticated user)
    - POST /api/tasks/ (Create task for authenticated user)
    - GET /api/tasks/<id>/ (Retrieve specific task)
    - PATCH /api/tasks/<id>/ (Partial update: title or is_completed)
    - PUT /api/tasks/<id>/ (Full update)
    - DELETE /api/tasks/<id>/ (Delete task)
    """
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwner]

    def get_queryset(self):
        # Strict isolation: Only return tasks belonging to authenticated user
        return Task.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        # Enforce owner to be the authenticated user (prevents spoofing)
        serializer.save(owner=self.request.user)
