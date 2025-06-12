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
        help_text="Which flavour this spec-range applies to."
    )
    min_value = models.SmallIntegerField(
        validators=[MinValueValidator(0)],
        help_text="Minimum allowed value (non-negative)."
    )
    max_value = models.SmallIntegerField(
        validators=[MinValueValidator(0)],
        help_text="Maximum allowed value (non-negative)."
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
class LabLog(models.Model):
    """
    A LabLog ties a Flavour + DateCode to three test-values (co2, t_acid, brix),
    plus the final Grade that was computed, the user who recorded it, and a timestamp.
    """
    flavour = models.ForeignKey(
        Flavour,
        on_delete=models.PROTECT,
        help_text="Which flavour was tested."
    )
    datecode = models.OneToOneField(
        DateCode,
        on_delete=models.PROTECT,
        help_text="The DateCode under which this lab log falls."
    )

    co2 = models.SmallIntegerField(
        validators=[MinValueValidator(0)],
        help_text="Measured CO₂ (non-negative)."
    )
    t_acid = models.SmallIntegerField(
        validators=[MinValueValidator(0)],
        help_text="Measured Titratable Acid (non-negative)."
    )
    brix = models.SmallIntegerField(
        validators=[MinValueValidator(0)],
        help_text="Measured Brix (non-negative). Required if flavour.sugar=True."
    )

    grade = models.ForeignKey(
        Grade,
        on_delete=models.PROTECT,
        help_text="Final grade assigned (pk=1 if all within spec, pk=2 otherwise)."
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        help_text="User who recorded this lab log."
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        help_text="When this lab log was recorded."
    )

    def __str__(self):
        date_str = f"{self.datecode.prod_date} {self.datecode.prod_time}"
        return f"LabLog #{self.id} – {self.flavour.flavour} @ {date_str}"