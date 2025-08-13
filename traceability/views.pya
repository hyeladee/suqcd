from rest_framework import viewsets, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from datetime import date
from dateutil.relativedelta import relativedelta
from calendar import monthrange  # To get the last day of the month
from .models import Shipment, Pallet, TruckType, Flavour, Line, Grade, Container
from .serializers import (
    PalletSerializer,
    TruckTypeSerializer,
    FlavourSerializer,
    LineSerializer,
    GradeSerializer,
    ContainerSerializer,
    CheckExpirySerializer,
    CheckGradeSerializer,
    ShipmentSerializer,
    ShipmentSearchSerializer
)
from laboratory.models import LabLog

class ShipmentViewSet(viewsets.ModelViewSet):
    # queryset = Shipment.objects.all().order_by("-created_at")
    queryset = Shipment.objects.all()
    serializer_class = ShipmentSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
        



class PalletViewSet(viewsets.ModelViewSet):
    queryset = Pallet.objects.all()
    serializer_class = PalletSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class TruckTypeViewSet(viewsets.ModelViewSet):
    queryset = TruckType.objects.all()
    serializer_class = TruckTypeSerializer
    permission_classes = [permissions.IsAuthenticated]


class FlavourViewSet(viewsets.ModelViewSet):
    queryset = Flavour.objects.all()
    serializer_class = FlavourSerializer
    permission_classes = [permissions.IsAuthenticated]


class LineViewSet(viewsets.ModelViewSet):
    queryset = Line.objects.all()
    serializer_class = LineSerializer
    permission_classes = [permissions.IsAuthenticated]


class GradeViewSet(viewsets.ModelViewSet):
    queryset = Grade.objects.all()
    serializer_class = GradeSerializer
    permission_classes = [permissions.IsAuthenticated]


class ContainerViewSet(viewsets.ModelViewSet):
    queryset = Container.objects.all()
    serializer_class = ContainerSerializer
    permission_classes = [permissions.IsAuthenticated]


# NEW APIView for Check Expiry
class CheckExpiryAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        serializer = CheckExpirySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        flavour = serializer.validated_data["flavour"]  # This is now a Flavour object
        prod_date = serializer.validated_data["prod_date"]

        bb_date = None

        # Rule 1: If flavour container is PET expiry is in six months (month + 6, day - 1)
        if flavour.container.container == "PET":
            # Add 6 months
            calculated_date = prod_date + relativedelta(months=+6)
            # Subtract 1 day
            bb_date = calculated_date + relativedelta(days=-1)

        # Rule 2: If flavour container is RGB and flavour.flavour is not "MD"
        # expiry is last day of the next 9th month (if prod is 03 06 2025 expiry is 31 03 2026)
        elif flavour.container.container == "RGB" and flavour.flavour != "MD":
            # Add 9 months to the production date
            calculated_date = prod_date + relativedelta(months=+9)
            # Set to the last day of that month
            last_day_of_month = monthrange(calculated_date.year, calculated_date.month)[
                1
            ]
            bb_date = date(
                calculated_date.year, calculated_date.month, last_day_of_month
            )

        # Rule 3: Flavour is "MD" expiry is like 2 above but 12 months
        elif (
            flavour.flavour == "MD"
        ):  # Implicitly this implies RGB container from previous conditions
            # Add 12 months to the production date
            calculated_date = prod_date + relativedelta(months=+12)
            # Set to the last day of that month
            last_day_of_month = monthrange(calculated_date.year, calculated_date.month)[
                1
            ]
            bb_date = date(
                calculated_date.year, calculated_date.month, last_day_of_month
            )

        # If no rule matched (shouldn't happen with thorough rules)
        if bb_date is None:
            return Response(
                {
                    "detail": "Could not determine BB date for the given flavour and production date."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            {"bb_date": bb_date.strftime("%Y-%m-%d")}, status=status.HTTP_200_OK
        )


# UPDATED CheckGradeAPIView
class CheckGradeAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):  # Added *args, **kwargs for consistency
        serializer = CheckGradeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        flavour = serializer.validated_data["flavour"]  # Flavour object
        prod_date = serializer.validated_data["prod_date"]  # date object
        prod_time = serializer.validated_data["prod_time"]  # time object
        line = serializer.validated_data["line"]  # Line object
        batch = serializer.validated_data["batch"]

        # Extract hour from datetime.time object
        hour = prod_time.hour

        # Search LabLog using all provided criteria
        lab = LabLog.objects.filter(
            flavour=flavour,
            datecode__prod_date=prod_date,
            datecode__prod_time__hour=hour,
            datecode__line=line,  # Include line in lookup
            datecode__batch=batch,  # Include batch in lookup
        ).first()

        if lab:
            grade_pk = lab.grade.pk
        else:
            # Fallback to pk=3
            try:
                _g = Grade.objects.get(pk=3)
                grade_pk = _g.pk
            except Grade.DoesNotExist:
                return Response(
                    {"detail": "Grade(pk=3) does not exist in DB."},
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR,
                )

        return Response({"grade": grade_pk}, status=status.HTTP_200_OK)


class BatchShipmentSearchAPIView(APIView):
    """
    An API view to search for shipments containing pallets that match
    a specific batch number and a given year/month of production.
    """
    permission_classes = [permissions.IsAuthenticated]

    # Changed from get() to post()
    def post(self, request, *args, **kwargs):
        # Changed from request.query_params to request.data
        query_params_serializer = ShipmentSearchSerializer(data=request.data)
        query_params_serializer.is_valid(raise_exception=True)
        
        batch = query_params_serializer.validated_data['batch']
        year = query_params_serializer.validated_data['year']
        month = query_params_serializer.validated_data['month']

        queryset = Shipment.objects.filter(
            pallets__datecode__batch__iexact=batch,
            pallets__datecode__prod_date__year=year,
            pallets__datecode__prod_date__month=month
        ).distinct()
        
        response_serializer = ShipmentSerializer(queryset, many=True, context={'request': request})

        return Response(response_serializer.data, status=status.HTTP_200_OK)
