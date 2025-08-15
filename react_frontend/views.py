from django.shortcuts import render
from django.views.generic import TemplateView
from django.contrib.auth.mixins import LoginRequiredMixin
from frontend.utils import GroupRequiredMixin


class ReactLandingPageView(TemplateView):
    """React-based landing page - accessible to all users"""
    template_name = "react_frontend/landing.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Dashboard - 7up QC React'
        return context


class ReactShipmentsPageView(GroupRequiredMixin, TemplateView):
    """React-based shipments page - requires Traceability or Manager group"""
    template_name = "react_frontend/shipments.html"
    group_required = ["Traceability", "Manager"]

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Shipments - 7up QC React'
        return context


class ReactLaboratoryPageView(GroupRequiredMixin, TemplateView):
    """React-based laboratory page - requires Laboratory or Manager group"""
    template_name = "react_frontend/laboratory.html"
    group_required = ["Laboratory", "Manager"]

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Laboratory - 7up QC React'
        return context
