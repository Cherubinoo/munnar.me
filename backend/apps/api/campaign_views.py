from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .permissions import IsAuthenticatedOrReadOnly
from django.utils import timezone
from django.db import transaction
from django.core.mail import send_mail
from django.conf import settings
import logging

logger = logging.getLogger(__name__)

try:
    from .campaign_models import EmailCampaign, CampaignRecipient
    from .serializers import EmailCampaignSerializer, EmailCampaignCreateSerializer, CampaignRecipientSerializer
    from .models import User
    CAMPAIGNS_AVAILABLE = True
except ImportError:
    CAMPAIGNS_AVAILABLE = False


class EmailCampaignViewSet(viewsets.ModelViewSet):
    """
    ViewSet for managing email campaigns
    Only accessible by admin users
    """
    permission_classes = [IsAuthenticatedOrReadOnly]
    queryset = EmailCampaign.objects.all() if CAMPAIGNS_AVAILABLE else None
    serializer_class = EmailCampaignSerializer if CAMPAIGNS_AVAILABLE else None
    
    def get_serializer_class(self):
        if self.action == 'create':
            return EmailCampaignCreateSerializer
        return EmailCampaignSerializer
    
    def get_queryset(self):
        if not CAMPAIGNS_AVAILABLE:
            return EmailCampaign.objects.none()
        return EmailCampaign.objects.all().select_related('created_by').prefetch_related('recipients')
    
    def perform_create(self, serializer):
        """Create campaign and set created_by"""
        serializer.save(created_by=self.request.user)
    
    @action(detail=True, methods=['post'])
    def send(self, request, pk=None):
        """
        Send campaign emails to all recipients
        """
        if not CAMPAIGNS_AVAILABLE:
            return Response({'error': 'Campaigns not available'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        
        campaign = self.get_object()
        
        if campaign.status == 'sent':
            return Response({'error': 'Campaign has already been sent'}, status=status.HTTP_400_BAD_REQUEST)
        
        if campaign.status == 'sending':
            return Response({'error': 'Campaign is currently being sent'}, status=status.HTTP_400_BAD_REQUEST)
        
        # Update campaign status
        campaign.status = 'sending'
        campaign.save()
        
        try:
            # Get recipients
            if campaign.send_to_all:
                recipients = User.objects.filter(email__isnull=False).exclude(email='')
            else:
                emails = campaign.recipient_emails or []
                recipients = User.objects.filter(email__in=emails)
            
            total_recipients = recipients.count()
            campaign.total_recipients = total_recipients
            campaign.save()
            
            # Create recipient records
            sent_count = 0
            failed_count = 0
            
            for user in recipients:
                recipient, created = CampaignRecipient.objects.get_or_create(
                    campaign=campaign,
                    email=user.email,
                    defaults={'user': user}
                )
                
                if recipient.status == 'sent':
                    sent_count += 1
                    continue
                
                try:
                    # Send email
                    email_body = campaign.html_body if campaign.html_body else campaign.body
                    
                    # Replace placeholders
                    email_body = email_body.replace('{{name}}', user.name or 'User')
                    email_body = email_body.replace('{{email}}', user.email)
                    
                    send_mail(
                        campaign.subject,
                        campaign.body,  # Plain text version
                        settings.DEFAULT_FROM_EMAIL,
                        [user.email],
                        html_message=email_body if campaign.html_body else None,
                        fail_silently=False,
                    )
                    
                    recipient.status = 'sent'
                    recipient.sent_at = timezone.now()
                    recipient.save()
                    sent_count += 1
                    
                except Exception as e:
                    logger.error(f"Failed to send email to {user.email}: {e}")
                    recipient.status = 'failed'
                    recipient.error_message = str(e)
                    recipient.save()
                    failed_count += 1
            
            # Update campaign statistics
            campaign.status = 'sent'
            campaign.sent_at = timezone.now()
            campaign.sent_count = sent_count
            campaign.failed_count = failed_count
            campaign.save()
            
            return Response({
                'message': f'Campaign sent successfully',
                'total_recipients': total_recipients,
                'sent_count': sent_count,
                'failed_count': failed_count
            })
            
        except Exception as e:
            logger.error(f"Failed to send campaign {campaign.id}: {e}")
            campaign.status = 'draft'  # Reset status on error
            campaign.save()
            return Response({'error': f'Failed to send campaign: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=True, methods=['get'])
    def recipients(self, request, pk=None):
        """
        Get list of recipients for a campaign
        """
        if not CAMPAIGNS_AVAILABLE:
            return Response({'error': 'Campaigns not available'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        
        campaign = self.get_object()
        recipients = campaign.recipients.all()
        serializer = CampaignRecipientSerializer(recipients, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def test_send(self, request, pk=None):
        """
        Send test email to specified email address
        """
        if not CAMPAIGNS_AVAILABLE:
            return Response({'error': 'Campaigns not available'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        
        campaign = self.get_object()
        test_email = request.data.get('email', request.user.email)
        
        if not test_email:
            return Response({'error': 'Email address required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            email_body = campaign.html_body if campaign.html_body else campaign.body
            email_body = email_body.replace('{{name}}', 'Test User')
            email_body = email_body.replace('{{email}}', test_email)
            
            send_mail(
                f"[TEST] {campaign.subject}",
                campaign.body,
                settings.DEFAULT_FROM_EMAIL,
                [test_email],
                html_message=email_body if campaign.html_body else None,
                fail_silently=False,
            )
            
            return Response({'message': f'Test email sent to {test_email}'})
            
        except Exception as e:
            logger.error(f"Failed to send test email: {e}")
            return Response({'error': f'Failed to send test email: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """
        Get overall campaign statistics
        """
        if not CAMPAIGNS_AVAILABLE:
            return Response({'error': 'Campaigns not available'}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        
        total_campaigns = EmailCampaign.objects.count()
        sent_campaigns = EmailCampaign.objects.filter(status='sent').count()
        draft_campaigns = EmailCampaign.objects.filter(status='draft').count()
        
        total_emails_sent = sum(c.sent_count for c in EmailCampaign.objects.filter(status='sent'))
        total_emails_failed = sum(c.failed_count for c in EmailCampaign.objects.filter(status='sent'))
        
        return Response({
            'total_campaigns': total_campaigns,
            'sent_campaigns': sent_campaigns,
            'draft_campaigns': draft_campaigns,
            'total_emails_sent': total_emails_sent,
            'total_emails_failed': total_emails_failed,
            'success_rate': (total_emails_sent / (total_emails_sent + total_emails_failed) * 100) if (total_emails_sent + total_emails_failed) > 0 else 0
        })

