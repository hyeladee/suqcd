from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework import viewsets, permissions, status
from .models import LabLog, Batch
from .serializers import (
    ComputeGradeSerializer,
    LabLogCreateSerializer,
    LabLogSerializer,
    BatchSerializer,
)
from .utils import compute_grade_from_values
from traceability.models import Grade


class ComputeGradeAPIView(APIView):
    """
    POST /api/lab/compute-grade/
      - Uses the central utility function to compute a grade without saving.
      - Ideal for providing real-time UI feedback.
    """

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ComputeGradeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            # Use the single source of truth for grading logic
            data_for_computation = {
                "flavour": serializer.validated_data["flavour"],
                "co2_val": serializer.validated_data["co2"],
                "ta_val": serializer.validated_data["t_acid"],
                "brix_val": serializer.validated_data.get("brix"),
            }
            result = compute_grade_from_values(**data_for_computation)
            return Response(
                {
                    "grade": {  # Return the full object for more context
                        "id": result["grade_obj"].id,
                        "grade": result["grade_obj"].grade,
                        "name": result["grade_obj"].name,
                    },
                    "remarks": result["remarks"],
                },
                status=status.HTTP_200_OK,
            )
        except ValueError as e:
            return Response({"detail": str(e)}, status=status.HTTP_400_BAD_REQUEST)
        except Grade.DoesNotExist:
            return Response(
                {"detail": "Required Grade ('M' or 'O') not found in DB."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


# ... LabLogCreateAPIView is unchanged ...
class LabLogCreateAPIView(APIView):
    """
    POST /api/lab/logs/
      - Expects: flavour, datecode (nested), co2, t_acid, brix, grade
      - Creates nested DateCode (with pallet=None) and a LabLog with that grade + user
      - Returns the newly created LabLog (with nested datecode.id, etc.).
    """

    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = LabLogCreateSerializer(
            data=request.data, context={"request": request}
        )
        serializer.is_valid(raise_exception=True)

        lablog_instance = serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)


# --- NEW ViewSet for listing recorded logs ---
class LabLogViewSet(viewsets.ReadOnlyModelViewSet):
    """
    GET /api/lab/logs/
      - Provides a read-only list of all submitted LabLog entries.
      - Supports pagination.
    """

    queryset = LabLog.objects.select_related(
        "flavour", "datecode", "grade", "user"
    ).order_by("-created_at")
    serializer_class = LabLogSerializer
    permission_classes = [permissions.IsAuthenticated]


class BatchViewSet(viewsets.ModelViewSet):
    """
    A viewset for viewing and editing batch instances.
    """

    queryset = Batch.objects.all()
    serializer_class = BatchSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        """Automatically assign the current user when creating a batch."""
        serializer.save(user=self.request.user)
