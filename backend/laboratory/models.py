from django.db import models
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from traceability.models import Flavour, Line, Grade #DateCode

"""
class TestsRange(models.Model):
    flavour = models.ForeignKey(
        Flavour,
        on_delete=models.PROTECT,
        help_text="Which flavour this spec-range applies to.",
    )
    min_value = models.DecimalField(
        validators=[MinValueValidator(0)],
        max_digits=5,
        decimal_places=2,
        help_text="Minimum allowed value (non-negative).",
    )
    max_value = models.DecimalField(
        validators=[MinValueValidator(0)],
        max_digits=5,
        decimal_places=2,
        help_text="Maximum allowed value (non-negative).",
    )

    class Meta:
        abstract = True

    def clean(self):
        super().clean()
        if self.min_value > self.max_value:
            raise ValidationError("Minimum value cannot exceed maximum value.")


class CarbonDioxide(TestsRange):

    def __str__(self):
        return f"{self.flavour} CO₂ range: {self.min_value}–{self.max_value}"


class TitratableAcid(TestsRange):

    def __str__(self):
        return f"{self.flavour} TA range: {self.min_value}–{self.max_value}"


class Brix(TestsRange):
    
    def __str__(self):
        return f"{self.flavour} Brix range: {self.min_value}–{self.max_value}"

"""

class Batch(models.Model):
    start_datetime = models.DateTimeField(null=True, blank=True, help_text="Batch start date and time.")
    stop_datetime = models.DateTimeField(
        null=True, blank=True, help_text="Batch stop date and time (optional)."
    )
    flavour = models.ForeignKey(
        Flavour, on_delete=models.PROTECT, help_text="Flavour for this batch."
    )
    batch_number = models.CharField(max_length=50, help_text="Batch number.")
    control_ta = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Control Titratable Acid (optional).",
    )
    control_brix = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Control Brix (optional).",
    )
    control_co2 = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
        help_text="Control CO₂ (optional).",
    )
    min_ta = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        help_text="Minimum Titratable Acid.",
        null=True, blank=True,
    )
    max_ta = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        help_text="Control Titratable Acid.",
        null=True, blank=True,
    )
    min_co2 = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        help_text="Minimum CO2.",
        null=True, blank=True,
    )
    max_co2 = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        help_text="Maximum CO2.",
        null=True, blank=True,
    )
    min_brix = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,

        help_text="Minimum Brix. (Optional)",
    )
    max_brix= models.DecimalField(
        max_digits=5,
        null=True,
        blank=True,
        decimal_places=2,
        help_text="Control Brix. (Optional)",
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_batches",
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="updated_batches",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.flavour} {self.batch_number} {self.start_datetime}"
    
    class Meta:
        ordering = ["start_datetime"]  # corrected field name
        constraints = [
            models.UniqueConstraint(
                fields=["flavour", "batch_number", "start_datetime"],
                name="unique_flavour_batch_number_date"
            )
        ]


class HourlyAnalysis(models.Model):
    batch = models.ForeignKey(
        Batch,
        on_delete=models.PROTECT,
        related_name="hourly_analysis",
        help_text="Batch this hourly analysis belongs to."
    )
    co2 = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text="Measured CO₂ (non-negative).",
        null=True, blank=True,
    )
    t_acid = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        validators=[MinValueValidator(0)],
        help_text="Measured Titratable Acid (non-negative).",
        null=True, blank=True,
    )
    brix = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        null=True,
        blank=True,
        validators=[MinValueValidator(0)],
        help_text="Measured Brix (non-negative). Required if flavour.sugar=True.",
    )
    grade = models.ForeignKey(
        Grade,
        on_delete=models.PROTECT,
        help_text="Final grade assigned (pk=1 if all within spec, pk=2 otherwise).",
    )
    # datecode = models.OneToOneField(
    #     DateCode,
    #     on_delete=models.PROTECT,
    #     help_text="The DateCode under which this lab log falls.",
    # )
    # DATECODE INFORMATION #
    ########################################
    bb_date = models.DateField()
    # batch_number = models.CharField(max_length=10)
    # batch = models.ForeignKey(
    #     Batch,
    #     on_delete=models.SET_NULL,
    #     null=True,
    #     blank=True,
    #     related_name="datecodes"
    # )
    prod_date = models.DateField()
    line = models.ForeignKey(Line, on_delete=models.PROTECT)
    prod_time = models.TimeField()
    ########################################

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_hourly_analysis"
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="updated_hourly_analysis"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        date_str = f"{self.prod_date} {self.prod_time}"
        return f"{self.batch.flavour} {self.batch.batch_number} {date_str}"
    
    class Meta:
        ordering = ["prod_date", "prod_time"]


