import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { API_ENDPOINTS } from '../config/api';

const AllStoriesPage = () => {
    const [stories, setStories] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStories = async () => {
            try {
                const response = await fetch(API_ENDPOINTS.STORIES);
                if (response.ok) {
                    const data = await response.json();
                    setStories(data.results || data);
                }
            } catch (error) {
                console.error('Failed to load stories:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStories();
    }, []);

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, scale: 0.9 },
        show: { opacity: 1, scale: 1, transition: { type: 'spring', stiffness: 50 } }
    };

    if (loading) {
        return (
            <div style={{ padding: '8rem 1rem', maxWidth: '1400px', margin: '0 auto', minHeight: '100vh' }}>
                <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h2 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Explore All Stories</h2>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto', fontSize: '1.2rem' }}>
                        Loading stories...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div style={{ padding: '8rem 1rem', maxWidth: '1400px', margin: '0 auto', minHeight: '100vh' }}>
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                style={{ textAlign: 'center', marginBottom: '4rem' }}
            >
                <h2 style={{ fontSize: '3rem', marginBottom: '1rem', fontWeight: 'bold' }}>Explore All Stories</h2>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto', fontSize: '1.2rem', lineHeight: '1.6' }}>
                    Every spot has a story. Discover the legends, the beauty, and the moments that await you.
                </p>
            </motion.div>

            {stories.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '1.2rem' }}>
                    No stories found. Check back later for amazing travel stories!
                </div>
            ) : (
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true }}
                    style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}
                >
                    {stories.map(story => (
                        <motion.div
                            key={story.id}
                            variants={itemVariants}
                            whileHover={{ y: -10 }}
                            className="glass-panel"
                            style={{ position: 'relative', height: '400px', borderRadius: '24px', overflow: 'hidden', cursor: 'pointer', border: '1px solid var(--glass-border)', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
                        >
                            <motion.img
                                src={story.image || (story.spot && story.spot.image) || '/frames/1.png'}
                                alt={story.title}
                                onError={(e) => { e.target.onerror = null; e.target.src = '/frames/1.png'; }}
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                whileHover={{ scale: 1.1 }}
                                transition={{ duration: 0.6 }}
                            />
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)' }} />
                            <div style={{ position: 'absolute', bottom: 0, left: 0, padding: '2rem' }}>
                                <motion.span
                                    whileHover={{ scale: 1.1 }}
                                    style={{ display: 'inline-block', background: 'white', color: 'black', padding: '6px 16px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold' }}
                                >
                                    {story.time_of_day || 'Anytime'}
                                    {story.specific_time && ` • ${story.specific_time.slice(0, 5)}`}
                                </motion.span>
                                <h3 style={{ color: 'white', margin: '15px 0 10px', fontSize: '1.6rem', fontWeight: 'bold' }}>{story.title}</h3>
                                <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1rem', margin: 0, lineHeight: '1.5' }}>
                                    {story.story_text ? (story.story_text.length > 100 ? story.story_text.substring(0, 100) + '...' : story.story_text) : ''}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>
            )}
        </div>
    );
};

export default AllStoriesPage;
