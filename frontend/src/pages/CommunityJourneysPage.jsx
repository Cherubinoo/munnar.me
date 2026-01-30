import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { CUSTOMER_REVIEWS } from '../data/reviews';

const MARQUEE_REVIEWS = [...CUSTOMER_REVIEWS, ...CUSTOMER_REVIEWS, ...CUSTOMER_REVIEWS];

const CommunityJourneysPage = () => {
    const [showForm, setShowForm] = useState(false);
    const navigate = useNavigate();

    return (
        <div style={{ padding: '6rem 0', maxWidth: '100%', overflow: 'hidden' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto 3rem', padding: '0 1rem' }}>
                <h2 style={{ fontSize: '2.5rem', textAlign: 'center', marginBottom: '1rem' }}>Community Journeys</h2>
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto' }}>
                    Trusted by thousands of travelers who found their own path.
                </p>
            </div>

            {/* Marquee Banner */}
            <div style={{ position: 'relative', width: '100%', overflow: 'hidden', maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)' }}>
                <motion.div
                    style={{ display: 'flex', gap: '2rem', width: 'max-content', padding: '0 2rem' }}
                    animate={{ x: ['0%', '-33.33%'] }}
                    transition={{ repeat: Infinity, ease: 'linear', duration: 30 }}
                >
                    {MARQUEE_REVIEWS.map((review, i) => (
                        <div key={`${review.id}-${i}`} className="glass-panel" style={{ width: '400px', padding: '2rem', borderRadius: '30px', display: 'flex', gap: '1.5rem', alignItems: 'start', flexShrink: 0, border: '1px solid rgba(255,255,255,0.05)' }}>
                            <img src={review.image} alt={review.name} style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--accent-color)' }} />
                            <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                                    <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{review.name}</h4>
                                    <span style={{ fontSize: '0.8rem', color: '#fbbf24' }}>⭐⭐⭐⭐⭐</span>
                                </div>
                                <p style={{ margin: '0 0 10px', fontSize: '0.85rem', color: 'var(--accent-color)' }}>{review.tour}</p>
                                <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', fontStyle: 'italic', marginBottom: '1.5rem', lineHeight: '1.6' }}>"{review.detail}"</p>
                                <span style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#4ade80', padding: '6px 14px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>{review.verdict}</span>
                            </div>
                        </div>
                    ))}
                </motion.div>
            </div>

            {/* Bottom Actions */}
            <div style={{ maxWidth: '1400px', margin: '3rem auto 0', padding: '0 1rem', display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                <button
                    onClick={() => navigate('/reviews')}
                    className="glass-panel"
                    style={{ padding: '14px 28px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px', border: '1px solid var(--glass-border)', cursor: 'pointer', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', transition: 'all 0.3s ease' }}
                >
                    <span style={{ fontWeight: '600', fontSize: '0.95rem' }}>Read All Reviews</span>
                </button>


                <button
                    onClick={() => setShowForm(true)}
                    className="btn-primary"
                    style={{ padding: '14px 28px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.95rem', border: 'none', fontWeight: '600' }}
                >
                    <span>Share Your Experience</span>
                </button>
            </div>

            {/* Review Form Modal */}
            <AnimatePresence>
                {showForm && (
                    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowForm(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)' }} />
                        <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="glass-panel" style={{ position: 'relative', width: '100%', maxWidth: '500px', padding: '2.5rem', borderRadius: '24px', border: '1px solid var(--accent-color)', background: 'var(--bg-secondary)', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}>
                            <button onClick={() => setShowForm(false)} style={{ position: 'absolute', top: '1.5rem', right: '1.5rem', background: 'none', border: 'none', fontSize: '1.5rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>×</button>
                            <h3 style={{ margin: '0 0 0.5rem', textAlign: 'center', fontSize: '1.8rem' }}>Share Your Story</h3>
                            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '2rem' }}>Your journey inspires others.</p>
                            <form style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }} onSubmit={(e) => { e.preventDefault(); setShowForm(false); }}>
                                <input type="text" placeholder="Your Name" style={{ padding: '14px', borderRadius: '12px', border: '1px solid var(--glass-border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none', fontSize: '1rem' }} />
                                <select style={{ padding: '14px', borderRadius: '12px', border: '1px solid var(--glass-border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none', cursor: 'pointer', fontSize: '1rem' }}>
                                    <option value="">Select your Journey</option>
                                    <option value="custom">Custom Trail</option>
                                    <option value="escape">3-Day Munnar Escape</option>
                                    <option value="tea">Weekend Tea Trail</option>
                                    <option value="nature">Nature Walk</option>
                                </select>
                                <select style={{ padding: '14px', borderRadius: '12px', border: '1px solid var(--glass-border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none', cursor: 'pointer', fontSize: '1rem' }}>
                                    <option value="">Rate your experience</option>
                                    <option value="5">⭐⭐⭐⭐⭐ Unforgettable</option>
                                    <option value="4">⭐⭐⭐⭐ Great Time</option>
                                    <option value="3">⭐⭐⭐ Good</option>
                                </select>
                                <textarea placeholder="Tell us about your journey..." rows="4" style={{ padding: '14px', borderRadius: '12px', border: '1px solid var(--glass-border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none', resize: 'none', fontFamily: 'inherit', fontSize: '1rem' }} />
                                <button className="btn-primary" style={{ padding: '14px', fontSize: '1.1rem', marginTop: '1rem' }}>Publish Review</button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CommunityJourneysPage;
