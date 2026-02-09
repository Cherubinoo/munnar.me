
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { API_ENDPOINTS } from '../config/api';
import { getImageUrl } from '../utils/imageUtils';

const JourneyPackages = () => {
    const [journeyContent, setJourneyContent] = useState({
        title: 'Your Journey',
        description: 'Selected packages curated for the best experience.',
        packages: []
    });
    const [loading, setLoading] = useState(true);

    const [allSpots, setAllSpots] = useState([]);

    useEffect(() => {
        const fetchContent = async () => {
            try {
                // Fetch Spots
                const spotsRes = await fetch(API_ENDPOINTS.SPOTS);
                if (spotsRes.ok) {
                    const data = await spotsRes.json();
                    setAllSpots(data.results || data);
                }

                // Fetch Content
                const response = await fetch(API_ENDPOINTS.CONTENT_JOURNEY);
                if (response.ok) {
                    const data = await response.json();
                    setJourneyContent(prev => ({
                        ...prev,
                        title: data.title || prev.title,
                        description: data.description || prev.description,
                        packages: data.packages || []
                    }));
                }
            } catch (error) {
                console.error('Failed to load journey packages');
            } finally {
                setLoading(false);
            }
        };
        fetchContent();
    }, []);

    if (loading) return null; // Or a loader
    if (!journeyContent.packages || journeyContent.packages.length === 0) return null;

    return (
        <section style={{ padding: '6rem 1rem', background: 'var(--bg-primary)' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h2 style={{ fontSize: '3rem', marginBottom: '1rem', fontWeight: 'bold' }}>{journeyContent.title}</h2>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
                        {journeyContent.description}
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
                    {journeyContent.packages.map((pkg, index) => (
                        <motion.div
                            key={pkg.id || index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1 }}
                            className="glass-panel"
                            style={{
                                borderRadius: '24px',
                                overflow: 'hidden',
                                border: '1px solid rgba(255,255,255,0.1)',
                                display: 'flex',
                                flexDirection: 'column'
                            }}
                        >
                            {/* Images Grid */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', height: '250px' }}>
                                <div style={{ position: 'relative' }}>
                                    <img
                                        src={getImageUrl(pkg.image)}
                                        alt={pkg.title}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                    <div style={{ position: 'absolute', bottom: 10, left: 10, background: 'rgba(0,0,0,0.6)', padding: '4px 8px', borderRadius: '8px', fontSize: '0.8rem', color: 'white' }}>
                                        Peak View
                                    </div>
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <img
                                        src={getImageUrl(pkg.image2, '/frames/50.png')}
                                        alt={pkg.title}
                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                    />
                                    <div style={{ position: 'absolute', bottom: 10, left: 10, background: 'rgba(0,0,0,0.6)', padding: '4px 8px', borderRadius: '8px', fontSize: '0.8rem', color: 'white' }}>
                                        Ideal Time
                                    </div>
                                </div>
                            </div>

                            <div style={{ padding: '2rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <h3 style={{ fontSize: '1.8rem', marginBottom: '0.5rem', fontWeight: 'bold' }}>{pkg.title}</h3>
                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '1.5rem', flex: 1 }}>
                                    {pkg.desc}
                                </p>

                                {/* Spots Summary */}
                                {pkg.spots && pkg.spots.length > 0 && (
                                    <div style={{ marginBottom: '1.5rem' }}>
                                        <h4 style={{ fontSize: '1rem', color: 'var(--accent-color)', marginBottom: '0.5rem' }}>Includes {(pkg.spots || []).length} Spots:</h4>
                                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                            {(pkg.spots || []).slice(0, 3).map((spotOrId) => {
                                                const spot = typeof spotOrId === 'object'
                                                    ? spotOrId
                                                    : allSpots.find(s => s.id === spotOrId);

                                                if (!spot) return null;

                                                return (
                                                    <span key={spot.id} style={{ background: 'rgba(255,255,255,0.1)', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem' }}>
                                                        {spot.name}
                                                    </span>
                                                );
                                            })}
                                            {(pkg.spots || []).length > 3 && (
                                                <span style={{ background: 'rgba(255,255,255,0.1)', padding: '4px 10px', borderRadius: '12px', fontSize: '0.8rem' }}>
                                                    +{(pkg.spots || []).length - 3} more
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                )}

                                <button
                                    className="btn-primary"
                                    style={{ width: '100%', padding: '12px', borderRadius: '12px', fontSize: '1rem' }}
                                >
                                    View Details
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default JourneyPackages;
