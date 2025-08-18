# authentication/utils.py
from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin
from django.core.exceptions import PermissionDenied
from django.shortcuts import redirect


class GroupRequiredMixin(LoginRequiredMixin, UserPassesTestMixin):
    """
    Mixin to restrict access to users in a specific group or groups.
    Usage:
        class MyView(GroupRequiredMixin, TemplateView):
            group_required = 'Manager'  # or ['Manager', 'Vendor']
    """

    group_required = None  # string or list/tuple of group names
    permission_mode = "deny"  # 'deny' or 'redirect'
    redirect_url = "/unauthorized/"  # where to send users if redirecting

    def test_func(self):
        user = self.request.user
        if not self.group_required:
            return False  # No group specified = deny all
        if isinstance(self.group_required, (list, tuple)):
            return user.groups.filter(name__in=self.group_required).exists()
        return user.groups.filter(name=self.group_required).exists()

    def handle_no_permission(self):
        if self.permission_mode == "redirect":
            return redirect(self.redirect_url)
        raise PermissionDenied("You do not have access to this page.")


def get_user_display_name(user):
    """
    Get user display name with first name fallback to username, capitalized.
    Used by both Django templates and API responses.
    """
    if not user:
        return ''
    
    display_name = ''
    if user.first_name and user.first_name.strip():
        display_name = user.first_name.strip()
    elif user.username:
        display_name = user.username
    
    # Capitalize first letter
    if display_name:
        return display_name[0].upper() + display_name[1:].lower()
    
    return ''


def get_user_role_flags(user):
    """
    Get user role flags as a dictionary.
    Used by API responses and can be reused elsewhere.
    """
    if not user or not user.is_authenticated:
        return {
            'is_manager': False,
            'is_traceability': False,
            'is_laboratory': False,
        }
    
    user_groups = list(user.groups.values_list('name', flat=True))
    return {
        'is_manager': 'Manager' in user_groups,
        'is_laboratory': 'Laboratory' in user_groups,
        'is_traceability': 'Traceability' in user_groups,
    }