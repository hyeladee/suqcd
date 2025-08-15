from datetime import datetime, timedelta
from rest_framework import status
from rest_framework.response import Response
from laboratory.models import HourlyAnalysis, Batch
from traceability.serializers import CheckGradeResponseSerializer

class GradeChecker:
    @staticmethod
    def check_grade(query_params):
        """
        Handle complete grade checking logic including validation and response formatting.
        Returns a Response object ready to be returned from the view.
        """
        # Extract and validate parameters
        batch_id = query_params.get('batch_id')
        flavour_id = query_params.get('flavour_id')
        batch_number = query_params.get('batch_number')
        date_str = query_params.get('date')
        time_str = query_params.get('time')
        
        # Validate scenarios
        scenario_1 = batch_id and date_str and time_str
        scenario_2 = flavour_id and batch_number and date_str and time_str
        
        if not (scenario_1 or scenario_2):
            return Response(
                {'error': 'Either provide (batch_id, date, time) or (flavour_id, batch_number, date, time)'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            # Parse date and time
            prod_date = datetime.strptime(date_str, '%Y-%m-%d').date()
            prod_time = datetime.strptime(time_str, '%H:%M:%S').time()
            target_hour = prod_time.hour
            
            # Execute appropriate scenario
            if scenario_1:
                result = GradeChecker._check_by_batch(int(batch_id), prod_date, target_hour)
            else:
                result = GradeChecker._check_by_flavour(int(flavour_id), batch_number, prod_date, target_hour)
            
            # Handle not found
            if not result['found']:
                return Response(
                    {'error': result['error_message']},
                    status=status.HTTP_404_NOT_FOUND
                )
            
            # Serialize and return success response
            response_data = {'grade': result['grade']}
            if 'batch_id' in result:
                response_data['batch_id'] = result['batch_id']
                
            serializer = CheckGradeResponseSerializer(response_data)
            return Response(serializer.data, status=status.HTTP_200_OK)
            
        except ValueError as e:
            return Response(
                {'error': f'Invalid date or time format: {str(e)}'},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @staticmethod
    def _check_by_batch(batch_id, prod_date, target_hour):
        """Internal method for batch lookup"""
        hourly_analyses = HourlyAnalysis.objects.filter(
            batch_id=batch_id,
            prod_date=prod_date,
            prod_time__hour=target_hour
        ).select_related('grade', 'batch').order_by('prod_time')
        
        if not hourly_analyses.exists():
            return {
                'found': False,
                'error_message': 'No hourly analysis found for the given batch and time'
            }
        
        analysis = hourly_analyses.first()
        return {
            'found': True,
            'grade': analysis.grade
        }
    
    @staticmethod
    def _check_by_flavour(flavour_id, batch_number, prod_date, target_hour):
        """Internal method for flavour-based lookup"""
        date_start = prod_date - timedelta(days=3)
        date_end = prod_date + timedelta(days=3)
        
        # Find matching batch - case insensitive
        matching_batches = Batch.objects.filter(
            flavour_id=flavour_id,
            batch_number__iexact=batch_number,  # Case insensitive match
            start_datetime__date__range=[date_start, date_end]
        ).order_by('start_datetime')
        
        if not matching_batches.exists():
            return {
                'found': False,
                'error_message': f'No matching batch found for flavour_id={flavour_id}, batch_number={batch_number}, date={prod_date}'
            }
        
        batch = matching_batches.first()
        
        # Debug: Log what we found
        print(f"Found batch: {batch.batch_number} (ID: {batch.id})")
        print(f"Looking for hourly analysis: date={prod_date}, hour={target_hour}")
        
        hourly_analyses = HourlyAnalysis.objects.filter(
            batch=batch,
            prod_date=prod_date,
            prod_time__hour=target_hour
        ).select_related('grade').order_by('prod_time')
        
        if not hourly_analyses.exists():
            # Debug: Show what hourly analyses exist for this batch and date
            all_analyses = HourlyAnalysis.objects.filter(
                batch=batch,
                prod_date=prod_date
            ).values('prod_time', 'prod_date')
            print(f"Available hourly analyses for this batch/date: {list(all_analyses)}")
            
            return {
                'found': False,
                'batch_id': batch.id,
                'error_message': f'Batch found but no hourly analysis for date={prod_date}, hour={target_hour}'
            }
        
        analysis = hourly_analyses.first()
        print(f"Found hourly analysis: {analysis.prod_time} (ID: {analysis.id})")
        
        return {
            'found': True,
            'grade': analysis.grade,
            'batch_id': batch.id
        }