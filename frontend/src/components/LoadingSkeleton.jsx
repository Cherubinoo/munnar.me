import React from 'react';
import { motion } from 'framer-motion';

const LoadingSkeleton = ({ width = '100%', height = '20px', borderRadius = '8px' }) => {
    return (
        <motion.div
            animate={{
                opacity: [0.5, 1, 0.5],
            }}
            transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut'
            }}
            style={{
                width,
                height,
                borderRadius,
                background: 'linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%)',
                backgroundSize: '200% 100%'
            }}
        />
    );
};

export const CardSkeleton = () => (
    <div style={{ padding: '1.5rem', background: 'white', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
        <LoadingSkeleton width="60%" height="24px" borderRadius="6px" />
        <LoadingSkeleton width="100%" height="16px" borderRadius="6px" style={{ marginTop: '12px' }} />
        <LoadingSkeleton width="80%" height="16px" borderRadius="6px" style={{ marginTop: '8px' }} />
    </div>
);

export const ListSkeleton = ({ count = 3 }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {Array.from({ length: count }).map((_, i) => (
            <CardSkeleton key={i} />
        ))}
    </div>
);

export default LoadingSkeleton;

