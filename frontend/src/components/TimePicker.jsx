import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const TimePicker = ({ value, onChange, onClose, position }) => {
    // Value format: "HH:mm" (24-hour)
    // Internal state mainly tracks mode ('hour' or 'minute') and the current selection
    const [mode, setMode] = useState('hour'); // 'hour' | 'minute'
    const [hours, setHours] = useState(12);
    const [minutes, setMinutes] = useState(0);
    const [isPm, setIsPm] = useState(false);

    useEffect(() => {
        if (value) {
            const [h, m] = value.split(':').map(Number);
            setHours(h % 12 || 12);
            setMinutes(m);
            setIsPm(h >= 12);
        } else {
            // Default to roughly current time or 12:00 PM
            const now = new Date();
            setHours(now.getHours() % 12 || 12);
            setMinutes(now.getMinutes());
            setIsPm(now.getHours() >= 12);
        }
    }, [value]);

    const handleClockClick = (e, radius, isInner = false) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const x = e.clientX - rect.left - centerX;
        const y = e.clientY - rect.top - centerY;

        // Calculate angle (0 is at 3 o'clock, we want 0 at 12 o'clock)
        let angle = Math.atan2(y, x) * (180 / Math.PI) + 90;
        if (angle < 0) angle += 360;

        if (mode === 'hour') {
            let h = Math.round(angle / 30);
            if (h === 0) h = 12;
            setHours(h);
            setMode('minute'); // Auto-advance
        } else {
            let m = Math.round(angle / 6);
            if (m === 60) m = 0;
            setMinutes(m);
        }
    };

    const handleSave = () => {
        let h = hours;
        if (isPm && h !== 12) h += 12;
        if (!isPm && h === 12) h = 0;

        const formattedH = h.toString().padStart(2, '0');
        const formattedM = minutes.toString().padStart(2, '0');
        onChange(`${formattedH}:${formattedM}`);
        onClose();
    };

    // Calculate hand rotation
    const handRotation = mode === 'hour'
        ? (hours % 12) * 30
        : minutes * 6;

    // Clock numbers
    const renderClockNumbers = () => {
        const nums = [];
        const count = mode === 'hour' ? 12 : 12;
        const step = mode === 'hour' ? 1 : 5;

        for (let i = 1; i <= count; i++) {
            const val = i * step;
            const displayVal = mode === 'hour' ? i : (val === 60 ? '00' : val);
            const angle = (i * 30) - 90; // Start from 12 o'clock
            const rad = angle * (Math.PI / 180);
            const radius = 100; // Distance from center
            const x = 128 + Math.cos(rad) * radius;
            const y = 128 + Math.sin(rad) * radius;

            const isSelected = mode === 'hour' ? hours === i : (minutes === (val === 60 ? 0 : val));

            nums.push(
                <div
                    key={i}
                    style={{
                        position: 'absolute',
                        left: x,
                        top: y,
                        width: '32px',
                        height: '32px',
                        marginLeft: '-16px',
                        marginTop: '-16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '50%',
                        background: isSelected ? 'var(--accent-color)' : 'transparent',
                        color: isSelected ? 'black' : 'white',
                        fontWeight: isSelected ? 'bold' : 'normal',
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        transition: 'all 0.2s',
                        zIndex: 2
                    }}
                    onClick={(e) => {
                        e.stopPropagation();
                        if (mode === 'hour') {
                            setHours(i);
                            setMode('minute');
                        } else {
                            setMinutes(val === 60 ? 0 : val);
                        }
                    }}
                >
                    {displayVal}
                </div>
            );
        }
        return nums;
    };

    return (
        <>
            <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 99 }} onClick={onClose} />
            <div style={{
                position: 'absolute',
                zIndex: 100,
                top: position ? position.y : '50%',
                left: position ? position.x : '50%',
                transform: position ? 'none' : 'translate(-50%, -50%)',
            }}>
                <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    style={{
                        background: '#1f2937',
                        padding: '20px',
                        borderRadius: '24px',
                        width: '320px',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                        border: '1px solid rgba(255,255,255,0.1)'
                    }}
                >
                    {/* Header Display */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '20px' }}>
                        <div
                            onClick={() => setMode('hour')}
                            style={{
                                fontSize: '2.5rem',
                                fontWeight: 'bold',
                                color: mode === 'hour' ? 'var(--accent-color)' : 'rgba(255,255,255,0.5)',
                                cursor: 'pointer'
                            }}
                        >
                            {hours.toString().padStart(2, '0')}
                        </div>
                        <span style={{ fontSize: '2.5rem', color: 'rgba(255,255,255,0.5)' }}>:</span>
                        <div
                            onClick={() => setMode('minute')}
                            style={{
                                fontSize: '2.5rem',
                                fontWeight: 'bold',
                                color: mode === 'minute' ? 'var(--accent-color)' : 'rgba(255,255,255,0.5)',
                                cursor: 'pointer'
                            }}
                        >
                            {minutes.toString().padStart(2, '0')}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', marginLeft: '10px' }}>
                            <button
                                onClick={() => setIsPm(false)}
                                style={{
                                    background: !isPm ? 'rgba(255,255,255,0.1)' : 'transparent',
                                    color: !isPm ? 'white' : 'gray',
                                    border: 'none',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '0.8rem',
                                    fontWeight: 'bold'
                                }}
                            >AM</button>
                            <button
                                onClick={() => setIsPm(true)}
                                style={{
                                    background: isPm ? 'rgba(255,255,255,0.1)' : 'transparent',
                                    color: isPm ? 'white' : 'gray',
                                    border: 'none',
                                    padding: '2px 6px',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontSize: '0.8rem',
                                    fontWeight: 'bold'
                                }}
                            >PM</button>
                        </div>
                    </div>

                    {/* Clock Face */}
                    <div
                        style={{
                            width: '256px',
                            height: '256px',
                            background: 'rgba(0,0,0,0.2)',
                            borderRadius: '50%',
                            position: 'relative',
                            margin: '0 auto 20px',
                            cursor: 'pointer'
                        }}
                        onClick={(e) => handleClockClick(e, 128)}
                    >
                        {/* Hand */}
                        <motion.div
                            style={{
                                position: 'absolute',
                                left: '50%',
                                top: 'calc(50% - 100px)', // Pivot at bottom, so start higher
                                width: '2px',
                                height: '100px',
                                background: 'var(--accent-color)',
                                transformOrigin: 'bottom center',
                                zIndex: 1
                            }}
                            animate={{ rotate: handRotation }}
                        >
                            <div style={{
                                width: '8px',
                                height: '8px',
                                background: 'var(--accent-color)',
                                borderRadius: '50%',
                                position: 'absolute',
                                top: '-4px',
                                left: '-3px'
                            }} />
                        </motion.div>

                        {/* Center point */}
                        <div style={{
                            position: 'absolute',
                            left: '50%',
                            top: '50%',
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            background: 'var(--accent-color)',
                            transform: 'translate(-50%, -50%)',
                            zIndex: 3
                        }} />

                        {renderClockNumbers()}
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button
                            onClick={onClose}
                            style={{ background: 'transparent', color: 'gray', border: 'none', padding: '8px 16px', cursor: 'pointer', fontSize: '1rem' }}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            style={{ background: 'var(--accent-color)', color: 'black', border: 'none', padding: '8px 20px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}
                        >
                            OK
                        </button>
                    </div>
                </motion.div>
            </div>
        </>
    );
};

export default TimePicker;
