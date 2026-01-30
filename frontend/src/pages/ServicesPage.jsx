import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useLocation } from 'react-router-dom';

const services = [
    { id: 1, title: '24/7 Live Support', icon: '🎧', desc: 'Always here to assist you, anytime, anywhere.' },
    { id: 2, title: 'Multi-lingual Support', icon: '🌐', desc: 'Communicating in your language for a seamless experience.' },
    { id: 3, title: 'Emergency Support', icon: '🆘', desc: 'Rapid response and assistance for any urgent situation.' },
    { id: 4, title: 'Local Insights', icon: '🏔️', desc: 'Deep knowledge about hidden gems and popular places.' },
    { id: 5, title: 'Authentic Shopping', icon: '🛍️', desc: 'Guide to the best authentic local products and souvenirs.' },
];

const ServicesPage = () => {
    const containerRef = useRef(null);
    const [isMobile, setIsMobile] = React.useState(window.innerWidth < 768);
    const location = useLocation();

    // If not on homepage (root), treat as standalone
    const isStandalone = location.pathname !== '/';

    React.useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start start', 'end end'],
    });


    // Standalone: Fit content (auto/100vh) or standard 
    // Increased height to allow "longer" animation arrival
    const height = isStandalone ? 'auto' : (isMobile ? '175vh' : '200vh');
    const stickyStyle = isStandalone ? { position: 'relative', height: 'auto', minHeight: '100vh' } : { position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' };

    return (
        <div ref={containerRef} style={{ height: height, position: 'relative', paddingTop: isStandalone ? '4rem' : '0' }}>
            <div style={{ ...stickyStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: isStandalone ? 'flex-start' : 'center', paddingTop: isStandalone ? '2rem' : '0' }}>
                <h2 style={{ fontSize: isMobile ? '2.5rem' : '3rem', marginBottom: '1rem', textAlign: 'center' }}>Know Our Services</h2>

                <div style={{
                    position: 'relative',
                    width: '100%',
                    minHeight: isStandalone ? 'auto' : '350px',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginTop: isStandalone ? '2rem' : '0',
                    flexWrap: isStandalone ? 'wrap' : 'nowrap',
                    gap: isStandalone ? '2rem' : '0' // Add gap for flex layout
                }}>
                    {services.map((service, index) => {
                        // Staggered entrance - Slower arrival
                        // Spreading start times for distinct "one after another" assembly
                        const start = index * 0.15;
                        // Duration that fills the rest of the scroll track
                        const end = start + 0.35;

                        // Single Line Horizontal Layout
                        // Center is index 2. Spacing ~250px
                        const desktopXOffset = (index - 2) * 250;
                        const desktopYOffset = 0;

                        // Mobile: Vertical stack logic
                        const mobileYOffset = (index - 2) * 200;

                        const xOffset = isMobile ? 0 : desktopXOffset;
                        // On desktop, keep Y centered. On mobile, stack.
                        const yOffset = isMobile ? mobileYOffset : 0;

                        const scrollX = useTransform(scrollYProgress, [start, end], [isMobile ? 0 : window.innerWidth, xOffset]);
                        const scrollOpacity = useTransform(scrollYProgress, [start, start + 0.1], [0, 1]); // Quick fade in
                        const scrollScale = useTransform(scrollYProgress, [end - 0.1, end + 0.1], [0.8, 1]);
                        const scrollY = useTransform(scrollYProgress, [start, end], [0, yOffset]);

                        // If standalone, use static values
                        // On standalone mobile, we might want a grid or stack layout, not absolute positioning with offsets
                        // But to strictly follow "removed animation" request, let's keep layout similar but static.

                        let style = {};

                        if (isStandalone) {
                            style = {
                                position: 'relative', // Use relative to flow in grid
                                transform: 'none',
                                opacity: 1,
                                scale: 1,
                                margin: '0', // Margin handled by gap
                                left: 'auto',
                                marginLeft: '0'
                            };
                        } else {
                            style = {
                                x: scrollX,
                                y: scrollY,
                                opacity: scrollOpacity,
                                scale: scrollScale,
                                position: 'absolute'
                            };
                        }

                        return (
                            <motion.div
                                key={service.id}
                                style={{
                                    ...style,
                                    zIndex: index,
                                    background: 'var(--glass-bg)',
                                    backdropFilter: 'blur(10px)',
                                    border: '1px solid var(--glass-border)',
                                    borderRadius: '50%',
                                    width: isMobile ? '180px' : '220px',
                                    height: isMobile ? '180px' : '220px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                                    padding: '15px',
                                    textAlign: 'center',
                                    gap: '8px'
                                }}
                            >
                                <span style={{ fontSize: '2.5rem', marginBottom: '5px' }}>{service.icon}</span>
                                <h3 style={{ fontSize: '1rem', marginBottom: '2px', fontWeight: 'bold' }}>{service.title}</h3>
                                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '5px', lineHeight: '1.2' }}>{service.desc}</p>
                                <button className="btn-primary" style={{ padding: '6px 16px', fontSize: '0.8rem', marginTop: 'auto', borderRadius: '20px' }}>Connect</button>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default ServicesPage;
