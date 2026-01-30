import React from 'react';
import { CUSTOMER_REVIEWS } from '../data/reviews';

const ReviewsPage = () => {
    return (
        <div style={{ padding: '8rem 1rem', maxWidth: '1400px', margin: '0 auto', minHeight: '100vh' }}>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                <h2 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Traveler Stories</h2>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto', fontSize: '1.2rem' }}>
                    Hear from those who have walked the path before you. Real experiences, unforgettable moments.
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>
                {CUSTOMER_REVIEWS.map((review) => (
                    <div key={review.id} className="glass-panel" style={{ padding: '2rem', borderRadius: '24px', display: 'flex', flexDirection: 'column', gap: '1.5rem', border: '1px solid var(--glass-border)', background: 'var(--bg-secondary)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <img src={review.image} alt={review.name} style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--accent-color)' }} />
                            <div>
                                <h4 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 'bold' }}>{review.name}</h4>
                                <span style={{ fontSize: '0.9rem', color: '#fbbf24' }}>⭐⭐⭐⭐⭐</span>
                            </div>
                        </div>

                        <div>
                            <span style={{ background: 'rgba(79, 172, 254, 0.1)', color: 'var(--accent-color)', padding: '4px 12px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: '600' }}>
                                {review.tour}
                            </span>
                        </div>

                        <p style={{ fontSize: '1rem', color: 'var(--text-secondary)', fontStyle: 'italic', lineHeight: '1.6', flex: 1 }}>
                            "{review.detail}"
                        </p>

                        <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem', marginTop: 'auto' }}>
                            <span style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#4ade80', padding: '6px 14px', borderRadius: '20px', fontSize: '0.9rem', fontWeight: 'bold', display: 'inline-block' }}>
                                Verdict: {review.verdict}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ReviewsPage;
