import React, { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { API_ENDPOINTS } from '../config/api';
import ServicesPage from './ServicesPage';
import GalleryPage from './GalleryPage';
import CustomizePathPage from './CustomizePathPage';
import SpotStoriesPage from './SpotStoriesPage';
import CommunityJourneysPage from './CommunityJourneysPage';
import OurStory from '../components/OurStory';
import ErrorBoundary from '../components/ErrorBoundary';

const FRAME_COUNT = 192; // Total number of frames
const SCROLL_HEIGHT = 4000; // Total scroll height for the animation in pixels

const defaultHomeContent = {
  heroTitle: 'munnar.me',
  heroSubtitle: 'Explore the beauty of Munnar',
  heroButtonText: 'Explore'
};

const HomePage = () => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const { theme, toggleTheme } = useTheme();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const navigate = useNavigate();
  const location = useLocation();
  const [homeContent, setHomeContent] = useState({ heroTitle: '', heroSubtitle: '', heroButtonText: '' });

  // Fetch home content from database
  // Fetch home content from database
  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await fetch(API_ENDPOINTS.CONTENT_HOME);
        if (response.ok) {
          const data = await response.json();
          setHomeContent({
            heroTitle: data.hero_title || defaultHomeContent.heroTitle,
            heroSubtitle: data.hero_subtitle || defaultHomeContent.heroSubtitle,
            heroButtonText: data.hero_button_text || defaultHomeContent.heroButtonText
          });
        }
      } catch (error) {
        console.error('Failed to load home content');
      }
    };
    fetchContent();
  }, []);

  // Handle Scroll from Navigation
  useEffect(() => {
    if (location.state?.scrollTo) {
      const element = document.getElementById(location.state.scrollTo);
      if (element) {
        // Short delay to ensure rendering
        setTimeout(() => {
          const headerOffset = 80;
          const elementPosition = element.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
          // Clear state to avoid scrolling on refresh?
          // navigate(location.pathname, { replace: true, state: {} });
        }, 100);
      }
    }
  }, [location]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    // ... rest of useEffect ...
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ... images loading and scroll logic remains same ...

  // Preload images
  useEffect(() => {
    const loadImages = async () => {
      const loadedImages = [];
      const promises = [];

      for (let i = 1; i <= FRAME_COUNT; i++) {
        const promise = new Promise((resolve, reject) => {
          const img = new Image();
          img.src = `/frames/${i}.png`; // Ensure this matches your public folder structure
          img.onload = () => resolve(img);
          img.onerror = () => {
            console.warn(`Failed to load frame ${i}`);
            resolve(null); // Resolve null to keep index sync
          }
          loadedImages[i - 1] = img; // maintain index
        });
        promises.push(promise);
      }

      await Promise.all(promises);
      setImages(loadedImages);
      setLoading(false);
    };

    loadImages();
  }, []);

  // Handle Scroll and Draw
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || images.length === 0) return;

    const ctx = canvas.getContext('2d');

    // Set canvas dimensions
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const render = (index) => {
      const img = images[index];
      if (img) {
        // Object-fit: cover logic
        const hRatio = canvas.width / img.width;
        const vRatio = canvas.height / img.height;
        const ratio = Math.max(hRatio, vRatio);
        const centerShift_x = (canvas.width - img.width * ratio) / 2;
        const centerShift_y = (canvas.height - img.height * ratio) / 2;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, img.width, img.height, centerShift_x, centerShift_y, img.width * ratio, img.height * ratio);
      }
    };

    const handleScroll = () => {
      if (!containerRef.current) return;

      const scrollTop = window.scrollY;
      const progress = Math.min(Math.max(scrollTop / (SCROLL_HEIGHT - window.innerHeight), 0), 1);
      const frameIndex = Math.min(
        FRAME_COUNT - 1,
        Math.floor(progress * (FRAME_COUNT - 1))
      );

      requestAnimationFrame(() => render(frameIndex));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      handleScroll(); // Redraw on resize
    });

    // Initial draw
    render(0);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [loading, images]);

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      {/* HERO SECTION WITH SCROLL ANIMATION - Fixed Height */}
      <div style={{ height: `${SCROLL_HEIGHT}px`, position: 'relative' }}>
        <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}>

          {/* Canvas for Video Animation */}
          <canvas
            ref={canvasRef}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }}
          />

          {/* Overlay Gradient for consistency */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            background: 'rgba(0,0,0,0.3)', // Slightly darker
            pointerEvents: 'none'
          }} />

          {/* Center Content Wrapper */}
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2,
            pointerEvents: 'none' // Allow clicks to pass through transparent areas
          }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 1 }}
              style={{
                textAlign: 'center',
                color: 'white',
                width: '90%',
                pointerEvents: 'auto' // Re-enable clicks for button
              }}
            >
              <h1 style={{
                fontSize: isMobile ? '4.5rem' : '9rem',
                marginBottom: '1rem',
                textShadow: '0 4px 10px rgba(0,0,0,0.3)',
                lineHeight: 1,
                fontFamily: 'var(--font-display)',
                fontWeight: '400'
              }}>
                {homeContent.heroTitle}
              </h1>
              <button className="btn-primary" onClick={() => window.scrollTo({ top: SCROLL_HEIGHT, behavior: 'smooth' })}>
                {homeContent.heroButtonText}
              </button>
            </motion.div>
          </div>

          {/* Scroll Indicator */}
          <motion.div
            className="animate-float"
            style={{
              position: 'absolute',
              bottom: 40,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 2
            }}
          >
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 13l5 5 5-5M7 6l5 5 5-5" />
            </svg>
          </motion.div>

        </div>
      </div>

      {/* REST OF THE SECTIONS SEAMLESSLY ATTACHED */}
      {/* REST OF THE SECTIONS SEAMLESSLY ATTACHED */}
      <section id="services">
        <ErrorBoundary>
          <ServicesPage />
        </ErrorBoundary>
      </section>
      <section id="gallery">
        <ErrorBoundary>
          <GalleryPage />
        </ErrorBoundary>
      </section>
      <section id="customize-path">
        <ErrorBoundary>
          <CustomizePathPage />
        </ErrorBoundary>
      </section>
      <section id="stories">
        <ErrorBoundary>
          <SpotStoriesPage />
        </ErrorBoundary>
      </section>
      <section id="our-story">
        <ErrorBoundary>
          <OurStory />
        </ErrorBoundary>
      </section>
      <section id="community-journeys">
        <ErrorBoundary>
          <CommunityJourneysPage />
        </ErrorBoundary>
      </section>
    </div>
  );
};

export default HomePage;
