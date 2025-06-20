from rest_framework import serializers
from .models import (
    Shipment,
    Pallet,
    TruckType,
    Flavour,
    Line,
    Grade,
    Container,
    DateCode,
)


# UPDATED SERIALIZER FOR CHECK_GRADE API
class CheckGradeSerializer(serializers.Serializer):
    flavour = serializers.PrimaryKeyRelatedField(
        queryset=Flavour.objects.all(), help_text="PK of the flavour to look up"
    )
    prod_date = serializers.DateField(help_text="Production date (YYYY-MM-DD)")
    prod_time = serializers.TimeField(  # Use TimeField for prod_time
        help_text="Production time (HH:MM:SS or HH:MM)"
    )
    line = serializers.PrimaryKeyRelatedField(  # Add line field
        queryset=Line.objects.all(), help_text="PK of the production line"
    )
    batch = serializers.CharField(  # Add batch field
        max_length=10,  # Assuming max length from your DateCode model
        help_text="Batch number",
    )

    # No need for custom validate method if we're not nesting
    # def validate(self, data):
    #     dc = data.get("datecode", {})
    #     if "prod_date" not in dc or "prod_time" not in dc:
    #         raise serializers.ValidationError({
    #             "datecode": "Must include both 'prod_date' and 'prod_time' in nested dict."
    #         })
    #     return data


#######

# --- No changes to CheckGradeSerializer or CheckExpirySerializer ---

# --- REFACTORED FOR NESTED REPRESENTATION ---


class TruckTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = TruckType
        fields = ["id", "type"]


class FlavourSerializer(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField()

    class Meta:
        model = Flavour
        fields = [
            "id",
            "flavour",
            "full_name",
            "container",
            "size",
            "sugar",
            "display_name",
        ]

    def get_display_name(self, obj):
        # this calls your model’s __str__()
        return str(obj)


"""
class FlavourSerializer(serializers.ModelSerializer):
  class Meta:
    model = Flavour
    fields = ['id', 'flavour', 'full_name', 'container', 'size', 'sugar']
"""


class LineSerializer(serializers.ModelSerializer):
    class Meta:
        model = Line
        fields = ["id", "line", "name"]


class GradeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Grade
        fields = ["id", "grade", "name"]


class ContainerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Container
        fields = ["id", "container", "name"]


class DateCodeSerializer(serializers.ModelSerializer):
    # Provide full context for the line
    line = LineSerializer(read_only=True)
    # Allow writing the line via its PK
    line_id = serializers.PrimaryKeyRelatedField(
        queryset=Line.objects.all(), source="line", write_only=True
    )

    class Meta:
        model = DateCode
        fields = [
            "id",
            "bb_date",
            "batch",
            "prod_date",
            "line",
            "line_id",
            "prod_time",
            "pallet",
        ]
        read_only_fields = ["id", "line", "pallet"]


# In serializers.py


class PalletSerializer(serializers.ModelSerializer):
    # A pallet will now have only ONE date code associated with it
    datecode = DateCodeSerializer()  # REMOVED: many=True, read_only=False

    # Provide full context for related fields on read
    flavour = FlavourSerializer(read_only=True)
    grade = GradeSerializer(read_only=True)

    # Allow writing via Primary Key
    flavour_id = serializers.PrimaryKeyRelatedField(
        queryset=Flavour.objects.all(), source="flavour", write_only=True
    )
    grade_id = serializers.PrimaryKeyRelatedField(
        queryset=Grade.objects.all(), source="grade", write_only=True
    )

    class Meta:
        model = Pallet
        fields = [
            "id",
            "created_at",
            "user",
            "shipment",
            "flavour",
            "flavour_id",
            "datecode",
            "grade",
            "grade_id",
        ]
        read_only_fields = ["id", "created_at", "user", "flavour", "grade", "shipment"]


# In serializers.py

# ... (other serializers are unchanged) ...


class ShipmentSerializer(serializers.ModelSerializer):
    # Nest pallets for creation and reading
    pallets = PalletSerializer(many=True, read_only=False)
    # Provide full context for related fields on read
    type = TruckTypeSerializer(read_only=True)
    grade = GradeSerializer(read_only=True)
    user = serializers.StringRelatedField(read_only=True)

    # Allow writing via Primary Key
    type_id = serializers.PrimaryKeyRelatedField(
        queryset=TruckType.objects.all(), source="type", write_only=True
    )
    grade_id = serializers.PrimaryKeyRelatedField(
        queryset=Grade.objects.all(), source="grade", write_only=True
    )

    class Meta:
        model = Shipment
        fields = [
            "id",
            "created_at",
            "truck_number",
            "destination",
            "user",
            "type",
            "type_id",
            "remarks",
            "pallet_quantity",
            "pallets",
            "grade",
            "grade_id",
        ]
        read_only_fields = ["id", "created_at", "user", "type", "grade"]

    # DEFINITIVE FIX: The create method now passes the user to each Pallet.
    # In serializers.py, inside the ShipmentSerializer class

    # In serializers.py, inside the ShipmentSerializer class

    def create(self, validated_data):
        pallets_data = validated_data.pop("pallets")
        shipment = Shipment.objects.create(**validated_data)

        for pallet_data in pallets_data:
            # 1. Pop the nested datecode data from the current pallet's data.
            datecode_data = pallet_data.pop("datecode")

            # 2. Create the independent DateCode object FIRST.
            # The nested serializer has already validated and converted IDs to objects.
            new_datecode = DateCode.objects.create(**datecode_data)

            # 3. Create the Pallet, linking it to the shipment, user, and the new datecode.
            Pallet.objects.create(
                shipment=shipment,
                user=shipment.user,
                datecode=new_datecode,  # <-- Link the new datecode here
                **pallet_data,
            )

        return shipment


# ... (rest of the file is the same) ...

#######


class CheckExpirySerializer(serializers.Serializer):
    flavour = serializers.PrimaryKeyRelatedField(queryset=Flavour.objects.all())
    prod_date = serializers.DateField()


# In serializers.py...

# ... (other serializers) ...

class ShipmentSearchSerializer(serializers.Serializer):
    """
    Serializer to validate the query parameters for shipment search
    by month and year.
    """
    batch = serializers.CharField(max_length=10, required=True)
    year = serializers.IntegerField(required=True, help_text="The four-digit year, e.g., 2025")
    month = serializers.IntegerField(required=True, min_value=1, max_value=12, help_text="The month number (1-12)")