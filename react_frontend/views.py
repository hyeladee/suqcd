from django.shortcuts import render
from django.views.generic import TemplateView
from authentication.utils import GroupRequiredMixin


class ReactLandingPageView(TemplateView):
    """React-based landing page - accessible to all users"""
    template_name = "react_frontend/landing.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Welcome - 7up QC'
        return context


class ReactLoginPageView(TemplateView):
    """React-based login page"""
    template_name = "react_frontend/login.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Login - 7up QC'
        return context


class ReactSignupPageView(TemplateView):
    """React-based signup page"""
    template_name = "react_frontend/signup.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Sign Up - 7up QC'
        return context


class ReactPasswordResetPageView(TemplateView):
    """React-based password reset page"""
    template_name = "react_frontend/password_reset.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Reset Password - 7up QC'
        return context


class ReactPasswordResetConfirmPageView(TemplateView):
    """React-based password reset confirm page"""
    template_name = "react_frontend/password_reset_confirm.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Set New Password - 7up QC'
        return context


class ReactShipmentsPageView(TemplateView):
    """React-based shipments page - JWT auth handled in frontend"""
    template_name = "react_frontend/shipments.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Shipments - SUQCD React'
        return context


class ReactLaboratoryPageView(TemplateView):
    """React-based laboratory page - JWT auth handled in frontend"""
    template_name = "react_frontend/laboratory.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Laboratory - SUQCD React'
        return context


class ReactCheckGradePageView(TemplateView):
    """React-based check grade page - JWT auth handled in frontend"""
    template_name = "react_frontend/check_grade.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Check Grade - SUQCD React'
        return context