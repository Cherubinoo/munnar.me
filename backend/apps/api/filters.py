import django_filters
from django.db import models
from .models import Spot, Journey, Review, SpotStory


class SpotFilter(django_filters.FilterSet):
    """Advanced filtering for Spot model"""
    name = django_filters.CharFilter(lookup_expr='icontains')
    category = django_filters.CharFilter(lookup_expr='iexact')
    entry_fee__gte = django_filters.NumberFilter(field_name='entry_fee', lookup_expr='gte')
    entry_fee__lte = django_filters.NumberFilter(field_name='entry_fee', lookup_expr='lte')
    latitude__gte = django_filters.NumberFilter(field_name='latitude', lookup_expr='gte')
    latitude__lte = django_filters.NumberFilter(field_name='latitude', lookup_expr='lte')
    longitude__gte = django_filters.NumberFilter(field_name='longitude', lookup_expr='gte')
    longitude__lte = django_filters.NumberFilter(field_name='longitude', lookup_expr='lte')
    
    # Search across multiple fields
    search = django_filters.CharFilter(method='filter_search')
    
    ordering = django_filters.OrderingFilter(
        fields=(
            ('name', 'name'),
            ('entry_fee', 'entry_fee'),
            ('id', 'id'),
        )
    )
    
    def filter_search(self, queryset, name, value):
        """Search across name and description"""
        return queryset.filter(
            models.Q(name__icontains=value) | 
            models.Q(description__icontains=value)
        )
    
    class Meta:
        model = Spot
        fields = ['category', 'entry_fee', 'latitude', 'longitude']


class JourneyFilter(django_filters.FilterSet):
    """Advanced filtering for Journey model"""
    name = django_filters.CharFilter(lookup_expr='icontains')
    status = django_filters.ChoiceFilter(choices=Journey.STATUS_CHOICES)
    start_date__gte = django_filters.DateFilter(field_name='start_date', lookup_expr='gte')
    start_date__lte = django_filters.DateFilter(field_name='start_date', lookup_expr='lte')
    end_date__gte = django_filters.DateFilter(field_name='end_date', lookup_expr='gte')
    end_date__lte = django_filters.DateFilter(field_name='end_date', lookup_expr='lte')
    
    ordering = django_filters.OrderingFilter(
        fields=(
            ('name', 'name'),
            ('start_date', 'start_date'),
            ('created_at', 'created_at'),
        )
    )
    
    class Meta:
        model = Journey
        fields = ['status', 'start_date', 'end_date']


class ReviewFilter(django_filters.FilterSet):
    """Advanced filtering for Review model"""
    rating__gte = django_filters.NumberFilter(field_name='rating', lookup_expr='gte')
    rating__lte = django_filters.NumberFilter(field_name='rating', lookup_expr='lte')
    status = django_filters.ChoiceFilter(choices=Review.STATUS_CHOICES)
    verdict = django_filters.CharFilter(lookup_expr='icontains')
    
    ordering = django_filters.OrderingFilter(
        fields=(
            ('rating', 'rating'),
            ('created_at', 'created_at'),
        )
    )
    
    class Meta:
        model = Review
        fields = ['status', 'rating', 'verdict']


class SpotStoryFilter(django_filters.FilterSet):
    """Advanced filtering for SpotStory model"""
    title = django_filters.CharFilter(lookup_expr='icontains')
    time_of_day = django_filters.CharFilter(lookup_expr='iexact')
    
    ordering = django_filters.OrderingFilter(
        fields=(
            ('title', 'title'),
            ('created_at', 'created_at'),
        )
    )
    
    class Meta:
        model = SpotStory
        fields = ['time_of_day']

