from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.contrib.auth.forms import UserChangeForm, UserCreationForm
from .models import CustomUser


class CustomUserAdmin(UserAdmin):
    model = CustomUser
    add_form = UserCreationForm
    form = UserChangeForm
    list_display = ["username", "email", "is_staff", "is_active"]
    list_filter = ["is_staff", "is_active"]
    fieldsets = UserAdmin.fieldsets  # reuse default field layout
    """
    fieldsets = UserAdmin.fieldsets + (
      (None, {'fields': ('bio', 'profile_picture')}),
    )
    """
    add_fieldsets = UserAdmin.add_fieldsets  # reuse default add form layout
    search_fields = ["username", "email"]
    ordering = ["username"]


admin.site.register(CustomUser, CustomUserAdmin)
