import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { API_ENDPOINTS } from '../config/api';
import { useAuth } from '../context/AuthContext';

const defaultContent = {
    title: 'Community Journeys',
    description: 'Trusted by thousands of travelers who found their own path.',
    headerImage: ''
};

const CommunityJourneysPage = () => {
    const [showForm, setShowForm] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();
    const [content, setContent] = useState(defaultContent);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [submitSuccess, setSubmitSuccess] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        reviewer_name: '',
        tour_type: '',
        rating: 5,
        detail: '',
        verdict: ''
    });

    const fetchReviews = async () => {
        try {
            const reviewsRes = await fetch(API_ENDPOINTS.REVIEWS);
            if (reviewsRes.ok) {
                const data = await reviewsRes.json();
                setReviews(data.results || data);
            }
        } catch (error) {
            console.error('Failed to load reviews', error);
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch content
                const contentRes = await fetch(API_ENDPOINTS.CONTENT_COMMUNITY);
                if (contentRes.ok) {
                    const data = await contentRes.json();
                    setContent(prev => ({
                        ...prev,
                        title: data.title || prev.title,
                        description: data.description || prev.description,
                        headerImage: data.header_image || prev.headerImage
                    }));
                }

                // Fetch Reviews
                await fetchReviews();
            } catch (error) {
                console.error('Failed to load community data', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setSubmitError('');
        setSubmitSuccess(false);

        // Validation
        if (!formData.reviewer_name || !formData.detail) {
            setSubmitError('Please fill in your name and review.');
            setSubmitting(false);
            return;
        }

        try {
            const reviewPayload = {
                reviewer_name: formData.reviewer_name,
                tour_type: formData.tour_type || 'General Visit',
                rating: parseInt(formData.rating) || 5,
                detail: formData.detail,
                verdict: formData.verdict || 'Recommended',
                user: user?.id || null
            };

            const token = localStorage.getItem('token');
            const response = await fetch(API_ENDPOINTS.REVIEWS, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': token ? `Bearer ${token}` : ''
                },
                body: JSON.stringify(reviewPayload)
            });

            if (response.ok) {
                const reviewData = await response.json();
                setSubmitSuccess(true);
                // Reset form
                setFormData({
                    reviewer_name: '',
                    tour_type: '',
                    rating: 5,
                    detail: '',
                    verdict: ''
                });
                // Note: Review is pending approval, so it won't appear in the list yet
                // Don't refresh reviews here since the new review is pending
                // Close modal after brief delay
                setTimeout(() => {
                    setShowForm(false);
                    setSubmitSuccess(false);
                }, 3000); // Longer delay to show success message
            } else {
                const errorData = await response.json();
                setSubmitError(errorData.detail || 'Failed to submit review. Please try again.');
            }
        } catch (error) {
            console.error('Review submission error:', error);
            setSubmitError('Network error. Please check your connection.');
        } finally {
            setSubmitting(false);
        }
    };

    // Create marquee list from fetched reviews (triple it for smooth loop)
    const marqueeReviews = reviews.length > 0 ? [...reviews, ...reviews, ...reviews] : [];

    return (
        <div style={{ padding: 'clamp(3rem, 8vw, 6rem) 0', maxWidth: '100%', overflow: 'hidden' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto clamp(2rem, 4vw, 3rem)', padding: '0 clamp(1rem, 3vw, 1rem)' }}>
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', textAlign: 'center', marginBottom: '1rem', fontWeight: 'bold' }}>{content.title}</h2>
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto', fontSize: 'clamp(0.95rem, 2vw, 1.1rem)', lineHeight: '1.6', padding: '0 1rem' }}>
                        {content.description}
                    </p>
                </motion.div>
            </div>

            {/* Header Image if available */}
            {content.headerImage && (
                <div style={{ maxWidth: '1400px', margin: '0 auto clamp(2rem, 4vw, 3rem)', padding: '0 clamp(1rem, 3vw, 1rem)' }}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        style={{ borderRadius: '24px', overflow: 'hidden', height: 'clamp(250px, 40vw, 350px)', boxShadow: '0 20px 40px rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)' }}
                    >
                        <img src={content.headerImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </motion.div>
                </div>
            )}

            {/* Marquee Banner */}
            <div style={{ position: 'relative', width: '100%', overflow: 'hidden', maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)' }}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Loading experiences...</div>
                ) : marqueeReviews.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>Be the first to share your journey!</div>
                ) : (
                    <motion.div
                        style={{ display: 'flex', gap: '2rem', width: 'max-content', padding: '0 2rem' }}
                        animate={{ x: ['0%', '-33.33%'] }}
                        transition={{ repeat: Infinity, ease: 'linear', duration: Math.max(30, marqueeReviews.length * 5) }}
                    >
                        {marqueeReviews.map((review, i) => (
                            <div key={`${review.id}-${i}`} className="glass-panel" style={{ width: 'min(90vw, 400px)', padding: 'clamp(1.5rem, 3vw, 2rem)', borderRadius: '30px', display: 'flex', gap: 'clamp(1rem, 2vw, 1.5rem)', alignItems: 'start', flexShrink: 0, border: '1px solid rgba(255,255,255,0.05)' }}>
                                <img src={review.image || 'https://via.placeholder.com/150'} alt={review.reviewer_name} style={{ width: 'clamp(50px, 8vw, 60px)', height: 'clamp(50px, 8vw, 60px)', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--accent-color)', flexShrink: 0 }} />
                                <div style={{ minWidth: 0, flex: 1 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px', flexWrap: 'wrap', gap: '0.5rem' }}>
                                        <h4 style={{ margin: 0, fontSize: 'clamp(0.95rem, 2vw, 1.1rem)', wordBreak: 'break-word' }}>{review.reviewer_name}</h4>
                                        <span style={{ fontSize: 'clamp(0.7rem, 1.5vw, 0.8rem)', color: '#fbbf24', whiteSpace: 'nowrap' }}>{'⭐'.repeat(review.rating || 5)}</span>
                                    </div>
                                    <p style={{ margin: '0 0 10px', fontSize: 'clamp(0.75rem, 1.5vw, 0.85rem)', color: 'var(--accent-color)' }}>{review.tour_type}</p>
                                    <p style={{ fontSize: 'clamp(0.85rem, 1.8vw, 0.95rem)', color: 'var(--text-secondary)', fontStyle: 'italic', marginBottom: '1.5rem', lineHeight: '1.6', wordBreak: 'break-word' }}>"{review.detail}"</p>
                                    {review.verdict && <span style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#4ade80', padding: '6px 14px', borderRadius: '20px', fontSize: 'clamp(0.7rem, 1.5vw, 0.8rem)', fontWeight: 'bold', display: 'inline-block' }}>{review.verdict}</span>}
                                </div>
                            </div>
                        ))}
                    </motion.div>
                )}
            </div>

            {/* Bottom Actions */}
            <div style={{ maxWidth: '1400px', margin: 'clamp(2rem, 4vw, 3rem) auto 0', padding: '0 clamp(1rem, 3vw, 1rem)', display: 'flex', justifyContent: 'center', gap: 'clamp(1rem, 2vw, 1.5rem)', flexWrap: 'wrap' }}>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => navigate('/reviews')}
                    className="glass-panel"
                    style={{ padding: 'clamp(12px, 2vw, 16px) clamp(24px, 4vw, 32px)', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '10px', border: '1px solid var(--glass-border)', cursor: 'pointer', background: 'rgba(255,255,255,0.05)', color: 'var(--text-primary)', fontSize: 'clamp(0.9rem, 1.8vw, 1rem)' }}
                >
                    <span style={{ fontWeight: '600' }}>Read All Reviews</span>
                </motion.button>

                <motion.button
                    whileHover={{ scale: 1.05, boxShadow: '0 0 20px var(--accent-glow)' }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowForm(true)}
                    className="btn-primary"
                    style={{ padding: 'clamp(12px, 2vw, 16px) clamp(24px, 4vw, 32px)', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: 'clamp(0.9rem, 1.8vw, 1rem)', border: 'none', fontWeight: 'bold' }}
                >
                    <span>Share Your Experience</span>
                </motion.button>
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

                            {submitSuccess && (
                                <div style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#4ade80', padding: '12px', borderRadius: '8px', marginBottom: '1rem', textAlign: 'center', lineHeight: '1.6' }}>
                                    ✅ Review submitted successfully!<br />
                                    <span style={{ fontSize: '0.9rem', opacity: 0.9 }}>Your review is pending approval and will be visible to all users once approved by our admin team.</span>
                                </div>
                            )}

                            {submitError && (
                                <div style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', padding: '12px', borderRadius: '8px', marginBottom: '1rem', textAlign: 'center' }}>
                                    {submitError}
                                </div>
                            )}

                            <form style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }} onSubmit={handleSubmitReview}>
                                <input
                                    type="text"
                                    name="reviewer_name"
                                    value={formData.reviewer_name}
                                    onChange={handleInputChange}
                                    placeholder="Your Name"
                                    style={{ padding: '14px', borderRadius: '12px', border: '1px solid var(--glass-border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none', fontSize: '1rem' }}
                                    required
                                />
                                <select
                                    name="tour_type"
                                    value={formData.tour_type}
                                    onChange={handleInputChange}
                                    style={{ padding: '14px', borderRadius: '12px', border: '1px solid var(--glass-border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none', cursor: 'pointer', fontSize: '1rem' }}
                                >
                                    <option value="">Select your Journey</option>
                                    <option value="Custom Trail">Custom Trail</option>
                                    <option value="3-Day Munnar Escape">3-Day Munnar Escape</option>
                                    <option value="Weekend Tea Trail">Weekend Tea Trail</option>
                                    <option value="Nature Walk">Nature Walk</option>
                                </select>
                                <select
                                    name="rating"
                                    value={formData.rating}
                                    onChange={handleInputChange}
                                    style={{ padding: '14px', borderRadius: '12px', border: '1px solid var(--glass-border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none', cursor: 'pointer', fontSize: '1rem' }}
                                >
                                    <option value="5">⭐⭐⭐⭐⭐ Unforgettable</option>
                                    <option value="4">⭐⭐⭐⭐ Great Time</option>
                                    <option value="3">⭐⭐⭐ Good</option>
                                    <option value="2">⭐⭐ Could Be Better</option>
                                    <option value="1">⭐ Not Recommended</option>
                                </select>
                                <input
                                    type="text"
                                    name="verdict"
                                    value={formData.verdict}
                                    onChange={handleInputChange}
                                    placeholder="Your Verdict (e.g., Must Visit, Ideal Visit)"
                                    style={{ padding: '14px', borderRadius: '12px', border: '1px solid var(--glass-border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none', fontSize: '1rem' }}
                                />
                                <textarea
                                    name="detail"
                                    value={formData.detail}
                                    onChange={handleInputChange}
                                    placeholder="Tell us about your journey..."
                                    rows="4"
                                    style={{ padding: '14px', borderRadius: '12px', border: '1px solid var(--glass-border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', outline: 'none', resize: 'none', fontFamily: 'inherit', fontSize: '1rem' }}
                                    required
                                />
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    style={{ padding: '14px', fontSize: '1.1rem', marginTop: '1rem', opacity: submitting ? 0.7 : 1 }}
                                    disabled={submitting}
                                >
                                    {submitting ? 'Submitting...' : 'Publish Review'}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CommunityJourneysPage;
