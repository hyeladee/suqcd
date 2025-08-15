from django.shortcuts import render
from django.views.generic import TemplateView
from frontend.utils import GroupRequiredMixin


class ReactShipmentsPageView(GroupRequiredMixin, TemplateView):
    """React-based shipments page - requires Traceability or Manager group"""
    template_name = "react_frontend/shipments.html"
    group_required = ["Traceability", "Manager"]

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Shipments - SUQCD React'
        return context