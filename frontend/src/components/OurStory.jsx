import React from 'react';

const OurStory = () => {
    return (
        <div style={{ padding: '6rem 1rem', background: 'rgba(255,255,255,0.02)' }}>
            <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
                <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>Our Story</h2>
                <p style={{ fontSize: '1.2rem', lineHeight: '1.8', color: 'var(--text-secondary)' }}>
                    We started Munnar.me with a simple belief: the best journeys are the ones you create yourself.
                    Born from a love for the misty hills of Kerala, we wanted to give travelers the power to escape the
                    generic tour packages and find their own path through the Western Ghats. Whether it's a sunrise
                    at Kolukkumalai or a quiet walk through the tea gardens, we're here to help you find it.
                </p>
            </div>
        </div>
    );
};

export default OurStory;
