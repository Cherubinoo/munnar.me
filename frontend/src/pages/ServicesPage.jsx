import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { API_ENDPOINTS } from '../config/api';

const defaultServices = [
    { id: 1, title: '24/7 Live Support', icon: '🎧', desc: 'Always here to assist you, anytime, anywhere.' },
    { id: 2, title: 'Multi-lingual Support', icon: '🌐', desc: 'Communicating in your language for a seamless experience.' },
    { id: 3, title: 'Emergency Support', icon: '🆘', desc: 'Rapid response and assistance for any urgent situation.' },
    { id: 4, title: 'Local Insights', icon: '🏔️', desc: 'Deep knowledge about hidden gems and popular places.' },
    { id: 5, title: 'Authentic Shopping', icon: '🛍️', desc: 'Guide to the best authentic local products and souvenirs.' },
];

const defaultContact = {
    phone: '+91 9876543210',
    email: 'support@munnar.me',
    address: 'Munnar, Kerala, India'
};

const ServicesPage = () => {
    const containerRef = useRef(null);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const [showConnectModal, setShowConnectModal] = useState(false);
    const [services, setServices] = useState([]);
    const [contact, setContact] = useState({ phone: '', email: '', address: '' });
    const location = useLocation();

    const isStandalone = location.pathname !== '/';

    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 768);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    // Load content from database API
    // Load content from database API
    useEffect(() => {
        const fetchContent = async () => {
            try {
                const response = await fetch(API_ENDPOINTS.CONTENT_SERVICES);
                if (response.ok) {
                    const data = await response.json();

                    if (data.items && Array.isArray(data.items)) {
                        // Validate and map items to prevent crashes
                        const validItems = data.items.filter(item => item && item.id).map(item => ({
                            ...item,
                            title: item.title || 'Service',
                            icon: item.icon || '✨',
                            desc: item.desc || '',
                            // Ensure order is respected if needed, though backend sorts by order
                        }));

                        if (validItems.length > 0) {
                            setServices(validItems);
                        } else {
                            // Only use default if API returns empty and no data exists
                            setServices(defaultServices);
                        }
                    }

                    setContact({
                        phone: data.contact_phone || '',
                        email: data.contact_email || '',
                        address: data.contact_address || ''
                    });
                }
            } catch (error) {
                console.error('Failed to load content from API');
            }
        };
        fetchContent();
    }, []);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start end', 'end end']
    });

    const stickyStyle = isStandalone
        ? { position: 'relative', height: 'auto', minHeight: '100vh' }
        : { position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' };

    const handleConnect = () => {
        setShowConnectModal(true);
    };

    const handleCall = () => {
        window.location.href = `tel:${contact.phone.replace(/\s/g, '')}`;
        setShowConnectModal(false);
    };

    const handleEmail = () => {
        window.location.href = `mailto:${contact.email}`;
        setShowConnectModal(false);
    };

    return (
        <div ref={containerRef} style={{ height: isStandalone ? 'auto' : '300vh', position: 'relative', paddingTop: isStandalone ? '4rem' : '0' }}>
            <div style={{ ...stickyStyle, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', paddingTop: isStandalone ? '6rem' : '20vh', overflowY: 'hidden' }}>
                <h2 style={{ fontSize: isMobile ? '2.5rem' : '3rem', marginBottom: '4rem', textAlign: 'center', marginTop: isMobile ? '2rem' : '0' }}>Know Our Services</h2>

                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    justifyContent: 'center',
                    gap: isMobile ? '1.5rem' : '2.5rem',
                    maxWidth: '1200px',
                    padding: '1rem',
                    width: '100%'
                }}>
                    {services.map((service, index) => (
                        <ServiceCard
                            key={service.id}
                            service={service}
                            index={index}
                            scrollYProgress={scrollYProgress}
                            isMobile={isMobile}
                            isStandalone={isStandalone}
                            onConnect={handleConnect}
                        />
                    ))}
                </div>
            </div>

            {/* Connect Modal */}
            <AnimatePresence>
                {showConnectModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowConnectModal(false)}
                        style={{
                            position: 'fixed',
                            inset: 0,
                            background: 'rgba(0,0,0,0.7)',
                            backdropFilter: 'blur(5px)',
                            zIndex: 1000,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '1rem'
                        }}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            style={{
                                background: 'rgba(30, 41, 59, 0.95)',
                                borderRadius: '24px',
                                padding: '2rem',
                                maxWidth: '400px',
                                width: '100%',
                                border: '1px solid rgba(255,255,255,0.1)',
                                boxShadow: '0 25px 50px rgba(0,0,0,0.5)'
                            }}
                        >
                            <h3 style={{
                                textAlign: 'center',
                                marginBottom: '1.5rem',
                                color: 'white',
                                fontSize: '1.5rem',
                                fontWeight: '600'
                            }}>
                                How would you like to connect?
                            </h3>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                {/* Call Option */}
                                <button
                                    onClick={handleCall}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '1rem',
                                        padding: '1.25rem 1.5rem',
                                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                                        border: 'none',
                                        borderRadius: '16px',
                                        cursor: 'pointer',
                                        transition: 'transform 0.2s, box-shadow 0.2s',
                                        boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'scale(1.02)';
                                        e.currentTarget.style.boxShadow = '0 8px 25px rgba(16, 185, 129, 0.4)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'scale(1)';
                                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(16, 185, 129, 0.3)';
                                    }}
                                >
                                    <div style={{
                                        width: '50px',
                                        height: '50px',
                                        background: 'rgba(255,255,255,0.2)',
                                        borderRadius: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '1.5rem'
                                    }}>
                                        📞
                                    </div>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{ color: 'white', fontWeight: '600', fontSize: '1.1rem', marginBottom: '2px' }}>
                                            Call Us
                                        </div>
                                        <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>
                                            {contact.phone}
                                        </div>
                                    </div>
                                </button>

                                {/* Email Option */}
                                <button
                                    onClick={handleEmail}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '1rem',
                                        padding: '1.25rem 1.5rem',
                                        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                                        border: 'none',
                                        borderRadius: '16px',
                                        cursor: 'pointer',
                                        transition: 'transform 0.2s, box-shadow 0.2s',
                                        boxShadow: '0 4px 15px rgba(59, 130, 246, 0.3)'
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.transform = 'scale(1.02)';
                                        e.currentTarget.style.boxShadow = '0 8px 25px rgba(59, 130, 246, 0.4)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.transform = 'scale(1)';
                                        e.currentTarget.style.boxShadow = '0 4px 15px rgba(59, 130, 246, 0.3)';
                                    }}
                                >
                                    <div style={{
                                        width: '50px',
                                        height: '50px',
                                        background: 'rgba(255,255,255,0.2)',
                                        borderRadius: '12px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '1.5rem'
                                    }}>
                                        ✉️
                                    </div>
                                    <div style={{ textAlign: 'left' }}>
                                        <div style={{ color: 'white', fontWeight: '600', fontSize: '1.1rem', marginBottom: '2px' }}>
                                            Email Us
                                        </div>
                                        <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem' }}>
                                            {contact.email}
                                        </div>
                                    </div>
                                </button>
                            </div>

                            {/* Close Button */}
                            <button
                                onClick={() => setShowConnectModal(false)}
                                style={{
                                    width: '100%',
                                    marginTop: '1.5rem',
                                    padding: '12px',
                                    background: 'rgba(255,255,255,0.1)',
                                    border: '1px solid rgba(255,255,255,0.2)',
                                    borderRadius: '12px',
                                    color: 'rgba(255,255,255,0.7)',
                                    cursor: 'pointer',
                                    fontSize: '0.95rem',
                                    transition: 'background 0.2s'
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
                                onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                            >
                                Cancel
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

const ServiceCard = ({ service, index, scrollYProgress, isMobile, isStandalone, onConnect }) => {
    const start = 0.1 + (index * 0.15);
    const end = start + 0.15;

    const xPos = useTransform(scrollYProgress, [start, end], ['100vw', '0vw']);
    const opacity = useTransform(scrollYProgress, [start, end], [0, 1]);
    const scale = useTransform(scrollYProgress, [start, end], [0.5, 1]);

    // Always show bubbles, but animate only when not standalone
    const style = isStandalone ? { opacity: 1, scale: 1 } : { x: xPos, opacity: opacity, scale: scale };

    return (
        <motion.div
            style={{
                ...style,
                width: isMobile ? '200px' : '280px',
                height: isMobile ? '200px' : '280px',
                background: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(10px)',
                border: '1px solid var(--glass-border)',
                borderRadius: '50%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: '1.5rem',
                boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
                flex: '0 0 auto'
            }}
        >
            <div style={{ fontSize: isMobile ? '2.2rem' : '3rem', marginBottom: '0.5rem', filter: 'drop-shadow(0 0 10px var(--accent-glow))' }}>
                {service.icon}
            </div>
            <h3 style={{ fontSize: isMobile ? '1rem' : '1.3rem', marginBottom: '0.2rem', fontWeight: 'bold' }}>{service.title}</h3>
            {!isMobile && (
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.2', marginBottom: '0.5rem' }}>
                    {service.desc}
                </p>
            )}
            <button
                className="btn-primary"
                style={{ marginTop: 'auto', padding: '8px 20px', borderRadius: '20px', fontSize: '0.9rem' }}
                onClick={onConnect}
            >
                Connect
            </button>
        </motion.div>
    );
};

export default ServicesPage;
