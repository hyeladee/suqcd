from django.shortcuts import render
from django.views.generic import TemplateView
from django.http import JsonResponse
from authentication.utils import GroupRequiredMixin, get_user_role_flags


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


def debug_user_data(request):
    """
    Debug endpoint to see user data for main react frontend
    """
    # Debug information
    debug_info = {
        'path': request.path,
        'method': request.method,
        'user_is_authenticated': request.user.is_authenticated,
        'user_id': getattr(request.user, 'id', None),
        'user_username': getattr(request.user, 'username', None),
        'session_key': request.session.session_key,
        'session_items': dict(request.session.items()) if hasattr(request.session, 'items') else {},
        'cookies': dict(request.COOKIES),
        'frontend': 'main_react'
    }
    
    if request.user.is_authenticated:
        user_groups = list(request.user.groups.values_list('name', flat=True))
        role_flags = get_user_role_flags(request.user)
        
        user_data = {
            'id': request.user.id,
            'username': request.user.username,
            'email': request.user.email,
            'first_name': request.user.first_name,
            'last_name': request.user.last_name,
            'groups': user_groups,
            **role_flags,
        }
        
        return JsonResponse({
            'authenticated': True,
            'user_data': user_data,
            'available_groups': ['Manager', 'Laboratory', 'Traceability'],
            'debug': debug_info
        })
    else:
        return JsonResponse({
            'authenticated': False,
            'user_data': {},
            'message': 'User not authenticated',
            'debug': debug_info
        })