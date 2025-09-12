from rest_framework import serializers
from django.db import transaction
from .models import Batch, HourlyAnalysis


class HourlyAnalysisSerializer(serializers.ModelSerializer):
    class Meta:
        model = HourlyAnalysis
        fields = '__all__'
        read_only_fields = ('batch','created_by', 'updated_by', 'created_at', 'updated_at')

    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        validated_data['updated_by'] = self.context['request'].user
        return super().create(validated_data)

    def update(self, instance, validated_data):
        validated_data['updated_by'] = self.context['request'].user
        return super().update(instance, validated_data)


class BatchSerializer(serializers.ModelSerializer):
    hourly_analysis = HourlyAnalysisSerializer(many=True, read_only=False, required=False)

    class Meta:
        model = Batch
        fields = '__all__'
        read_only_fields = ('created_by', 'updated_by', 'created_at', 'updated_at')

    def create(self, validated_data):
        hourly_analysis_data = validated_data.pop('hourly_analysis', [])
        validated_data['created_by'] = self.context['request'].user
        validated_data['updated_by'] = self.context['request'].user
        
        with transaction.atomic():
            batch = Batch.objects.create(**validated_data)
            
            for analysis_data in hourly_analysis_data:
                analysis_data['created_by'] = self.context['request'].user
                analysis_data['updated_by'] = self.context['request'].user
                HourlyAnalysis.objects.create(batch=batch, **analysis_data)
        
        return batch

    def update(self, instance, validated_data):
        hourly_analysis_data = validated_data.pop('hourly_analysis', None)
        validated_data['updated_by'] = self.context['request'].user
        
        with transaction.atomic():
            # Update batch fields
            for attr, value in validated_data.items():
                setattr(instance, attr, value)
            instance.save()
            
            # Handle nested hourly analysis if provided
            if hourly_analysis_data is not None:
                existing_analysis = {a.id: a for a in instance.hourly_analysis.all()}
                provided_analysis_ids = set()
                
                for analysis_data in hourly_analysis_data:
                    analysis_id = analysis_data.get('id')
                    analysis_data['updated_by'] = self.context['request'].user
                    
                    if analysis_id and analysis_id in existing_analysis:
                        # Update existing analysis
                        analysis = existing_analysis[analysis_id]
                        for attr, value in analysis_data.items():
                            if attr != 'id':
                                setattr(analysis, attr, value)
                        analysis.save()
                        provided_analysis_ids.add(analysis_id)
                    else:
                        # Create new analysis
                        analysis_data.pop('id', None)  # Remove id if present
                        analysis_data['created_by'] = self.context['request'].user
                        new_analysis = HourlyAnalysis.objects.create(batch=instance, **analysis_data)
                        provided_analysis_ids.add(new_analysis.id)
                
                # Delete analysis not included in the update
                analysis_to_delete = set(existing_analysis.keys()) - provided_analysis_ids
                if analysis_to_delete:
                    HourlyAnalysis.objects.filter(id__in=analysis_to_delete).delete()
        
        return instance