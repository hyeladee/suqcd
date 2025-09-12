from django.contrib import admin
from .models import (
    Pallet,
    Shipment,
    Line,
    Grade,
    Flavour,
    TruckType,
    Container,
    Size,
    State
    #DateCode,
)

admin.site.register(Pallet)
admin.site.register(Shipment)
admin.site.register(Line)
admin.site.register(Grade)
admin.site.register(Flavour)
admin.site.register(TruckType)
admin.site.register(Container)
admin.site.register(Size)
admin.site.register(State)
#admin.site.register(DateCode)
