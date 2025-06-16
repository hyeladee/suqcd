from django.db import models
from django.conf import settings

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


class Size(models.Model):
    size = models.PositiveSmallIntegerField()
    unit = models.CharField(max_length=10, blank=True)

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
                fields=["flavour", "container", "size"],
                name="unique_flavour_container_size",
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


class Shipment(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    truck_number = models.CharField(max_length=50)
    destination = models.CharField(max_length=200)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    type = models.ForeignKey(TruckType, on_delete=models.PROTECT)
    remarks = models.TextField(blank=True)
    pallet_quantity = models.PositiveSmallIntegerField()
    grade = models.ForeignKey(Grade, on_delete=models.PROTECT)

    def __str__(self):
        return f"{self.truck_number} - {self.created_at.date()}"

    class Meta:
        ordering = ["created_at", "truck_number"]


# --- DEFINITIVE MODELS FOR PALLET AND DATECODE ---


class DateCode(models.Model):
    """Defines a DateCode, which can exist independently."""

    bb_date = models.DateField()
    batch = models.CharField(max_length=10)
    prod_date = models.DateField()
    line = models.ForeignKey(Line, on_delete=models.PROTECT)
    prod_time = models.TimeField()
    # The 'pallet' field is REMOVED from here.

    def __str__(self):
        return f"{self.batch} {self.prod_date} {self.prod_time}"


class Pallet(models.Model):
    """Defines a Pallet, which MUST have one and only one DateCode."""

    created_at = models.DateTimeField(auto_now_add=True)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT)
    shipment = models.ForeignKey(
        Shipment, related_name="pallets", on_delete=models.CASCADE
    )
    flavour = models.ForeignKey(Flavour, on_delete=models.PROTECT)
    grade = models.ForeignKey(Grade, on_delete=models.PROTECT)

    # The relationship now lives here, as you specified.
    datecode = models.OneToOneField(DateCode, on_delete=models.PROTECT)

    def __str__(self):
        return f"{self.flavour} pallet in {self.shipment} shipment"
