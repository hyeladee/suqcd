from django.contrib import admin
from .models import CarbonDioxide, TitratableAcid, Brix, LabLog

admin.site.register(LabLog)
admin.site.register(CarbonDioxide)
admin.site.register(TitratableAcid)
admin.site.register(Brix)
