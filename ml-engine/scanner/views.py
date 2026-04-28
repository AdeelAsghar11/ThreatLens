import os
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.conf import settings
from django.db.models import Count
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.parsers import MultiPartParser, FormParser
from .models import Scan
from .serializers import ScanSerializer
from .ai.inference import analyze_file


class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        email = request.data.get('email', '')

        if not username or not password:
            return Response({'error': 'Username and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(username=username).exists():
            return Response({'error': 'Username already taken.'}, status=status.HTTP_400_BAD_REQUEST)

        user = User.objects.create_user(username=username, password=password, email=email)
        return Response({'message': 'User registered successfully.', 'user_id': user.id}, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')

        user = authenticate(username=username, password=password)
        if user is None:
            return Response({'error': 'Invalid credentials.'}, status=status.HTTP_401_UNAUTHORIZED)

        return Response({'username': user.username, 'user_id': user.id}, status=status.HTTP_200_OK)


class ScanView(APIView):
    permission_classes = [AllowAny]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        uploaded_file = request.FILES.get('file')
        if not uploaded_file:
            return Response({'error': 'No file provided.'}, status=status.HTTP_400_BAD_REQUEST)

        upload_dir = os.path.join(settings.MEDIA_ROOT, 'uploads')
        os.makedirs(upload_dir, exist_ok=True)
        save_path = os.path.join(upload_dir, uploaded_file.name)

        with open(save_path, 'wb') as f:
            for chunk in uploaded_file.chunks():
                f.write(chunk)

        result = analyze_file(save_path)
        if 'error' in result:
            return Response({'error': result['error']}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        user = None
        user_id = request.data.get('user_id')
        if user_id:
            try:
                user = User.objects.get(id=int(user_id))
            except User.DoesNotExist:
                pass

        scan = Scan.objects.create(
            user=user,
            file_name=uploaded_file.name,
            file_size=uploaded_file.size,
            malware_class=result['malware_class'],
            confidence=result['confidence'],
            is_malicious=result['is_malicious'],
            visualization_path='',
        )

        response_data = ScanSerializer(scan).data
        response_data['all_predictions'] = result.get('all_predictions', {})
        return Response(response_data, status=status.HTTP_201_CREATED)


class ScanHistoryView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({'error': 'user_id query parameter is required.'}, status=status.HTTP_400_BAD_REQUEST)

        scans = Scan.objects.filter(user_id=user_id).order_by('-created_at')
        return Response(ScanSerializer(scans, many=True).data, status=status.HTTP_200_OK)


class DashboardView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        user_id = request.query_params.get('user_id')
        if not user_id:
            return Response({'error': 'user_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

        scans = Scan.objects.filter(user_id=user_id)
        total = scans.count()
        threats = scans.filter(is_malicious=True).count()
        clean = scans.filter(is_malicious=False).count()
        detection_rate = round(threats / total * 100, 1) if total > 0 else 0.0

        top_families = [
            {'name': row['malware_class'], 'count': row['count']}
            for row in scans.values('malware_class')
                             .annotate(count=Count('malware_class'))
                             .order_by('-count')[:5]
        ]

        recent_scans = [
            {
                'file_name': s.file_name,
                'malware_class': s.malware_class,
                'confidence': s.confidence,
                'is_malicious': s.is_malicious,
                'created_at': s.created_at.isoformat(),
            }
            for s in scans.order_by('-created_at')[:5]
        ]

        return Response({
            'total_scans': total,
            'threats_detected': threats,
            'clean_files': clean,
            'detection_rate': detection_rate,
            'top_families': top_families,
            'recent_scans': recent_scans,
        }, status=status.HTTP_200_OK)
