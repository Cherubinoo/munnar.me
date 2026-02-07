import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const DeleteWidget = ({ onDelete, style }) => {
    const [status, setStatus] = useState('idle'); // idle, confirming, deleting

    const handleClick = async (e) => {
        e.stopPropagation();

        if (status === 'idle') {
            setStatus('confirming');
            // Auto reset if not clicked again
            setTimeout(() => {
                setStatus(prev => prev === 'confirming' ? 'idle' : prev);
            }, 3000);
        } else if (status === 'confirming') {
            setStatus('deleting');
            try {
                await onDelete();
                // Component typically unmounts here if delete succeeds, 
                // but reset just in case
                setStatus('idle');
            } catch (error) {
                console.error("Delete widget failed", error);
                setStatus('idle');
            }
        }
    };

    return (
        <button
            onClick={handleClick}
            style={{
                background: status === 'confirming' ? '#fee2e2' : 'transparent',
                border: status === 'confirming' ? '1px solid #ef4444' : '1px solid #ef4444',
                color: '#ef4444',
                padding: '8px 16px',
                borderRadius: '20px',
                cursor: 'pointer',
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                transition: 'all 0.3s ease',
                overflow: 'hidden',
                minWidth: status === 'confirming' ? '140px' : '100px',
                justifyContent: 'center',
                ...style // overwrite styles if needed
            }}
        >
            <AnimatePresence mode="wait">
                {status === 'idle' && (
                    <motion.div
                        key="idle"
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                        <span>🗑️</span> Delete
                    </motion.div>
                )}
                {status === 'confirming' && (
                    <motion.div
                        key="confirming"
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold' }}
                    >
                        <span>⚠️</span> Sure?
                    </motion.div>
                )}
                {status === 'deleting' && (
                    <motion.div
                        key="deleting"
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                        <span>⏳</span> ...
                    </motion.div>
                )}
            </AnimatePresence>
        </button>
    );
};

export default DeleteWidget;
