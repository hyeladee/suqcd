from django.shortcuts import render
from django.views.generic import TemplateView
from django.http import JsonResponse
from authentication.utils import GroupRequiredMixin, get_user_role_flags


class ReactCdnLandingPageView(TemplateView):
    """React-based CDN landing page - accessible to all users"""
    template_name = "react_cdn/landing.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Welcome - 7up QC CDN'
        return context


class ReactCdnLoginPageView(TemplateView):
    """React-based CDN login page"""
    template_name = "react_cdn/login.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Login - 7up QC CDN'
        return context


class ReactCdnSignupPageView(TemplateView):
    """React-based CDN signup page"""
    template_name = "react_cdn/signup.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Sign Up - 7up QC CDN'
        return context


class ReactCdnPasswordResetPageView(TemplateView):
    """React-based CDN password reset page"""
    template_name = "react_cdn/password_reset.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Reset Password - 7up QC CDN'
        return context


class ReactCdnPasswordResetConfirmPageView(TemplateView):
    """React-based CDN password reset confirm page"""
    template_name = "react_cdn/password_reset_confirm.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Set New Password - 7up QC CDN'
        return context


class ReactCdnShipmentsPageView(TemplateView):
    """React-based CDN shipments page - JWT auth handled in frontend"""
    template_name = "react_cdn/shipments.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Shipments - SUQCD React CDN'
        return context


class ReactCdnLaboratoryPageView(TemplateView):
    """React-based CDN laboratory page - JWT auth handled in frontend"""
    template_name = "react_cdn/laboratory.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Laboratory - SUQCD React CDN'
        return context


class ReactCdnCheckGradePageView(TemplateView):
    """React-based CDN check grade page - JWT auth handled in frontend"""
    template_name = "react_cdn/check_grade.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['title'] = 'Check Grade - SUQCD React CDN'
        return context


def debug_user_data(request):
    """
    Debug endpoint to see user data for CDN react frontend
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
        'frontend': 'cdn_react'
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