# utils.py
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
