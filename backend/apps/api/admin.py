from django.contrib import admin
from .models import User, Spot, Journey, JourneySpot


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'email', 'phone', 'role', 'is_active', 'provider', 'joined_at']
    list_filter = ['role', 'is_active', 'provider', 'joined_at']
    search_fields = ['name', 'email', 'phone']
    list_editable = ['role', 'is_active']


@admin.register(Spot)
class SpotAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'category', 'ideal_time', 'entry_fee']
    list_filter = ['category']
    search_fields = ['name', 'description']


class JourneySpotInline(admin.TabularInline):
    model = JourneySpot
    extra = 1


@admin.register(Journey)
class JourneyAdmin(admin.ModelAdmin):
    list_display = ['id', 'name', 'user', 'status', 'start_date', 'end_date', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['name', 'user__name']
    inlines = [JourneySpotInline]
