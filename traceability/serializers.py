from rest_framework import serializers
from django.db import transaction
from . import models

class TruckTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.TruckType
        fields = '__all__'

class ContainerSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Container
        fields = '__all__'

class SizeSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Size
        fields = '__all__'

class FlavourSerializer(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField()
    
    class Meta:
        model = models.Flavour
        fields = '__all__'
    
    def get_display_name(self, obj):
        return str(obj)  # This calls the __str__ method

# class FlavourSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = models.Flavour
#         fields = '__all__'

class LineSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Line
        fields = '__all__'

class GradeSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Grade
        fields = '__all__'

class StateSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.State
        fields = '__all__'

class PalletSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Pallet
        fields = '__all__'
        # 'shipment' is set by the parent ShipmentSerializer during nested create/update
        read_only_fields = ('shipment', 'created_by', 'updated_by', 'created_at', 'updated_at')

    def create(self, validated_data):
        validated_data['created_by'] = self.context['request'].user
        validated_data['updated_by'] = self.context['request'].user
        return super().create(validated_data)

    def update(self, instance, validated_data):
        validated_data['updated_by'] = self.context['request'].user
        return super().update(instance, validated_data)


class ShipmentSerializer(serializers.ModelSerializer):
    pallets = PalletSerializer(many=True, read_only=False, required=False)

    class Meta:
        model = models.Shipment
        fields = '__all__'
        read_only_fields = ('created_by', 'updated_by', 'created_at', 'updated_at')

    def create(self, validated_data):
        pallets_data = validated_data.pop('pallets', [])
        validated_data['created_by'] = self.context['request'].user
        validated_data['updated_by'] = self.context['request'].user
        
        with transaction.atomic():
            shipment = models.Shipment.objects.create(**validated_data)
            
            for pallet_data in pallets_data:
                pallet_data['created_by'] = self.context['request'].user
                pallet_data['updated_by'] = self.context['request'].user
                models.Pallet.objects.create(shipment=shipment, **pallet_data)
        
        return shipment

    def update(self, instance, validated_data):
        pallets_data = validated_data.pop('pallets', None)
        validated_data['updated_by'] = self.context['request'].user
        
        with transaction.atomic():
            # Update shipment fields
            for attr, value in validated_data.items():
                setattr(instance, attr, value)
            instance.save()
            
            # Handle nested pallets if provided
            if pallets_data is not None:
                existing_pallets = {p.id: p for p in instance.pallets.all()}
                provided_pallet_ids = set()
                
                for pallet_data in pallets_data:
                    pallet_id = pallet_data.get('id')
                    pallet_data['updated_by'] = self.context['request'].user
                    
                    if pallet_id and pallet_id in existing_pallets:
                        # Update existing pallet
                        pallet = existing_pallets[pallet_id]
                        for attr, value in pallet_data.items():
                            if attr != 'id':
                                setattr(pallet, attr, value)
                        pallet.save()
                        provided_pallet_ids.add(pallet_id)
                    else:
                        # Create new pallet
                        pallet_data.pop('id', None)  # Remove id if present
                        pallet_data['created_by'] = self.context['request'].user
                        new_pallet = models.Pallet.objects.create(shipment=instance, **pallet_data)
                        provided_pallet_ids.add(new_pallet.id)
                
                # Delete pallets not included in the update
                pallets_to_delete = set(existing_pallets.keys()) - provided_pallet_ids
                if pallets_to_delete:
                    models.Pallet.objects.filter(id__in=pallets_to_delete).delete()
        
        return instance


class CheckGradeResponseSerializer(serializers.Serializer):
    batch_id = serializers.IntegerField(required=False, allow_null=True)
    grade = GradeSerializer()