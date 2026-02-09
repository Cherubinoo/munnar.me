import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { API_ENDPOINTS } from '../config/api';

const defaultContent = {
    title: 'Our Story',
    subtitle: 'How it all began',
    mainText: 'We started Munnar.me with a simple belief: the best journeys are the ones you create yourself. Born from a love for the misty hills of Kerala, we wanted to give travelers the power to escape the generic tour packages and find their own path through the Western Ghats. Whether it\'s a sunrise at Kolukkumalai or a quiet walk through the tea gardens, we\'re here to help you find it.',
    missionTitle: 'Our Mission',
    missionText: 'To help travelers discover the authentic beauty of Munnar through personalized experiences.',
    founderImage: '',
    teamImage: ''
};

const OurStory = () => {
    const [content, setContent] = useState(defaultContent);

    useEffect(() => {
        const fetchContent = async () => {
            try {
                const response = await fetch(API_ENDPOINTS.CONTENT_OUR_STORY);
                if (response.ok) {
                    const data = await response.json();
                    setContent(prev => ({
                        ...prev,
                        title: data.title || prev.title,
                        subtitle: data.subtitle || prev.subtitle,
                        mainText: data.main_text || prev.mainText,
                        missionTitle: data.mission_title || prev.missionTitle,
                        missionText: data.mission_text || prev.missionText,
                        founderImage: data.founder_image || prev.founderImage,
                        teamImage: data.team_image || prev.teamImage
                    }));
                }
            } catch (error) {
                console.error('Failed to load our story content');
            }
        };
        fetchContent();
    }, []);

    return (
        <div style={{ padding: 'clamp(3rem, 8vw, 6rem) clamp(1rem, 3vw, 1rem)', background: 'rgba(255,255,255,0.02)' }}>
            <div style={{ maxWidth: '900px', margin: '0 auto' }}>
                {/* Main Story */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8 }}
                    style={{ textAlign: 'center', marginBottom: 'clamp(2rem, 5vw, 4rem)' }}
                >
                    <motion.h2 
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', marginBottom: '0.5rem', fontWeight: 'bold' }}
                    >
                        {content.title}
                    </motion.h2>
                    {content.subtitle && (
                        <motion.p 
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            style={{ fontSize: 'clamp(1rem, 2vw, 1.2rem)', color: 'var(--accent-color)', marginBottom: '1.5rem', letterSpacing: '1px', textTransform: 'uppercase' }}
                        >
                            {content.subtitle}
                        </motion.p>
                    )}
                    <motion.p 
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.6 }}
                        style={{ fontSize: 'clamp(1rem, 2vw, 1.2rem)', lineHeight: '1.8', color: 'var(--text-secondary)', padding: '0 clamp(0.5rem, 2vw, 1rem)' }}
                    >
                        {content.mainText}
                    </motion.p>
                </motion.div>

                {/* Images Row */}
                {(content.founderImage || content.teamImage) && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: 'clamp(1rem, 3vw, 2rem)', marginBottom: 'clamp(2rem, 5vw, 4rem)' }}>
                        {content.founderImage && (
                            <motion.div
                                initial={{ opacity: 0, x: -50, rotateY: -15 }}
                                whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                                viewport={{ once: true }}
                                whileHover={{ scale: 1.05, rotateY: 5 }}
                                transition={{ duration: 0.8 }}
                                style={{ borderRadius: '24px', overflow: 'hidden', height: 'clamp(300px, 50vw, 400px)', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}
                            >
                                <motion.img 
                                    src={content.founderImage} 
                                    alt="Founder" 
                                    whileHover={{ scale: 1.1 }}
                                    transition={{ duration: 0.5 }}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                />
                            </motion.div>
                        )}
                        {content.teamImage && (
                            <motion.div
                                initial={{ opacity: 0, x: 50, rotateY: 15 }}
                                whileInView={{ opacity: 1, x: 0, rotateY: 0 }}
                                viewport={{ once: true }}
                                whileHover={{ scale: 1.05, rotateY: -5 }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                                style={{ borderRadius: '24px', overflow: 'hidden', height: 'clamp(300px, 50vw, 400px)', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}
                            >
                                <motion.img 
                                    src={content.teamImage} 
                                    alt="Team" 
                                    whileHover={{ scale: 1.1 }}
                                    transition={{ duration: 0.5 }}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                />
                            </motion.div>
                        )}
                    </div>
                )}

                {/* Mission Section */}
                {content.missionTitle && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 30 }}
                        whileInView={{ opacity: 1, scale: 1, y: 0 }}
                        viewport={{ once: true }}
                        whileHover={{ scale: 1.02, y: -5 }}
                        transition={{ duration: 0.6 }}
                        style={{ textAlign: 'center', padding: 'clamp(2rem, 5vw, 4rem)', background: 'rgba(255,255,255,0.03)', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                        <motion.h3 
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 }}
                            style={{ fontSize: 'clamp(1.5rem, 3vw, 2rem)', marginBottom: '1.5rem', fontWeight: 'bold' }}
                        >
                            {content.missionTitle}
                        </motion.h3>
                        <motion.p 
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.4 }}
                            style={{ fontSize: 'clamp(1rem, 2vw, 1.2rem)', lineHeight: '1.8', color: 'var(--text-secondary)', maxWidth: '700px', margin: '0 auto', padding: '0 clamp(0.5rem, 2vw, 1rem)' }}
                        >
                            {content.missionText}
                        </motion.p>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default OurStory;
