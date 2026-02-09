import { API_BASE_URL } from '../config/api';

/**
 * Normalize image URL to ensure it's a full, accessible URL
 * @param {string} imageUrl - The image URL from the API (could be relative or absolute)
 * @param {string} fallback - Fallback image URL if imageUrl is invalid
 * @returns {string} - Full image URL
 */
export const getImageUrl = (imageUrl, fallback = '/frames/1.png') => {
    if (!imageUrl) {
        return fallback;
    }

    // If it's already a full URL (http/https), return as is
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
        return imageUrl;
    }

    // If it's a data URL (base64), return as is
    if (imageUrl.startsWith('data:')) {
        return imageUrl;
    }

    // If it's a relative path starting with /media/, prepend API base URL
    if (imageUrl.startsWith('/media/')) {
        return `${API_BASE_URL}${imageUrl}`;
    }

    // If it's a relative path starting with /, assume it's a public asset
    if (imageUrl.startsWith('/')) {
        return imageUrl;
    }

    // Otherwise, return fallback
    return fallback;
};

/**
 * Get image URL from spot object (handles image_display, image, image_url)
 * @param {object} spot - Spot object from API
 * @param {string} fallback - Fallback image URL
 * @returns {string} - Full image URL
 */
export const getSpotImageUrl = (spot, fallback = '/frames/1.png') => {
    if (!spot) return fallback;
    
    // Prefer image_display (from backend property), then image, then image_url
    const imageUrl = spot.image_display || spot.image || spot.image_url;
    return getImageUrl(imageUrl, fallback);
};

/**
 * Get image URL from story object
 * @param {object} story - Story object from API
 * @param {string} fallback - Fallback image URL
 * @returns {string} - Full image URL
 */
export const getStoryImageUrl = (story, fallback = '/frames/1.png') => {
    if (!story) return fallback;
    
    // Try story image, then spot image
    const imageUrl = story.image || (story.spot && (story.spot.image_display || story.spot.image || story.spot.image_url));
    return getImageUrl(imageUrl, fallback);
};

