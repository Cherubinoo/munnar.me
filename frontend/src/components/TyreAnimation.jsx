import React from 'react';
import { motion } from 'framer-motion';

const TyreAnimation = () => {
    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 3000,
            background: 'rgba(240, 240, 240, 0.95)',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            backdropFilter: 'blur(10px)'
        }}>
            <div style={{ position: 'relative', width: '100%', height: '150px', overflow: 'hidden', display: 'flex', alignItems: 'center' }}>
                <motion.div
                    initial={{ x: '-20vw', rotate: 0 }}
                    animate={{ x: '120vw', rotate: 1080 }}
                    transition={{ duration: 2.5, ease: "linear" }}
                    style={{
                        width: '120px', height: '120px',
                        position: 'absolute', top: '15px'
                    }}
                >
                    {/* Tyre SVG */}
                    <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.3))' }}>
                        {/* Outer Tire */}
                        <circle cx="50" cy="50" r="42" stroke="#1f2937" strokeWidth="12" />
                        <circle cx="50" cy="50" r="48" stroke="#374151" strokeWidth="2" strokeDasharray="5 5" />

                        {/* Rim */}
                        <circle cx="50" cy="50" r="28" fill="#d1d5db" stroke="#9ca3af" strokeWidth="2" />
                        <circle cx="50" cy="50" r="10" fill="#4b5563" />

                        {/* Spokes */}
                        <g stroke="#9ca3af" strokeWidth="4" strokeLinecap="round">
                            <line x1="50" y1="22" x2="50" y2="78" />
                            <line x1="22" y1="50" x2="78" y2="50" />
                            <line x1="30" y1="30" x2="70" y2="70" />
                            <line x1="70" y1="30" x2="30" y2="70" />
                        </g>
                    </svg>
                </motion.div>

                {/* Road Line */}
                <div style={{ position: 'absolute', bottom: '0', left: 0, right: 0, height: '4px', background: 'var(--text-secondary)', opacity: 0.3 }} />
            </div>

            <motion.h2
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.2, duration: 0.5, type: 'spring' }}
                style={{
                    fontSize: '2.5rem',
                    color: 'var(--text-primary)',
                    fontWeight: '800',
                    marginTop: '1rem',
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    textAlign: 'center'
                }}
            >
                Successfully Created!
            </motion.h2>
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.6 }}
                style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}
            >
                Get ready to roll...
            </motion.p>
        </div>
    );
};

export default TyreAnimation;
