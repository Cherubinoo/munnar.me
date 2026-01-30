import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ALL_STORIES } from '../data/stories';

const SpotStoriesPage = () => {
    const navigate = useNavigate();

    return (
        <div style={{ padding: '4rem 1rem', maxWidth: '1400px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', marginBottom: '2rem' }}>
                <h2 style={{ fontSize: '2.5rem', margin: 0 }}>Explore Stories</h2>
                <a href="#" onClick={(e) => { e.preventDefault(); navigate('/all-stories'); }} style={{ color: 'var(--accent-color)', textDecoration: 'none', fontSize: '1.1rem' }}>See all stories →</a>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2rem' }}>
                {ALL_STORIES.slice(0, 3).map(story => (
                    <div key={story.id} style={{ position: 'relative', height: '350px', borderRadius: '24px', overflow: 'hidden', cursor: 'pointer' }}>
                        <img src={story.image} alt={story.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }} className="hover-scale" />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }} />
                        <div style={{ position: 'absolute', bottom: 0, left: 0, padding: '1.5rem' }}>
                            <span style={{ background: 'white', color: 'black', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>{story.time}</span>
                            <h3 style={{ color: 'white', margin: '10px 0 5px', fontSize: '1.4rem' }}>{story.name}</h3>
                            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem', margin: 0 }}>{story.story}</p>
                        </div>
                    </div>
                ))}
                {/* Collaged 'View All' Card */}
                <div
                    onClick={() => navigate('/all-stories')}
                    style={{
                        position: 'relative',
                        height: '350px',
                        borderRadius: '24px',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        background: 'rgba(255,255,255,0.03)',
                        border: '1px solid var(--glass-border)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }} className="group">

                    {/* Faded Background Icons */}
                    <div style={{ display: 'flex', position: 'absolute', opacity: 0.3, transition: 'all 0.5s ease' }} className="collage-bg">
                        <img src={ALL_STORIES[3].image} style={{ width: '100px', height: '140px', transform: 'rotate(-15deg)', borderRadius: '12px', margin: '-15px', objectFit: 'cover' }} />
                        <img src={ALL_STORIES[1].image} style={{ width: '100px', height: '140px', transform: 'rotate(5deg)', borderRadius: '12px', margin: '-15px', objectFit: 'cover' }} />
                    </div>

                    {/* Centered Text */}
                    <div style={{ zIndex: 1, textAlign: 'center' }}>
                        <span style={{ fontSize: '1.5rem', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>View All Stories</span>
                        <span style={{ fontSize: '1rem', color: 'var(--text-secondary)' }}>Explore More</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SpotStoriesPage;
