from django.shortcuts import render
from django.views.generic import TemplateView
from django.contrib.auth.mixins import LoginRequiredMixin
from django.urls import reverse_lazy
from authentication.utils import GroupRequiredMixin

# Create your views here.
"""
class LandingPageView(TemplateView):
    template_name = 'landing_page.html'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        user_groups = set(self.request.user.groups.values_list('name', flat=True))
        group_flags = ['Manager', 'Traceability', 'Laboratory']
        context.update({f'is_{g.lower()}': g in user_groups for g in group_flags})
        return context

"""


class LandingPageView(TemplateView):
    template_name = "landing_page.html"


class AdminDashboardPageView(GroupRequiredMixin, TemplateView):
    template_name = "frontend/admin_dashboard.html"
    group_required = ["Manager"]


class ShipmentPageView(GroupRequiredMixin, TemplateView):
    template_name = "frontend/shipments.html"
    group_required = ["Traceability", "Manager"]


class LaboratoryPageView(GroupRequiredMixin, TemplateView):
    template_name = "frontend/laboratory.html"
    group_required = ["Laboratory", "Manager"]


class SearchGradePageView(LoginRequiredMixin, TemplateView):
    template_name = "frontend/search_grade.html"


class SearchByBatchPageView(LoginRequiredMixin, TemplateView):
    template_name = "frontend/search_batch.html"
    group_required = ["Manager"]


# Add this new function to your views.py
def test_500_error_view(request):
    """
    This view deliberately raises an exception to test the custom 500 error page.
    """
    raise Exception("This is a deliberate test to trigger a 500 error.")


"""
class AdminView(GroupRequiredMixin, TemplateView):
    template_name = 'admin_page.html'
    group_required = 'Admin'

class VendorView(GroupRequiredMixin, TemplateView):
    template_name = 'vendor_page.html'
    group_required = 'Vendor'
    permission_mode = 'redirect'
    redirect_url = reverse_lazy('auth:login')  # redirects to your login URL
"""
