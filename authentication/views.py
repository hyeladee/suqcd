from django.shortcuts import render
from django.urls import reverse_lazy
from django.views.generic import CreateView
from django.contrib.auth import logout
from django.contrib.auth.views import PasswordResetView, PasswordResetConfirmView
from django.contrib import messages
from django.template.loader import render_to_string
from django.core.mail import EmailMultiAlternatives
from django.conf import settings
from .forms import CustomPasswordResetForm, CustomSetPasswordForm, SignupForm


class SignupView(CreateView):
    form_class = SignupForm
    template_name = "registration/signup.html"
    success_url = reverse_lazy("auth:login")

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context["title"] = "Sign Up - 7up QC"
        return context
    
    def form_valid(self, form):
        response = super().form_valid(form)
        user = form.instance
        
        # Prepare context for email
        login_url = self.request.build_absolute_uri(reverse_lazy('auth:login'))
        context = {
            'user': user,
            'login_url': login_url,
        }
        
        # Render email templates
        text_content = render_to_string('registration/registration_success_email.txt', context)
        html_content = render_to_string('registration/registration_success_email.html', context)
        
        # Create email
        subject = 'Welcome to 7up QC Platform'
        from_email = settings.DEFAULT_FROM_EMAIL
        to_email = user.email
        
        # Send email with both HTML and text versions
        msg = EmailMultiAlternatives(subject, text_content, from_email, [to_email])
        msg.attach_alternative(html_content, "text/html")
        msg.send()
        
        messages.success(self.request, 'Your account has been created successfully. Please check your email.')
        return response


# ---- Add this new function ----
def logout_view(request):
    """
    Logs the user out and then renders the logged-out page.
    This view accepts GET requests, making it suitable for redirects
    (e.g., from the admin logout page).
    """
    logout(request)
    return render(request, "registration/logout.html")


class CustomPasswordResetView(PasswordResetView):
    form_class = CustomPasswordResetForm
    template_name = "registration/password_reset_form.html"
    email_template_name = "registration/password_reset_email.txt"
    html_email_template_name = "registration/password_reset_email.html"
    subject_template_name = "registration/password_reset_subject.txt"
    success_url = reverse_lazy("auth:password_reset_done")

    def form_valid(self, form):
        messages.success(self.request, "Password reset email has been sent.")
        return super().form_valid(form)


class CustomPasswordResetConfirmView(PasswordResetConfirmView):
    form_class = CustomSetPasswordForm
    template_name = "registration/password_reset_confirm.html"
    success_url = reverse_lazy("auth:password_reset_complete")

    def form_valid(self, form):
        messages.success(self.request, "Your password has been reset successfully.")
        return super().form_valid(form)
