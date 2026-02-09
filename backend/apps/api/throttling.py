"""
Custom throttling classes - simplified without cache dependency
"""
from rest_framework.throttling import AnonRateThrottle, UserRateThrottle

class SafeAnonRateThrottle(AnonRateThrottle):
    """
    Anonymous rate throttle - using default Django throttling
    """
    pass

class SafeUserRateThrottle(UserRateThrottle):
    """
    User rate throttle - using default Django throttling
    """
    pass
