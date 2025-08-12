from django.db import models
from django.core.validators import MinValueValidator
from django.conf import settings
from traceability.models import Flavour, Line, DateCode, Grade


class TestsRange(models.Model):
    flavour = models.ForeignKey(
        Flavour,
        on_delete=models.PROTECT,
        help_text="Which flavour this spec-range applies to.",
    )
    min_value = models.SmallIntegerField(
        validators=[MinValueValidator(0)],
        help_text="Minimum allowed value (non-negative).",
    )
    max_value = models.SmallIntegerField(
        validators=[MinValueValidator(0)],
        help_text="Maximum allowed value (non-negative).",
    )

    class Meta:
        abstract = True

    def clean(self):
        super().clean()
        if self.min_value > self.max_value:
            raise models.ValidationError("Minimum value cannot exceed maximum value.")


class CarbonDioxide(TestsRange):

    def __str__(self):
        return f"{self.flavour} CO₂ range: {self.min_value}–{self.max_value}"


class TitratableAcid(TestsRange):

    def __str__(self):
        return f"{self.flavour} TA range: {self.min_value}–{self.max_value}"


class Brix(TestsRange):
    
    def __str__(self):
        return f"{self.flavour} Brix range: {self.min_value}–{self.max_value}"


class Batch(models.Model):
    start_time = models.DateTimeField(help_text="Batch start time.")
    stop_time = models.DateTimeField(null=True, blank=True, help_text="Batch stop time (optional).")
    flavour = models.ForeignKey(
        Flavour,
        on_delete=models.PROTECT,
        help_text="Flavour for this batch."
    )
    batch_number = models.CharField(max_length=50, help_text="Batch number.")
    control_ta = models.FloatField(null=True, blank=True, help_text="Control Titratable Acid (optional).")
    control_brix = models.FloatField(null=True, blank=True, help_text="Control Brix (optional).")
    control_co2 = models.FloatField(null=True, blank=True, help_text="Control CO₂ (optional).")
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_batch"
    )
    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="updated_batch"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.flavour} {self.batch_number} {self.start_time}"
    
    class Meta:
        ordering = ["start_time"]


class HourlyAnalysis(models.Model):
    batch = models.ForeignKey(
        Batch,
        on_delete=models.PROTECT,
        related_name="hourly_analysis",
        help_text="Batch this hourly analysis belongs to."
    )
    datecode = models.OneToOneField(
        DateCode,
        on_delete=models.PROTECT,
        help_text="The DateCode under which this lab log falls.",
    )
    co2 = models.SmallIntegerField(
        validators=[MinValueValidator(0)], help_text="Measured CO₂ (non-negative)."
    )
    t_acid = models.SmallIntegerField(
        validators=[MinValueValidator(0)],
        help_text="Measured Titratable Acid (non-negative).",
    )
    brix = models.SmallIntegerField(
        validators=[MinValueValidator(0)],
        help_text="Measured Brix (non-negative). Required if flavour.sugar=True.",
    )
    grade = models.ForeignKey(
        Grade,
        on_delete=models.PROTECT,
        help_text="Final grade assigned (pk=1 if all within spec, pk=2 otherwise).",
    )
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
        date_str = f"{self.datecode.prod_date} {self.datecode.prod_time}"
        return f"{self.flavour} {self.batch_number} @ {date_str}"
    
    class Meta:
        ordering = ["datecode.prod_date", "datecode.prod_time]


