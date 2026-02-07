// API Configuration - Django Backend
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const API_ENDPOINTS = {
    // Users
    USERS: `${API_BASE_URL}/api/users/`,
    USER_BY_ID: (id) => `${API_BASE_URL}/api/users/${id}/`,
    USER_GOOGLE_AUTH: `${API_BASE_URL}/api/users/auth/google/`,
    USER_PHONE_AUTH: `${API_BASE_URL}/api/users/auth/phone/`,
    USER_PHONE_COMPLETE: `${API_BASE_URL}/api/users/auth/phone/complete/`,
    USER_EMAIL_AUTH: `${API_BASE_URL}/api/users/auth/email/`,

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

    // Legacy (Deprecated)
    CONTENT: `${API_BASE_URL}/api/legacy-content/`,
    CONTENT_SECTION: (section) => `${API_BASE_URL}/api/legacy-content/${section}/`,
};

export default API_BASE_URL;

