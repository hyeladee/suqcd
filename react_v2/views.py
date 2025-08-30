from django.shortcuts import render
from django.views.generic import TemplateView
from django.http import JsonResponse
from authentication.utils import GroupRequiredMixin, get_user_role_flags


class ReactV2LandingPageView(TemplateView):
    """React v2 landing page - accessible to all users"""
    template_name = "react_v2/pages/landing.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Welcome - 7up QC v2'
        return context


class ReactV2LoginPageView(TemplateView):
    """React v2 login page"""
    template_name = "react_v2/pages/login.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Login - 7up QC v2'
        return context


class ReactV2SignupPageView(TemplateView):
    """React v2 signup page"""
    template_name = "react_v2/pages/signup.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Sign Up - 7up QC v2'
        return context


class ReactV2PasswordResetPageView(TemplateView):
    """React v2 password reset page"""
    template_name = "react_v2/pages/password_reset.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Reset Password - 7up QC v2'
        return context


class ReactV2PasswordResetConfirmPageView(TemplateView):
    """React v2 password reset confirm page"""
    template_name = "react_v2/pages/password_reset_confirm.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Set New Password - 7up QC v2'
        return context


class ReactV2ShipmentsPageView(TemplateView):
    """React v2 shipments page - JWT auth handled in frontend"""
    template_name = "react_v2/pages/shipments.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Shipments - SUQCD v2'
        return context


class ReactV2LaboratoryPageView(TemplateView):
    """React v2 laboratory page - JWT auth handled in frontend"""
    template_name = "react_v2/pages/laboratory.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Laboratory - SUQCD v2'
        return context


class ReactV2CheckGradePageView(TemplateView):
    """React v2 check grade page - JWT auth handled in frontend"""
    template_name = "react_v2/pages/check_grade.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Check Grade - SUQCD v2'
        return context
