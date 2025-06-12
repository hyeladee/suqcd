from traceability.models import Grade
from .models import CarbonDioxide, TitratableAcid, Brix

def compute_grade_from_values(flavour, co2_val, ta_val, brix_val):
    """
    Computes the grade and generates remarks based on lab values.
    This is the single source of truth for grading logic.

    Returns:
        A dictionary like: {"grade_obj": <Grade instance>, "remarks": "ok"}
    
    Raises:
        ValueError: If a required spec is not found for the flavour.
        Grade.DoesNotExist: If the required Grade records ('M' or 'O') are not in the database.
    """
    remarks_list = []

    # 1) CO₂ spec-range lookup
    co2_spec = CarbonDioxide.objects.filter(flavour=flavour).first()
    if not co2_spec:
        raise ValueError("No CO₂ spec found for this flavour.")
    if co2_val < co2_spec.min_value:
        remarks_list.append("carbon dioxide is low")
    elif co2_val > co2_spec.max_value:
        remarks_list.append("carbon dioxide is high")

    # 2) Titratable Acid spec-range
    ta_spec = TitratableAcid.objects.filter(flavour=flavour).first()
    if not ta_spec:
        raise ValueError("No Titratable Acid spec found for this flavour.")
    if ta_val < ta_spec.min_value:
        remarks_list.append("titratable acid is low")
    elif ta_val > ta_spec.max_value:
        remarks_list.append("titratable acid is high")

    # 3) Brix spec-range (if applicable)
    if flavour.sugar:
        if brix_val is None:
            raise ValueError("Brix value is required for this flavour.")
        brix_spec = Brix.objects.filter(flavour=flavour).first()
        if not brix_spec:
            raise ValueError("No Brix spec found for this flavour.")
        if brix_val < brix_spec.min_value:
            remarks_list.append("brix is low")
        elif brix_val > brix_spec.max_value:
            remarks_list.append("brix is high")

    # 4) Decide grade based on a descriptive code, not a brittle primary key.
    if remarks_list:
        final_remark = ", ".join(remarks_list)
        # Assumes you have a Grade with the code 'O' for "Out of Spec"
        grade_obj = Grade.objects.get(grade='O') 
    else:
        final_remark = "ok"
        # Assumes you have a Grade with the code 'M' for "Metro" (in-spec)
        grade_obj = Grade.objects.get(grade='M')

    return {"grade_obj": grade_obj, "remarks": final_remark}

