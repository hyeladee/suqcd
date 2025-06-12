from django.shortcuts import render
from django.views.generic import TemplateView
from django.contrib.auth.mixins import LoginRequiredMixin

# Create your views here.
class LandingPageView(TemplateView):
    template_name = 'landing_page.html'

class ShipmentPageView(LoginRequiredMixin, TemplateView):
    template_name = 'frontend/shipments.html'

class LaboratoryPageView(LoginRequiredMixin, TemplateView):
    template_name = 'frontend/laboratory.html'