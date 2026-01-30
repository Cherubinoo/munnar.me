import React from 'react';
import { ALL_STORIES } from '../data/stories';

const AllStoriesPage = () => {
    return (
        <div style={{ padding: '8rem 1rem', maxWidth: '1400px', margin: '0 auto', minHeight: '100vh' }}>
            <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
                <h2 style={{ fontSize: '3rem', marginBottom: '1rem' }}>Explore All Stories</h2>
                <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto', fontSize: '1.2rem' }}>
                    Every spot has a story. Discover the legends, the beauty, and the moments that await you.
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '2rem' }}>
                {ALL_STORIES.map(story => (
                    <div key={story.id} className="glass-panel" style={{ position: 'relative', height: '400px', borderRadius: '24px', overflow: 'hidden', cursor: 'pointer', border: '1px solid var(--glass-border)' }}>
                        <img src={story.image} alt={story.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }} className="hover-scale" />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.9), transparent)' }} />
                        <div style={{ position: 'absolute', bottom: 0, left: 0, padding: '2rem' }}>
                            <span style={{ background: 'white', color: 'black', padding: '6px 16px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 'bold' }}>{story.time}</span>
                            <h3 style={{ color: 'white', margin: '15px 0 10px', fontSize: '1.6rem' }}>{story.name}</h3>
                            <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '1rem', margin: 0, lineHeight: '1.5' }}>{story.story}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AllStoriesPage;
