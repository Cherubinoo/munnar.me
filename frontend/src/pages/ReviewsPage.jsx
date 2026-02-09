import React, { useState, useEffect } from 'react';
import { API_ENDPOINTS } from '../config/api';

const ReviewsPage = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                // Only fetch approved reviews for public display
                const response = await fetch(API_ENDPOINTS.REVIEWS);
                if (response.ok) {
                    const data = await response.json();
                    // Filter to only show approved reviews (API should handle this, but double-check)
                    const approvedReviews = (data.results || data).filter(review => 
                        review.status === 'approved' || !review.status
                    );
                    setReviews(approvedReviews);
                }
            } catch (error) {
                console.error('Failed to load reviews:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchReviews();
    }, []);

    if (loading) {
        return (
            <div style={{ padding: '8rem 1rem', maxWidth: '1400px', margin: '0 auto', minHeight: '100vh' }}>
                <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                    <h2 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Traveler Stories</h2>
                    <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto', fontSize: '1.2rem' }}>
                        Loading reviews...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div style={{ padding: '8rem 1rem', maxWidth: '1400px', margin: '0 auto', minHeight: '100vh' }}>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                <h2 style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', marginBottom: '1rem' }}>Traveler Stories</h2>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto', fontSize: 'clamp(1rem, 2vw, 1.2rem)', padding: '0 1rem' }}>
                    Hear from those who have walked the path before you. Real experiences, unforgettable moments.
                </p>
            </div>

            {reviews.length === 0 ? (
                <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: 'clamp(1rem, 2vw, 1.2rem)', padding: '0 1rem' }}>
                    No reviews yet. Be the first to share your experience!
                </div>
            ) : (
                <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 350px), 1fr))', 
                    gap: 'clamp(1rem, 3vw, 2rem)',
                    padding: '0 0.5rem'
                }}>
                    {reviews.map((review) => (
                        <div key={review.id} className="glass-panel" style={{ 
                            padding: 'clamp(1.5rem, 3vw, 2rem)', 
                            borderRadius: '24px', 
                            display: 'flex', 
                            flexDirection: 'column', 
                            gap: '1.5rem', 
                            border: '1px solid var(--glass-border)', 
                            background: 'var(--bg-secondary)' 
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                                <img src={review.image || 'https://via.placeholder.com/150'} alt={review.reviewer_name} style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--accent-color)', flexShrink: 0 }} />
                                <div style={{ minWidth: 0, flex: 1 }}>
                                    <h4 style={{ margin: 0, fontSize: 'clamp(1rem, 2vw, 1.2rem)', fontWeight: 'bold', wordBreak: 'break-word' }}>{review.reviewer_name}</h4>
                                    <span style={{ fontSize: 'clamp(0.8rem, 1.5vw, 0.9rem)', color: '#fbbf24', display: 'block', marginTop: '0.25rem' }}>{'⭐'.repeat(review.rating || 5)}</span>
                                </div>
                            </div>

                            <div>
                                <span style={{ background: 'rgba(79, 172, 254, 0.1)', color: 'var(--accent-color)', padding: '4px 12px', borderRadius: '12px', fontSize: 'clamp(0.75rem, 1.5vw, 0.85rem)', fontWeight: '600', display: 'inline-block' }}>
                                    {review.tour_type}
                                </span>
                            </div>

                            <p style={{ fontSize: 'clamp(0.9rem, 1.8vw, 1rem)', color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: '1.6', flex: 1, wordBreak: 'break-word' }}>
                                "{review.detail}"
                            </p>

                            {review.verdict && (
                                <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem', marginTop: 'auto' }}>
                                    <span style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#4ade80', padding: '6px 14px', borderRadius: '20px', fontSize: 'clamp(0.8rem, 1.5vw, 0.9rem)', fontWeight: 'bold', display: 'inline-block' }}>
                                        Verdict: {review.verdict}
                                    </span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ReviewsPage;
