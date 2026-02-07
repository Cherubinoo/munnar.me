import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_ENDPOINTS } from '../config/api';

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

    return (
        <div style={{ padding: '4rem 1rem', maxWidth: '1400px', margin: '0 auto' }}>
            {/* Header with dynamic content */}
            <div style={{ marginBottom: '3rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', marginBottom: '1rem' }}>
                    <h2 style={{ fontSize: '2.5rem', margin: 0 }}>{content.title}</h2>
                    <a href="#" onClick={(e) => { e.preventDefault(); navigate('/all-stories'); }} style={{ color: 'var(--accent-color)', textDecoration: 'none', fontSize: '1.1rem' }}>See all stories →</a>
                </div>
                {content.description && (
                    <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', margin: 0 }}>{content.description}</p>
                )}
            </div>

            {/* Header Image if available */}
            {content.headerImage && (
                <div style={{ marginBottom: '3rem', borderRadius: '24px', overflow: 'hidden', height: '300px' }}>
                    <img src={content.headerImage} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
                {loading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} style={{ height: '350px', borderRadius: '24px', background: 'rgba(255,255,255,0.05)' }} />
                    ))
                ) : displayStories.length === 0 ? (
                    <div style={{ gridColumn: 'span 4', textAlign: 'center', color: 'var(--text-secondary)' }}>No stories found.</div>
                ) : (
                    displayStories.map(story => (
                        <div key={story.id} style={{ position: 'relative', height: '350px', borderRadius: '24px', overflow: 'hidden', cursor: 'pointer' }}>
                            <img
                                src={story.image || (story.spot && story.spot.image) || '/frames/1.png'}
                                alt={story.title}
                                onError={(e) => { e.target.onerror = null; e.target.src = '/frames/1.png'; }}
                                style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }}
                                className="hover-scale"
                            />
                            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)' }} />
                            <div style={{ position: 'absolute', bottom: 0, left: 0, padding: '1.5rem' }}>
                                <span style={{ background: 'white', color: 'black', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                    {story.time_of_day}
                                    {story.specific_time && ` • ${story.specific_time.slice(0, 5)}`}
                                </span>
                                <h3 style={{ color: 'white', margin: '10px 0 5px', fontSize: '1.4rem' }}>{story.title}</h3>
                                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem', margin: 0 }}>{(story.story_text || '').substring(0, 80)}...</p>
                            </div>
                        </div>
                    ))
                )}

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

                    {/* Faded Background Icons (Using first two available stories or generic) */}
                    <div style={{ display: 'flex', position: 'absolute', opacity: 0.3, transition: 'all 0.5s ease' }} className="collage-bg">
                        {stories[0] && <img src={stories[0].image || (stories[0].spot && stories[0].spot.image)} alt="" onError={(e) => { e.target.onerror = null; e.target.src = '/frames/1.png'; }} style={{ width: '100px', height: '140px', transform: 'rotate(-15deg)', borderRadius: '12px', margin: '-15px', objectFit: 'cover' }} />}
                        {stories[1] && <img src={stories[1].image || (stories[1].spot && stories[1].spot.image)} alt="" onError={(e) => { e.target.onerror = null; e.target.src = '/frames/1.png'; }} style={{ width: '100px', height: '140px', transform: 'rotate(5deg)', borderRadius: '12px', margin: '-15px', objectFit: 'cover' }} />}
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
