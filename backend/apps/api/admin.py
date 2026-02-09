from django.contrib import admin
from django.urls import path
from django.utils.html import format_html
from django.urls import reverse
from django.utils.safestring import mark_safe
from django.utils import timezone
from django.contrib import messages
from .models import User, Spot, Journey, JourneySpot, Review, SiteSettings
from .admin_views import create_superuser_view

# Try to import analytics models
try:
    from .analytics_models import APIRequestLog, APIStats
    ANALYTICS_AVAILABLE = True
except ImportError:
    ANALYTICS_AVAILABLE = False
    APIRequestLog = None
    APIStats = None


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ['user_info', 'contact_info', 'role_badge', 'status_badge', 'provider_badge', 'joined_at_formatted']
    list_filter = ['role', 'is_active', 'provider', 'joined_at']
    search_fields = ['name', 'email', 'phone']
    list_per_page = 25
    ordering = ['-joined_at']
    
    fieldsets = (
        ('👤 Personal Information', {
            'fields': ('name', 'email', 'phone', 'avatar'),
            'classes': ('wide',)
        }),
        ('🔐 Authentication', {
            'fields': ('provider', 'password_display', 'password'),
            'classes': ('wide',)
        }),
        ('⚙️ Permissions', {
            'fields': ('role', 'is_active'),
            'classes': ('wide',)
        }),
        ('📅 Timestamps', {
            'fields': ('joined_at',),
            'classes': ('collapse',)
        }),
    )
    readonly_fields = ['joined_at', 'password_display']
    
    def user_info(self, obj):
        """Display user name with avatar"""
        avatar_html = ''
        if obj.avatar:
            avatar_html = f'<img src="{obj.avatar}" style="width: 32px; height: 32px; border-radius: 50%; margin-right: 8px; object-fit: cover;" />'
        else:
            avatar_html = '<div style="width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: inline-flex; align-items: center; justify-content: center; color: white; font-weight: bold; margin-right: 8px; font-size: 14px;">{}</div>'.format(obj.name[0].upper() if obj.name else 'U')
        
        return format_html(
            '{}<strong style="font-size: 14px; color: #1f2937;">{}</strong><br><span style="font-size: 11px; color: #6b7280;">ID: #{}</span>',
            mark_safe(avatar_html),
            obj.name or 'No Name',
            obj.id
        )
    user_info.short_description = 'User'
    user_info.admin_order_field = 'name'
    
    def contact_info(self, obj):
        """Display email and phone"""
        email_html = f'<div style="color: #3b82f6; font-size: 13px;">📧 {obj.email or "No email"}</div>' if obj.email else '<div style="color: #9ca3af; font-size: 13px;">📧 No email</div>'
        phone_html = f'<div style="color: #6b7280; font-size: 12px; margin-top: 4px;">📱 {obj.phone or "No phone"}</div>' if obj.phone else '<div style="color: #9ca3af; font-size: 12px; margin-top: 4px;">📱 No phone</div>'
        return format_html('{}{}', mark_safe(email_html), mark_safe(phone_html))
    contact_info.short_description = 'Contact'
    
    def role_badge(self, obj):
        """Display role as colored badge"""
        colors = {
            'admin': '#ef4444',
            'user': '#3b82f6'
        }
        bg_color = colors.get(obj.role, '#6b7280')
        return format_html(
            '<span style="background: {}; color: white; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">{}</span>',
            bg_color,
            obj.role
        )
    role_badge.short_description = 'Role'
    role_badge.admin_order_field = 'role'
    
    def status_badge(self, obj):
        """Display active status"""
        if obj.is_active:
            return format_html(
                '<span style="background: #10b981; color: white; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 600;">✓ Active</span>'
            )
        else:
            return format_html(
                '<span style="background: #ef4444; color: white; padding: 4px 12px; border-radius: 12px; font-size: 11px; font-weight: 600;">✗ Inactive</span>'
            )
    status_badge.short_description = 'Status'
    status_badge.admin_order_field = 'is_active'
    
    def provider_badge(self, obj):
        """Display provider as badge"""
        icons = {
            'google': '🔵',
            'phone': '📱',
            'email': '📧'
        }
        icon = icons.get(obj.provider, '🔐')
        return format_html(
            '<span style="background: #f3f4f6; color: #374151; padding: 4px 10px; border-radius: 8px; font-size: 11px; font-weight: 500;">{} {}</span>',
            icon,
            obj.provider.title()
        )
    provider_badge.short_description = 'Provider'
    provider_badge.admin_order_field = 'provider'
    
    def joined_at_formatted(self, obj):
        """Display formatted join date"""
        if obj.joined_at:
            return format_html(
                '<div style="font-size: 12px; color: #6b7280;">{}</div><div style="font-size: 11px; color: #9ca3af;">{}</div>',
                obj.joined_at.strftime('%b %d, %Y'),
                obj.joined_at.strftime('%I:%M %p')
            )
        return '-'
    joined_at_formatted.short_description = 'Joined'
    joined_at_formatted.admin_order_field = 'joined_at'
    
    def password_display(self, obj):
        """Display password field info"""
        if obj.pk and obj.password:
            return format_html(
                '<div style="padding: 10px; background: #f3f4f6; border-radius: 6px; color: #6b7280; font-size: 12px;">'
                '🔒 Password is set. Leave blank to keep current password, or enter new password to change it.'
                '</div>'
            )
        return format_html(
            '<div style="padding: 10px; background: #fef3c7; border-radius: 6px; color: #92400e; font-size: 12px;">'
            '⚠️ No password set. Enter a password to enable login.'
            '</div>'
        )
    password_display.short_description = 'Password Status'
    
    def get_form(self, request, obj=None, **kwargs):
        form = super().get_form(request, obj, **kwargs)
        # Add password field to form
        if 'password' not in form.base_fields:
            from django import forms
            form.base_fields['password'] = forms.CharField(
                required=False,
                widget=forms.PasswordInput(attrs={'placeholder': 'Enter password to set or change'}),
                help_text='Leave blank to keep current password'
            )
        return form
    
    def save_model(self, request, obj, form, change):
        # Handle password setting if provided
        password = form.cleaned_data.get('password', '')
        if password:
            obj.set_password(password)
        elif not change:  # New user without password
            pass  # Will be set via create_superuser or API
        super().save_model(request, obj, form, change)
    
    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('create-superuser/', self.admin_site.admin_view(create_superuser_view), name='api_user_create_superuser'),
        ]
        return custom_urls + urls
    
    def changelist_view(self, request, extra_context=None):
        extra_context = extra_context or {}
        extra_context['create_superuser_url'] = reverse('admin:api_user_create_superuser')
        extra_context['title'] = '👥 User Management'
        return super().changelist_view(request, extra_context=extra_context)
    
    class Media:
        css = {
            'all': ('admin/css/user_admin.css',)
        }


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


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['review_info', 'reviewer_info', 'rating_stars', 'status_badge', 'verdict_badge', 'created_at_formatted']
    list_filter = ['status', 'rating', 'created_at', 'verdict']
    search_fields = ['reviewer_name', 'detail', 'tour_type']
    list_per_page = 25
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'approved_at']
    actions = ['approve_reviews', 'reject_reviews']
    
    fieldsets = (
        ('👤 Reviewer Information', {
            'fields': ('user', 'reviewer_name', 'image'),
            'classes': ('wide',)
        }),
        ('📝 Review Content', {
            'fields': ('detail', 'rating', 'verdict', 'tour_type'),
            'classes': ('wide',)
        }),
        ('✅ Approval', {
            'fields': ('status', 'created_at', 'approved_at'),
            'classes': ('wide',)
        }),
    )
    
    def review_info(self, obj):
        """Display review with preview"""
        preview = obj.detail[:100] + '...' if len(obj.detail) > 100 else obj.detail
        return format_html(
            '<div style="max-width: 400px;"><strong style="color: #1f2937; font-size: 14px;">{}</strong><br>'
            '<span style="color: #6b7280; font-size: 12px; line-height: 1.4;">{}</span></div>',
            obj.tour_type or 'General Review',
            preview
        )
    review_info.short_description = 'Review'
    
    def reviewer_info(self, obj):
        """Display reviewer name and image"""
        avatar_html = ''
        if obj.image:
            avatar_html = f'<img src="{obj.image}" style="width: 40px; height: 40px; border-radius: 50%; margin-right: 8px; object-fit: cover;" />'
        else:
            avatar_html = '<div style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%); display: inline-flex; align-items: center; justify-content: center; color: white; font-weight: bold; margin-right: 8px; font-size: 16px;">{}</div>'.format(obj.reviewer_name[0].upper() if obj.reviewer_name else 'R')
        
        return format_html(
            '{}<div><strong style="font-size: 13px; color: #1f2937;">{}</strong></div>',
            mark_safe(avatar_html),
            obj.reviewer_name
        )
    reviewer_info.short_description = 'Reviewer'
    
    def rating_stars(self, obj):
        """Display rating as stars"""
        stars = '⭐' * obj.rating + '☆' * (5 - obj.rating)
        return format_html(
            '<div style="font-size: 16px; color: #f59e0b;">{}</div><div style="font-size: 11px; color: #6b7280; margin-top: 2px;">{}/5</div>',
            stars,
            obj.rating
        )
    rating_stars.short_description = 'Rating'
    rating_stars.admin_order_field = 'rating'
    
    def status_badge(self, obj):
        """Display approval status"""
        colors = {
            'pending': '#f59e0b',
            'approved': '#10b981',
            'rejected': '#ef4444'
        }
        icons = {
            'pending': '⏳',
            'approved': '✓',
            'rejected': '✗'
        }
        bg_color = colors.get(obj.status, '#6b7280')
        icon = icons.get(obj.status, '?')
        return format_html(
            '<span style="background: {}; color: white; padding: 6px 14px; border-radius: 12px; font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">{} {}</span>',
            bg_color,
            icon,
            obj.get_status_display()
        )
    status_badge.short_description = 'Status'
    status_badge.admin_order_field = 'status'
    
    def verdict_badge(self, obj):
        """Display verdict"""
        if obj.verdict:
            return format_html(
                '<span style="background: #e0e7ff; color: #3730a3; padding: 4px 10px; border-radius: 8px; font-size: 11px; font-weight: 600;">{}</span>',
                obj.verdict
            )
        return '-'
    verdict_badge.short_description = 'Verdict'
    
    def created_at_formatted(self, obj):
        """Display formatted creation date"""
        if obj.created_at:
            return format_html(
                '<div style="font-size: 12px; color: #6b7280;">{}</div>',
                obj.created_at.strftime('%b %d, %Y %I:%M %p')
            )
        return '-'
    created_at_formatted.short_description = 'Submitted'
    created_at_formatted.admin_order_field = 'created_at'
    
    def approve_reviews(self, request, queryset):
        """Approve selected reviews"""
        updated = queryset.filter(status='pending').update(
            status='approved',
            approved_at=timezone.now()
        )
        self.message_user(request, f'{updated} review(s) approved successfully.', messages.SUCCESS)
    approve_reviews.short_description = 'Approve selected reviews'
    
    def reject_reviews(self, request, queryset):
        """Reject selected reviews"""
        updated = queryset.filter(status='pending').update(status='rejected')
        self.message_user(request, f'{updated} review(s) rejected.', messages.WARNING)
    reject_reviews.short_description = 'Reject selected reviews'
    
    def save_model(self, request, obj, form, change):
        # Set approved_at when status changes to approved
        if change:
            old_obj = Review.objects.get(pk=obj.pk)
            if old_obj.status != 'approved' and obj.status == 'approved':
                obj.approved_at = timezone.now()
        elif obj.status == 'approved':
            obj.approved_at = timezone.now()
        super().save_model(request, obj, form, change)
    
    class Media:
        css = {
            'all': ('admin/css/user_admin.css',)
        }
