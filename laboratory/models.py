from django.db import models
from django.core.validators import MinValueValidator
from django.conf import settings

# Import existing models from Traceability
from traceability.models import Flavour, Line, DateCode, Grade


#
# ──────────────────────────────────────────────────────────────────────────────
# 1) Abstract base class for any “min/max” test-range model
# ──────────────────────────────────────────────────────────────────────────────
#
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


#
# ──────────────────────────────────────────────────────────────────────────────
# 2) Concrete spec-range models
# ──────────────────────────────────────────────────────────────────────────────
#
class CarbonDioxide(TestsRange):
    """
    CO₂ spec range (e.g., ppm). One record per Flavour.
    """

    def __str__(self):
        return f"{self.flavour.flavour} CO₂ range: {self.min_value}–{self.max_value}"


class TitratableAcid(TestsRange):
    """
    Titratable Acid spec range (e.g., % or g/L). One record per Flavour.
    """

    def __str__(self):
        return f"{self.flavour.flavour} TA range: {self.min_value}–{self.max_value}"


class Brix(TestsRange):
    """
    Brix spec range (°Bx). Used only if flavour.sugar == True. One record per Flavour.
    """

    def __str__(self):
        return f"{self.flavour.flavour} Brix range: {self.min_value}–{self.max_value}"


#
# ──────────────────────────────────────────────────────────────────────────────
# 3) LabLog: stores a single lab test instance + computed Grade + user + timestamp
# ──────────────────────────────────────────────────────────────────────────────
#

# ──────────────────────────────────────────────────────────────────────────────
# 4) Batch model: groups LabLogs by batch, with control data and metadata
# ──────────────────────────────────────────────────────────────────────────────
class Batch(models.Model):
    """
    Represents a batch of lab tests, with control data and metadata.
    """
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        help_text="User who created this batch."
    )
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
    created_at = models.DateTimeField(auto_now_add=True, help_text="When this batch was created.")

    def __str__(self):
        return f"Batch {self.batch_number} ({self.flavour.flavour}) by {self.user}" 


# Update LabLog to reference Batch (many LabLog to one Batch)
class LabLog(models.Model):
    """
    A LabLog ties a Flavour + DateCode to three test-values (co2, t_acid, brix),
    plus the final Grade that was computed, the user who recorded it, and a timestamp.
    Now references Batch (many LabLog to one Batch).
    """
    batch = models.ForeignKey(
        Batch,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="lablogs",
        help_text="Batch this lab log belongs to."
    )
    flavour = models.ForeignKey(
        Flavour, on_delete=models.PROTECT, help_text="Which flavour was tested."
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
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        help_text="User who recorded this lab log.",
    )
    created_at = models.DateTimeField(
        auto_now_add=True, help_text="When this lab log was recorded."
    )
    def __str__(self):
        date_str = f"{self.datecode.prod_date} {self.datecode.prod_time}"
        return f"LabLog #{self.id} – {self.flavour.flavour} @ {date_str}"


