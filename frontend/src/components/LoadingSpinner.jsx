import React from 'react';
import { motion } from 'framer-motion';

const LoadingSpinner = ({ size = 40, color = '#3b82f6' }) => {
    return (
        <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem'
        }}>
            <motion.div
                animate={{ rotate: 360 }}
                transition={{
                    duration: 1,
                    repeat: Infinity,
                    ease: 'linear'
                }}
                style={{
                    width: size,
                    height: size,
                    border: `4px solid ${color}20`,
                    borderTop: `4px solid ${color}`,
                    borderRadius: '50%'
                }}
            />
        </div>
    );
};

export default LoadingSpinner;

