from django.db import models
from django.contrib.auth.models import User


class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.user.username


class Scan(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='scans', null=True, blank=True)
    file_name = models.CharField(max_length=255)
    file_size = models.IntegerField()
    malware_class = models.CharField(max_length=100)
    confidence = models.FloatField()
    is_malicious = models.BooleanField(default=False)
    visualization_path = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.file_name} — {self.malware_class}"
