import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { API_ENDPOINTS } from '../config/api';
import { getStoryImageUrl } from '../utils/imageUtils';

const defaultContent = {
    title: 'Explore Stories',
    description: 'Read amazing travel stories from our community'
};

const SpotStoriesPage = () => {
    const navigate = useNavigate();
    const [content, setContent] = useState(defaultContent);
    const [stories, setStories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Content
                const contentRes = await fetch(API_ENDPOINTS.CONTENT_STORIES);
                if (contentRes.ok) {
                    const data = await contentRes.json();
                    setContent(prev => ({
                        ...prev,
                        title: data.title || prev.title,
                        description: data.description || prev.description,
                        headerImage: data.header_image || prev.headerImage
                    }));
                }

                // Fetch Stories
                const storiesRes = await fetch(API_ENDPOINTS.STORIES);
                if (storiesRes.ok) {
                    const data = await storiesRes.json();
                    setStories(data.results || data);
                }
            } catch (error) {
                console.error('Failed to load data', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const displayStories = stories.slice(0, 3);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                duration: 0.6,
                ease: "easeOut"
            }
        }
    };

    return (
        <motion.div 
            initial="hidden"
            animate="visible"
            variants={containerVariants}
            style={{ padding: 'clamp(2rem, 5vw, 4rem) clamp(1rem, 3vw, 1rem)', maxWidth: '1400px', margin: '0 auto' }}
        >
            {/* Header with dynamic content */}
            <motion.div 
                variants={itemVariants}
                style={{ marginBottom: 'clamp(2rem, 4vw, 3rem)' }}
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                        <motion.h2 
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6 }}
                            style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', margin: 0 }}
                        >
                            {content.title}
                        </motion.h2>
                        <motion.a 
                            href="#" 
                            onClick={(e) => { e.preventDefault(); navigate('/all-stories'); }} 
                            whileHover={{ x: 5 }}
                            style={{ color: 'var(--accent-color)', textDecoration: 'none', fontSize: 'clamp(0.9rem, 2vw, 1.1rem)', transition: 'all 0.3s', whiteSpace: 'nowrap' }}
                        >
                            See all stories →
                        </motion.a>
                    </div>
                    {content.description && (
                        <motion.p 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.2, duration: 0.6 }}
                            style={{ color: 'var(--text-secondary)', fontSize: 'clamp(0.95rem, 2vw, 1.1rem)', margin: 0 }}
                        >
                            {content.description}
                        </motion.p>
                    )}
                </div>
            </motion.div>

            {/* Header Image if available */}
            {content.headerImage && (
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.8, delay: 0.3 }}
                    style={{ marginBottom: 'clamp(2rem, 4vw, 3rem)', borderRadius: '24px', overflow: 'hidden', height: 'clamp(200px, 30vw, 300px)' }}
                >
                    <motion.img 
                        src={content.headerImage} 
                        alt="" 
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.5 }}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                    />
                </motion.div>
            )}

            <motion.div 
                variants={containerVariants}
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 'clamp(1rem, 3vw, 2rem)' }}
            >
                {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                        <motion.div 
                            key={i}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                            style={{ height: '350px', borderRadius: '24px', background: 'rgba(255,255,255,0.05)' }} 
                        />
                    ))
                ) : displayStories.length === 0 ? (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        style={{ gridColumn: 'span 4', textAlign: 'center', color: 'var(--text-secondary)' }}
                    >
                        No stories found.
                    </motion.div>
                ) : (
                    displayStories.map((story, index) => (
                        <motion.div 
                            key={story.id}
                            variants={itemVariants}
                            whileHover={{ y: -10, scale: 1.02 }}
                            transition={{ duration: 0.3 }}
                            style={{ position: 'relative', height: 'clamp(280px, 40vw, 350px)', borderRadius: '24px', overflow: 'hidden', cursor: 'pointer' }}
                        >
                            <motion.img
                                src={getStoryImageUrl(story)}
                                alt={story.title}
                                onError={(e) => { e.target.onerror = null; e.target.src = '/frames/1.png'; }}
                                whileHover={{ scale: 1.1 }}
                                transition={{ duration: 0.5 }}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }} />
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 + 0.3 }}
                                style={{ position: 'absolute', bottom: 0, left: 0, padding: '1.5rem' }}
                            >
                                <motion.span 
                                    initial={{ scale: 0 }}
                                    whileInView={{ scale: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 + 0.4, type: "spring" }}
                                    style={{ background: 'white', color: 'black', padding: '4px 12px', borderRadius: '20px', fontSize: 'clamp(0.7rem, 1.5vw, 0.8rem)', fontWeight: 'bold', display: 'inline-block' }}
                                >
                                    {story.time_of_day}
                                    {story.specific_time && ` • ${story.specific_time.slice(0, 5)}`}
                                </motion.span>
                                <motion.h3 
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 + 0.5 }}
                                    style={{ color: 'white', margin: '10px 0 5px', fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)' }}
                                >
                                    {story.title}
                                </motion.h3>
                                <motion.p 
                                    initial={{ opacity: 0 }}
                                    whileInView={{ opacity: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.1 + 0.6 }}
                                    style={{ color: 'rgba(255,255,255,0.8)', fontSize: 'clamp(0.8rem, 1.8vw, 0.9rem)', margin: 0 }}
                                >
                                    {(story.story_text || '').substring(0, 80)}...
                                </motion.p>
                            </motion.div>
                        </motion.div>
                    ))
                )}

                {/* Collaged 'View All' Card */}
                <motion.div
                    variants={itemVariants}
                    whileHover={{ scale: 1.05, rotate: 1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => navigate('/all-stories')}
                    style={{
                        position: 'relative',
                        height: 'clamp(280px, 40vw, 350px)',
                        borderRadius: '24px',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid var(--glass-border)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    {/* Faded Background Icons */}
                    <motion.div 
                        animate={{ 
                            rotate: [0, 5, -5, 0],
                            scale: [1, 1.1, 1]
                        }}
                        transition={{ 
                            duration: 4,
                            repeat: Infinity,
                            repeatType: "reverse"
                        }}
                        style={{ display: 'flex', position: 'absolute', opacity: 0.3 }}
                    >
                        {stories[0] && (
                            <motion.img 
                                src={getStoryImageUrl(stories[0])} 
                                alt="" 
                                onError={(e) => { e.target.onerror = null; e.target.src = '/frames/1.png'; }} 
                                animate={{ rotate: [-15, -10, -15] }}
                                transition={{ duration: 3, repeat: Infinity, repeatType: "reverse" }}
                                style={{ width: '100px', height: '140px', borderRadius: '12px', margin: '-15px', objectFit: 'cover' }} 
                            />
                        )}
                        {stories[1] && (
                            <motion.img 
                                src={getStoryImageUrl(stories[1])} 
                                alt="" 
                                onError={(e) => { e.target.onerror = null; e.target.src = '/frames/1.png'; }} 
                                animate={{ rotate: [5, 10, 5] }}
                                transition={{ duration: 3, repeat: Infinity, repeatType: "reverse", delay: 0.5 }}
                                style={{ width: '100px', height: '140px', borderRadius: '12px', margin: '-15px', objectFit: 'cover' }} 
                            />
                        )}
                    </motion.div>

                    {/* Centered Text */}
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.8 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        whileHover={{ scale: 1.1 }}
                        style={{ zIndex: 1, textAlign: 'center' }}
                    >
                        <motion.span 
                            animate={{ opacity: [1, 0.7, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                            style={{ fontSize: '1.5rem', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}
                        >
                            View All Stories
                        </motion.span>
                        <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>Explore More</span>
                    </motion.div>
                </motion.div>
            </motion.div>
        </motion.div>
    );
};

export default SpotStoriesPage;
