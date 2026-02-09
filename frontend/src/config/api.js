// API Configuration - Django Backend
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const API_ENDPOINTS = {
    // Users
    USERS: `${API_BASE_URL}/api/users/`,
    USER_BY_ID: (id) => `${API_BASE_URL}/api/users/${id}/`,
    USER_GOOGLE_AUTH: `${API_BASE_URL}/api/users/auth/google/`,
    USER_PHONE_AUTH: `${API_BASE_URL}/api/users/auth/phone/`,
    USER_PHONE_COMPLETE: `${API_BASE_URL}/api/users/auth/phone/complete/`,
    USER_EMAIL_AUTH: `${API_BASE_URL}/api/users/auth/email/`,
    USER_LOGIN: `${API_BASE_URL}/api/users/auth/login/`,

    // Spots
    SPOTS: `${API_BASE_URL}/api/spots/`,
    SPOT_BY_ID: (id) => `${API_BASE_URL}/api/spots/${id}/`,
    STATS: `${API_BASE_URL}/api/spots/stats/`,

    // Journeys
    JOURNEYS: `${API_BASE_URL}/api/journeys/`,
    JOURNEY_BY_ID: (id) => `${API_BASE_URL}/api/journeys/${id}/`,
    JOURNEY_SPOT_VISIT: (journeyId, spotId) => `${API_BASE_URL}/api/journeys/${journeyId}/spots/${spotId}/visit/`,

    // Reviews & Stories
    REVIEWS: `${API_BASE_URL}/api/reviews/`,
    STORIES: `${API_BASE_URL}/api/stories/`,

    // Site Content - Granular
    CONTENT_HOME: `${API_BASE_URL}/api/content/home/`,
    CONTENT_SERVICES: `${API_BASE_URL}/api/content/services/`,
    CONTENT_JOURNEY: `${API_BASE_URL}/api/content/journey/`,
    CONTENT_DESIGN_TRAIL: `${API_BASE_URL}/api/content/design-trail/`,
    CONTENT_STORIES: `${API_BASE_URL}/api/content/stories/`,
    CONTENT_OUR_STORY: `${API_BASE_URL}/api/content/our-story/`,
    CONTENT_COMMUNITY: `${API_BASE_URL}/api/content/community/`,

    // Site Settings
    SITE_SETTINGS: `${API_BASE_URL}/api/settings/`,
    MAINTENANCE_CHECK: `${API_BASE_URL}/api/maintenance-check/`,

    // Health Checks
    HEALTH: `${API_BASE_URL}/api/health/`,
    HEALTH_DB: `${API_BASE_URL}/api/health/db/`,
    HEALTH_CACHE: `${API_BASE_URL}/api/health/cache/`,
    HEALTH_FULL: `${API_BASE_URL}/api/health/full/`,

    // File Upload
    UPLOAD_IMAGE: `${API_BASE_URL}/api/upload/image/`,
    UPLOAD_IMAGES: `${API_BASE_URL}/api/upload/images/`,

    // Analytics
    ANALYTICS: `${API_BASE_URL}/api/analytics/`,
    ANALYTICS_ENDPOINT: (path) => `${API_BASE_URL}/api/analytics/endpoint/${path}/`,

    // Email Campaigns
    CAMPAIGNS: `${API_BASE_URL}/api/campaigns/`,
    CAMPAIGN: (id) => `${API_BASE_URL}/api/campaigns/${id}/`,
    CAMPAIGN_SEND: (id) => `${API_BASE_URL}/api/campaigns/${id}/send/`,
    CAMPAIGN_TEST: (id) => `${API_BASE_URL}/api/campaigns/${id}/test_send/`,
    CAMPAIGN_RECIPIENTS: (id) => `${API_BASE_URL}/api/campaigns/${id}/recipients/`,
    CAMPAIGN_STATS: `${API_BASE_URL}/api/campaigns/stats/`,

    // Legacy (Deprecated)
    CONTENT: `${API_BASE_URL}/api/legacy-content/`,
    CONTENT_SECTION: (section) => `${API_BASE_URL}/api/legacy-content/${section}/`,
};

export default API_BASE_URL;

