from rest_framework import serializers
from traceability.models import Flavour, Line, Grade
from traceability.models import DateCode as TraceDateCode
from traceability.serializers import (
    FlavourSerializer,
    GradeSerializer,
    DateCodeSerializer,
)
from .models import HourlyAnalysis, Batch
from .utils import compute_grade_from_values  # 👈 Import the new utility


#
# ──────────────────────────────────────────────────────────────────────────────
# 1) Nested serializer for “inline” DateCode data (used only by HourlyAnalysisCreate)
# ──────────────────────────────────────────────────────────────────────────────
#
class DateCodeNestedSerializer(serializers.Serializer):
    bb_date = serializers.DateField()
    batch = serializers.CharField(max_length=10)
    prod_date = serializers.DateField()
    line = serializers.PrimaryKeyRelatedField(
        queryset=Line.objects.all(), help_text="ID of an existing Line"
    )
    prod_time = serializers.TimeField()

    # We do NOT include “pallet” here, since HourlyAnalysisCreate sets pallet=None.


#
# ──────────────────────────────────────────────────────────────────────────────
# 2) Compute-Grade serializer (validate + return grade/remarks, no DB writes)
# ──────────────────────────────────────────────────────────────────────────────
#
class ComputeGradeSerializer(serializers.Serializer):
    flavour = serializers.PrimaryKeyRelatedField(
        queryset=Flavour.objects.all(), help_text="PK of the Flavour being tested"
    )
    co2 = serializers.IntegerField(
        min_value=0, help_text="Measured CO₂ (non-negative)."
    )
    t_acid = serializers.IntegerField(
        min_value=0, help_text="Measured Titratable Acid (non-negative)."
    )
    brix = serializers.IntegerField(
        min_value=0,
        required=False,
        allow_null=True,
        help_text="Measured Brix (non-negative). Required if flavour.sugar=True",
    )

    def validate(self, data):
        # If flavour.sugar == True, brix must be provided (non-null).

        flavour = data["flavour"]
        brix_val = data.get("brix")
        if flavour.sugar and brix_val is None:
            raise serializers.ValidationError(
                {
                    "brix": "Brix value is required for this flavour (flavour.sugar=True)."
                }
            )
        return data

    def to_representation(self, instance):
        """
        Override just to satisfy DRF’s expectations. We never call .create() here,
        so instance is unused. The view will return exactly {"grade":…, "remarks":…}.
        """
        return super().to_representation(instance)


#######


# ... (DateCodeNestedSerializer and ComputeGradeSerializer are unchanged) ...


#
# ──────────────────────────────────────────────────────────────────────────────
# 3) HourlyAnalysis-creation serializer (nested DateCode + HourlyAnalysis save)
# ──────────────────────────────────────────────────────────────────────────────
#
class HourlyAnalysisCreateSerializer(serializers.Serializer):
    batch = serializers.PrimaryKeyRelatedField(queryset=Batch.objects.all(), help_text="Batch this log belongs to")
    flavour = serializers.PrimaryKeyRelatedField(
        queryset=Flavour.objects.all(), help_text="PK of the Flavour being tested"
    )
    datecode = DateCodeNestedSerializer()
    co2 = serializers.IntegerField(min_value=0, help_text="Measured CO₂.")
    t_acid = serializers.IntegerField(
        min_value=0, help_text="Measured Titratable Acid."
    )
    brix = serializers.IntegerField(
        min_value=0,
        required=False,
        allow_null=True,
        help_text="Measured Brix. Required if flavour.sugar=True",
    )
    # --- REMOVED ---
    # The 'grade' field is no longer needed; the server will compute it.
    # grade = serializers.PrimaryKeyRelatedField(...)

    def create(self, validated_data):
        """
        1) Compute the grade automatically using our utility function.
        2) Create a new DateCode record (pallet=None).
        3) Create a new HourlyAnalysis linking to that DateCode + the computed grade + current user.
        4) Return the HourlyAnalysis instance.
        """
        # --- NEW: Automatically compute the grade ---
        try:
            grade_result = compute_grade_from_values(
                flavour=validated_data["flavour"],
                co2_val=validated_data["co2"],
                ta_val=validated_data["t_acid"],
                brix_val=validated_data.get("brix"),
            )
            grade_obj = grade_result["grade_obj"]
        except (ValueError, Grade.DoesNotExist) as e:
            # If specs or grades are missing, validation fails.
            raise serializers.ValidationError(str(e))

        datecode_data = validated_data["datecode"]

        # 1) Persist DateCode (pallet left NULL)
        datecode_obj = TraceDateCode.objects.create(
            bb_date=datecode_data["bb_date"],
            batch=datecode_data["batch"],
            prod_date=datecode_data["prod_date"],
            line=datecode_data["line"],
            prod_time=datecode_data["prod_time"],
            # pallet=None
        )

        # 2) Persist HourlyAnalysis, using the grade we just computed
        user = self.context["request"].user
        batch = validated_data.pop("batch")
        HourlyAnalysis = HourlyAnalysis.objects.create(
            batch=batch,
            flavour=validated_data["flavour"],
            datecode=datecode_obj,
            co2=validated_data["co2"],
            t_acid=validated_data["t_acid"],
            brix=validated_data.get("brix", 0),  # Use 0 if brix is not applicable
            grade=grade_obj,  # Use the computed grade
            user=user,
        )
        return HourlyAnalysis

    # ... (to_representation method is unchanged, but you could enhance it
    #      with a nested GradeSerializer in the future if needed) ...

    def to_representation(self, instance):
        """
        After saving, return a payload like:
        {
          "id": <HourlyAnalysis.id>,
          "flavour": <flavour_pk>,
          "datecode": {
             "id": <datecode.id>,
             "bb_date": "...",
             "batch": "...",
             "prod_date": "...",
             "line": <line_pk>,
             "prod_time": "..."
          },
          "co2": <int>,
          "t_acid": <int>,
          "brix": <int>,
          "grade": <grade_pk>,
          "user": <user_pk>,
          "created_at": "<ISO timestamp>"
        }
        """
        return {
            "id": instance.id,
            "flavour": instance.flavour.pk,
            "datecode": {
                "id": instance.datecode.id,
                "bb_date": instance.datecode.bb_date,
                "batch": instance.datecode.batch,
                "prod_date": instance.datecode.prod_date,
                "line": instance.datecode.line.pk,
                "prod_time": instance.datecode.prod_time,
            },
            "co2": instance.co2,
            "t_acid": instance.t_acid,
            "brix": instance.brix,
            "grade": instance.grade.pk,
            "user": instance.user.pk,
            "created_at": instance.created_at,
        }


class HourlyAnalysisSerializer(serializers.ModelSerializer):
    """
    This is the "Read" serializer for the HourlyAnalysisViewSet.
    It provides a full, nested representation of a HourlyAnalysis instance.
    """

    # Use nested serializers for rich, contextual output
    batch = serializers.PrimaryKeyRelatedField(queryset=Batch.objects.all(), help_text="Batch this log belongs to")
    flavour = FlavourSerializer(read_only=True)
    grade = GradeSerializer(read_only=True)
    datecode = DateCodeSerializer(read_only=True)
    # Display the username string for the user
    user = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = HourlyAnalysis
        fields = [
            "id",
            "batch",
            "flavour",
            "datecode",
            "co2",
            "t_acid",
            "brix",
            "grade",
            "user",
            "created_at",
        ]


class BatchSerializer(serializers.ModelSerializer):
    flavour = FlavourSerializer(read_only=True)
    flavour_id = serializers.PrimaryKeyRelatedField(queryset=Flavour.objects.all(), source="flavour", write_only=True)
    user = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = Batch
        fields = [
            "id", "user", "flavour", "flavour_id", "batch_number", "start_time", "stop_time",
            "control_ta", "control_brix", "control_co2", "created_at"
        ]
        read_only_fields = ["id", "user", "flavour", "created_at"]
