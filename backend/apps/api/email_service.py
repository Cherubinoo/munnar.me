from django.core.mail import send_mail
from django.template.loader import render_to_string
from django.conf import settings
from .models import User, Journey


def send_welcome_email(user):
    """Send welcome email to new user"""
    subject = 'Welcome to munnar.me!'
    message = f"""
    Hi {user.name},
    
    Welcome to munnar.me! We're excited to help you plan your perfect journey to Munnar.
    
    Start exploring our curated spots and create your personalized travel itinerary.
    
    Happy travels!
    The munnar.me Team
    """
    
    try:
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [user.email],
            fail_silently=False,
        )
        return True
    except Exception as e:
        print(f"Failed to send welcome email: {e}")
        return False


def send_journey_reminder(journey, days_before=3):
    """Send journey reminder email"""
    subject = f'Your {journey.name} journey starts in {days_before} days!'
    message = f"""
    Hi {journey.user.name},
    
    Your journey "{journey.name}" is starting in {days_before} days!
    
    Start Date: {journey.start_date}
    End Date: {journey.end_date}
    
    Don't forget to review your itinerary and prepare for your adventure.
    
    Safe travels!
    The munnar.me Team
    """
    
    try:
        if journey.user.email:
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [journey.user.email],
                fail_silently=False,
            )
            return True
    except Exception as e:
        print(f"Failed to send journey reminder: {e}")
        return False


def send_review_notification(review):
    """Send notification when review is approved"""
    subject = 'Your review has been approved!'
    message = f"""
    Hi {review.reviewer_name},
    
    Great news! Your review has been approved and is now visible on munnar.me.
    
    Thank you for sharing your experience with our community!
    
    The munnar.me Team
    """
    
    try:
        if review.user and review.user.email:
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [review.user.email],
                fail_silently=False,
            )
            return True
    except Exception as e:
        print(f"Failed to send review notification: {e}")
        return False


def send_password_reset_email(user, reset_token):
    """Send password reset email"""
    reset_url = f"{settings.FRONTEND_URL}/reset-password?token={reset_token}"
    subject = 'Reset your munnar.me password'
    message = f"""
    Hi {user.name},
    
    You requested to reset your password. Click the link below to reset it:
    
    {reset_url}
    
    If you didn't request this, please ignore this email.
    
    The munnar.me Team
    """
    
    try:
        if user.email:
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [user.email],
                fail_silently=False,
            )
            return True
    except Exception as e:
        print(f"Failed to send password reset email: {e}")
        return False

