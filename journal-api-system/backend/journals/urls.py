from django.urls import path
from . import views

urlpatterns = [
    path('journals/', views.JournalListCreateView.as_view(), name='journal-list-create'),
    path('journals/<int:pk>/', views.JournalDetailView.as_view(), name='journal-detail'),
]
