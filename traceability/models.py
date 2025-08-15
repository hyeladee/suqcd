from django.db import models
from django.conf import settings
#from laboratory.models import Batch

# --- These models are unchanged and correct ---
class TruckType(models.Model):
    type = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.type

    class Meta:
        ordering = ["type"]


class Container(models.Model):
    container = models.CharField(max_length=3, unique=True)
    name = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return f"{self.container}"
    
    class Meta:
        ordering = ["container"]


class Size(models.Model):
    size = models.PositiveSmallIntegerField()
    unit = models.CharField(max_length=2, blank=True)

    def __str__(self):
        return f"{self.size}{self.unit}"

    class Meta:
        ordering = ["size"]


class Flavour(models.Model):
    flavour = models.CharField(max_length=20)
    full_name = models.CharField(max_length=200)
    container = models.ForeignKey(Container, on_delete=models.PROTECT)
    size = models.ForeignKey(Size, on_delete=models.PROTECT)
    sugar = models.BooleanField()

    def __str__(self):
        return f"{self.flavour} {self.size} {self.container}"

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["flavour", "size", "container"],
                name="unique_flavour_size_container",
            )
        ]
        ordering = ["flavour", "size", "container"]


class Line(models.Model):
    line = models.CharField(max_length=1, unique=True)
    name = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return self.line

    class Meta:
        ordering = ["line"]


class Grade(models.Model):
    grade = models.CharField(max_length=1, unique=True)
    name = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return self.grade

    class Meta:
        ordering = ["id"]


class State(models.Model):
    state = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return self.state

    class Meta:
        ordering = ["state"]

class Shipment(models.Model):
    loading_date = models.DateField()
    truck_number = models.CharField(max_length=50)
    dealer = models.CharField(max_length=200)
    destination = models.CharField(max_length=200)
    state = models.ForeignKey(State, on_delete=models.PROTECT)
    truck_type = models.ForeignKey(TruckType, on_delete=models.PROTECT)
    remarks = models.TextField(blank=True)
    pallet_quantity = models.PositiveSmallIntegerField()
    grade = models.ForeignKey(Grade, on_delete=models.PROTECT)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_shipment"
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="updated_shipment"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.truck_number} - {self.loading_date}- {self.dealer}"

    class Meta:
        ordering = ["loading_date", "truck_number", "dealer"]


# class DateCode(models.Model):
#     """Defines a DateCode, which can exist independently."""

#     bb_date = models.DateField()
#     batch_number = models.CharField(max_length=10)
#     batch = models.ForeignKey(
#         Batch,
#         on_delete=models.SET_NULL,
#         null=True,
#         blank=True,
#         related_name="datecodes"
#     )
#     prod_date = models.DateField()
#     line = models.ForeignKey(Line, on_delete=models.PROTECT)
#     prod_time = models.TimeField()
#     # The 'pallet' field is REMOVED from here.

#     def __str__(self):
#         return f"{self.batch_number} {self.prod_date} {self.line} {self.prod_time}"


class Pallet(models.Model):
    shipment = models.ForeignKey(
        Shipment, related_name="pallets", on_delete=models.CASCADE
    )
    pallet_number = models.CharField(max_length=5, blank=True, null=True)
    flavour = models.ForeignKey(Flavour, on_delete=models.PROTECT)
    grade = models.ForeignKey(Grade, on_delete=models.PROTECT)
    # datecode = models.OneToOneField(DateCode, on_delete=models.PROTECT)
    
    # DATECODE INFORMATION #
    ########################################
    bb_date = models.DateField()
    batch_number = models.CharField(max_length=10)
    batch = models.ForeignKey(
        'laboratory.Batch',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="pallets"
    )
    prod_date = models.DateField()
    line = models.ForeignKey(Line, on_delete=models.PROTECT)
    prod_time = models.TimeField()
    ########################################

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_pallet"
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="updated_pallet"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.flavour} pallet in {self.shipment}"
    
    class Meta:
        ordering = ["flavour", "created_at"]

