def user_groups_processor(request):
    """
    Context processor to add user group flags to all templates.
    Provides is_manager, is_traceability, and is_laboratory flags.
    """
    # Start with default flags
    context = {
        "is_manager": False,
        "is_traceability": False,
        "is_laboratory": False,
    }

    # Only check groups if the user is authenticated
    if request.user.is_authenticated:
        user_groups = set(request.user.groups.values_list("name", flat=True))
        context["is_manager"] = "Manager" in user_groups
        context["is_traceability"] = "Traceability" in user_groups
        context["is_laboratory"] = "Laboratory" in user_groups

    return context