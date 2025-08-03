from django.contrib import admin
from .models import CarbonDioxide, TitratableAcid, Brix, LabLog, Batch

admin.site.register(LabLog)
admin.site.register(CarbonDioxide)
admin.site.register(TitratableAcid)
admin.site.register(Brix)
admin.site.register(Batch)
