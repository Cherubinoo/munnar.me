/**
 * Responsive utility functions
 */

/**
 * Get responsive breakpoints
 */
export const breakpoints = {
  mobile: 480,
  tablet: 768,
  desktop: 1024,
  largeDesktop: 1280,
};

/**
 * Check if current viewport is mobile
 */
export const isMobile = () => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < breakpoints.tablet;
};

/**
 * Check if current viewport is tablet
 */
export const isTablet = () => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= breakpoints.tablet && window.innerWidth < breakpoints.desktop;
};

/**
 * Check if current viewport is desktop
 */
export const isDesktop = () => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth >= breakpoints.desktop;
};

/**
 * Get responsive value based on screen size
 * @param {Object} values - Object with mobile, tablet, desktop keys
 * @returns {*} - Value for current screen size
 */
export const getResponsiveValue = (values) => {
  if (typeof window === 'undefined') return values.mobile || values.desktop;
  
  if (isMobile()) return values.mobile || values.tablet || values.desktop;
  if (isTablet()) return values.tablet || values.desktop;
  return values.desktop;
};

/**
 * Clamp value between min and max based on viewport
 * @param {number} min - Minimum value (mobile)
 * @param {number} max - Maximum value (desktop)
 * @param {number} viewportWidth - Current viewport width
 * @returns {number} - Clamped value
 */
export const clampValue = (min, max, viewportWidth = null) => {
  if (typeof window === 'undefined') return min;
  const width = viewportWidth || window.innerWidth;
  const ratio = (width - breakpoints.mobile) / (breakpoints.largeDesktop - breakpoints.mobile);
  return Math.min(max, Math.max(min, min + (max - min) * ratio));
};

/**
 * Get responsive spacing
 * @param {number} base - Base spacing value
 * @returns {string} - CSS clamp value
 */
export const responsiveSpacing = (base) => {
  return `clamp(${base * 0.5}rem, ${base * 0.5 + base * 0.5}vw, ${base}rem)`;
};

/**
 * Get responsive font size
 * @param {number} min - Minimum font size
 * @param {number} max - Maximum font size
 * @returns {string} - CSS clamp value
 */
export const responsiveFontSize = (min, max) => {
  return `clamp(${min}rem, ${min + (max - min) * 0.5}vw, ${max}rem)`;
};

