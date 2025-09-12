from django.contrib import admin
from .models import Batch, HourlyAnalysis #CarbonDioxide, TitratableAcid, Brix

admin.site.register(HourlyAnalysis)
admin.site.register(Batch)
#admin.site.register(CarbonDioxide)
#admin.site.register(TitratableAcid)
#admin.site.register(Brix)