from rest_framework.permissions import BasePermission


class LaboratoryOrManagerPermission(BasePermission):
    """
    Permission that allows access to users in Laboratory or Manager groups.
    Used for laboratory-related API endpoints (batch, hourly analysis).
    """
    
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        user_groups = set(request.user.groups.values_list('name', flat=True))
        return 'Laboratory' in user_groups or 'Manager' in user_groups


class TraceabilityOrManagerPermission(BasePermission):
    """
    Permission that allows access to users in Traceability or Manager groups.
    Used for traceability-related API endpoints (shipments, pallets).
    """
    
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        user_groups = set(request.user.groups.values_list('name', flat=True))
        return 'Traceability' in user_groups or 'Manager' in user_groups