from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.tokens import PasswordResetTokenGenerator
from django.contrib.sites.shortcuts import get_current_site
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.conf import settings
from django.db import IntegrityError
from .forms import SignupForm

User = get_user_model()


def get_user_display_name(user):
    """
    Get user display name with first name fallback to username, capitalized
    """
    if not user:
        return ''
    
    display_name = ''
    if user.first_name and user.first_name.strip():
        display_name = user.first_name.strip()
    elif user.username:
        display_name = user.username
    
    # Capitalize first letter
    if display_name:
        return display_name[0].upper() + display_name[1:].lower()
    
    return ''


@api_view(['POST'])
@permission_classes([AllowAny])
def login_api(request):
    """
    API endpoint for user login using JWT tokens
    """
    username = request.data.get('username')
    password = request.data.get('password')
    
    if not username or not password:
        return Response({
            'error': 'Please enter both username and password'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    user = authenticate(username=username, password=password)
    
    if user:
        refresh = RefreshToken.for_user(user)
        user_groups = list(user.groups.values_list('name', flat=True))
        
        return Response({
            'access': str(refresh.access_token),
            'refresh': str(refresh),
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'groups': user_groups,
                'is_manager': 'Manager' in user_groups,
                'is_laboratory': 'Laboratory' in user_groups,
                'is_traceability': 'Traceability' in user_groups,
            }
        })
    else:
        return Response({
            'error': 'Invalid username or password. Please check your credentials and try again.'
        }, status=status.HTTP_401_UNAUTHORIZED)


@api_view(['POST'])
@permission_classes([AllowAny])
def signup_api(request):
    """
    API endpoint for user registration
    """
    form = SignupForm(request.data)
    
    if form.is_valid():
        try:
            user = form.save()
            refresh = RefreshToken.for_user(user)
            user_groups = list(user.groups.values_list('name', flat=True))
            
            # Send welcome email
            try:
                from django.core.mail import send_mail
                display_name = get_user_display_name(user)
                subject = '7up QC - Welcome to Your Account'
                message = f"""
Hello {display_name},

Welcome to 7up QC! Your account has been successfully created.

Account Details:
- Username: {user.username}
- Email: {user.email}

You can now log in and start using the quality control system.

Best regards,
7up QC Team
                """
                
                # Send email through Django's email backend (console in DEBUG mode, SMTP in production)
                send_mail(
                    subject,
                    message,
                    settings.DEFAULT_FROM_EMAIL or 'noreply@7upqc.com',
                    [user.email],
                    fail_silently=True,
                )
                
                # Also log for development debugging
                if settings.DEBUG:
                    print(f"Welcome email sent for {user.username}")
            except Exception as e:
                print(f"Welcome email error: {e}")
                # Don't fail the signup if email fails
                pass
            
            return Response({
                'message': 'Account created successfully',
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': {
                    'id': user.id,
                    'username': user.username,
                    'email': user.email,
                    'first_name': user.first_name,
                    'last_name': user.last_name,
                    'groups': user_groups,
                    'is_manager': 'Manager' in user_groups,
                    'is_laboratory': 'Laboratory' in user_groups,
                    'is_traceability': 'Traceability' in user_groups,
                }
            }, status=status.HTTP_201_CREATED)
        except IntegrityError:
            return Response({
                'error': 'Username already exists'
            }, status=status.HTTP_400_BAD_REQUEST)
    else:
        # Convert form errors to user-friendly messages
        user_friendly_errors = []
        for field, errors in form.errors.items():
            for error in errors:
                if field == 'username':
                    if 'already exists' in error.lower():
                        user_friendly_errors.append('Username is already taken. Please choose a different one.')
                    elif 'required' in error.lower():
                        user_friendly_errors.append('Username is required.')
                    else:
                        user_friendly_errors.append(f'Username: {error}')
                elif field == 'email':
                    if 'already exists' in error.lower():
                        user_friendly_errors.append('Email address is already registered. Please use a different email.')
                    elif 'required' in error.lower():
                        user_friendly_errors.append('Email address is required.')
                    elif 'invalid' in error.lower():
                        user_friendly_errors.append('Please enter a valid email address.')
                    else:
                        user_friendly_errors.append(f'Email: {error}')
                elif field == 'password1':
                    if 'too short' in error.lower():
                        user_friendly_errors.append('Password must be at least 8 characters long.')
                    elif 'too common' in error.lower():
                        user_friendly_errors.append('Password is too common. Please choose a more secure password.')
                    elif 'numeric' in error.lower():
                        user_friendly_errors.append('Password cannot be entirely numeric.')
                    elif 'similar' in error.lower():
                        user_friendly_errors.append('Password is too similar to your username. Please choose a different password.')
                    else:
                        user_friendly_errors.append(f'Password: {error}')
                elif field == 'password2':
                    if 'match' in error.lower():
                        user_friendly_errors.append('Passwords do not match. Please make sure both passwords are identical.')
                    else:
                        user_friendly_errors.append(f'Password confirmation: {error}')
                else:
                    user_friendly_errors.append(f'{field.replace("_", " ").title()}: {error}')
        
        error_message = user_friendly_errors[0] if user_friendly_errors else 'Please check your input and try again.'
        
        return Response({
            'error': error_message
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_profile_api(request):
    """
    API endpoint to get current user profile with groups
    """
    user = request.user
    user_groups = list(user.groups.values_list('name', flat=True))
    
    return Response({
        'user': {
            'id': user.id,
            'username': user.username,
            'email': user.email,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'groups': user_groups,
            'is_manager': 'Manager' in user_groups,
            'is_laboratory': 'Laboratory' in user_groups,
            'is_traceability': 'Traceability' in user_groups,
        }
    })


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout_api(request):
    """
    API endpoint for user logout (blacklist refresh token)
    """
    try:
        refresh_token = request.data.get('refresh')
        if refresh_token:
            token = RefreshToken(refresh_token)
            token.blacklist()
        return Response({'message': 'Logged out successfully'})
    except Exception:
        return Response({'message': 'Logged out successfully'})


@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset_request_api(request):
    """
    API endpoint to request password reset
    """
    email = request.data.get('email')
    
    if not email:
        return Response({
            'error': 'Please enter your email address'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        # Return success even if email doesn't exist for security
        return Response({
            'message': 'If an account with this email exists, you will receive password reset instructions.'
        })
    
    # Generate token
    token_generator = PasswordResetTokenGenerator()
    token = token_generator.make_token(user)
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    
    # Create reset URL
    current_site = get_current_site(request)
    reset_url = f"http://{current_site.domain}/react/password-reset/confirm/{uid}/{token}/"
    
    # Send email (simplified for development)
    display_name = get_user_display_name(user)
    subject = '7up QC - Password Reset Request'
    message = f"""
    Hello {display_name},
    
    You have requested a password reset for your 7up QC account.
    
    Please click the link below to reset your password:
    {reset_url}
    
    If you did not request this reset, please ignore this email.
    
    Best regards,
    7up QC Team
    """
    
    try:
        from django.core.mail import send_mail
        # Send email through Django's email backend (console in DEBUG mode, SMTP in production)
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL or 'noreply@7upqc.com',
            [user.email],
            fail_silently=True,
        )
        
        # Also log the reset URL for development debugging
        if settings.DEBUG:
            print(f"Password reset URL for {user.username}: {reset_url}")
    except Exception as e:
        print(f"Password reset email error: {e}")
        # Don't fail the request, just log the error
        pass
    
    return Response({
        'message': 'If an account with this email exists, you will receive password reset instructions.'
    })


@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset_confirm_api(request):
    """
    API endpoint to confirm password reset
    """
    uid = request.data.get('uid')
    token = request.data.get('token')
    new_password = request.data.get('password')
    
    if not all([uid, token, new_password]):
        return Response({
            'error': 'Missing required fields'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    if len(new_password) < 8:
        return Response({
            'error': 'Password must be at least 8 characters long'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    try:
        user_id = force_str(urlsafe_base64_decode(uid))
        user = User.objects.get(pk=user_id)
    except (TypeError, ValueError, OverflowError, User.DoesNotExist):
        return Response({
            'error': 'Invalid reset link'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    token_generator = PasswordResetTokenGenerator()
    if not token_generator.check_token(user, token):
        return Response({
            'error': 'Invalid or expired reset link'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Reset password
    user.set_password(new_password)
    user.save()
    
    return Response({
        'message': 'Password reset successfully. You can now log in with your new password.'
    })