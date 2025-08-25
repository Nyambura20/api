from rest_framework import serializers
from .models import Journal


class JournalSerializer(serializers.ModelSerializer):
    owner = serializers.ReadOnlyField(source='owner.username')
    
    class Meta:
        model = Journal
        fields = ['id', 'title', 'content', 'created_at', 'updated_at', 'owner']
