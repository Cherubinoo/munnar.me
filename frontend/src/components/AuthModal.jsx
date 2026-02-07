import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const AuthModal = ({ isOpen, onClose }) => {
    const { loginWithGoogle, loginWithEmail, completeEmailSignup, loginWithPhone, verifyOtp, completePhoneSignup } = useAuth();
    const [mode, setMode] = useState('decision'); // decision, phone_input, otp_verify, details_input, email_input, email_signup
    const [phoneNumber, setPhoneNumber] = useState('');
    const [otp, setOtp] = useState('');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    if (!isOpen) return null;

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        try {
            await loginWithGoogle();
            onClose();
        } catch (err) {
            setError('Google login failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleEmailCheck = async (e) => {
        e.preventDefault();
        if (!email || !email.includes('@')) {
            setError('Please enter a valid email address');
            return;
        }
        setIsLoading(true);
        setError('');
        try {
            const result = await loginWithEmail(email);
            if (result.isNew) {
                setMode('email_signup');
            } else {
                onClose();
            }
        } catch (err) {
            setError('Login failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleEmailSignup = async (e) => {
        e.preventDefault();
        if (!name.trim()) {
            setError('Please enter your name');
            return;
        }
        setIsLoading(true);
        setError('');
        try {
            const result = await completeEmailSignup(email, name);
            if (result.success) {
                onClose();
            }
        } catch (err) {
            setError('Signup failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSendOtp = async (e) => {
        e.preventDefault();
        if (phoneNumber.length < 10) {
            setError('Please enter a valid phone number');
            return;
        }
        setIsLoading(true);
        setError('');
        try {
            await loginWithPhone(phoneNumber);
            setMode('otp_verify');
        } catch (err) {
            setError('Failed to send OTP');
        } finally {
            setIsLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        if (otp.length !== 4) {
            setError('Please enter a 4-digit OTP');
            return;
        }
        setIsLoading(true);
        setError('');
        try {
            const result = await verifyOtp(phoneNumber, otp);
            if (result.isNew) {
                setMode('details_input');
            } else if (result.success) {
                onClose();
            } else if (result.error) {
                setError(result.error);
            }
        } catch (err) {
            setError('Invalid OTP');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCompleteSignup = async (e) => {
        e.preventDefault();
        if (!name || !email) {
            setError('All fields are required');
            return;
        }
        setIsLoading(true);
        try {
            const result = await completePhoneSignup(phoneNumber, name, email);
            if (result.success) {
                onClose();
            }
        } catch (err) {
            setError('Signup failed');
        } finally {
            setIsLoading(false);
        }
    }

    const reset = () => {
        setMode('decision');
        setPhoneNumber('');
        setOtp('');
        setName('');
        setEmail('');
        setError('');
    };

    const inputStyle = {
        width: '100%', padding: '14px', borderRadius: '12px',
        border: '1px solid var(--glass-border)',
        background: 'rgba(255,255,255,0.05)',
        color: 'var(--text-primary)', outline: 'none',
        boxSizing: 'border-box'
    };

    const buttonStyle = {
        padding: '12px', borderRadius: '12px', border: 'none',
        background: 'var(--accent-color)', color: 'white', fontWeight: '600',
        cursor: 'pointer', width: '100%'
    };

    return (
        <AnimatePresence>
            <div style={{
                position: 'fixed', inset: 0, zIndex: 1000,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                padding: '1rem'
            }}>
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    onClick={onClose}
                    style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)' }}
                />

                {/* Modal */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    style={{
                        position: 'relative',
                        width: '100%', maxWidth: '400px',
                        background: 'var(--bg-secondary)',
                        borderRadius: '24px',
                        padding: '2rem',
                        border: '1px solid var(--glass-border)',
                        boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                        overflow: 'hidden'
                    }}
                >
                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        style={{ position: 'absolute', top: '15px', right: '15px', background: 'none', border: 'none', color: 'var(--text-secondary)', fontSize: '1.5rem', cursor: 'pointer' }}
                    >
                        ×
                    </button>

                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>Welcome Back</h2>
                        <p style={{ color: 'var(--text-secondary)' }}>Sign in to continue your journey</p>
                    </div>

                    {mode === 'decision' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {/* Google Login */}
                            <button
                                onClick={handleGoogleLogin}
                                disabled={isLoading}
                                style={{
                                    padding: '12px', borderRadius: '12px', border: '1px solid var(--glass-border)',
                                    background: 'white', color: 'black', fontWeight: '600',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                    cursor: 'pointer', transition: 'transform 0.2s'
                                }}
                            >
                                <img src="https://www.svgrepo.com/show/475656/google-color.svg" width="24" alt="" />
                                {isLoading ? 'Signing in...' : 'Continue with Google'}
                            </button>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                <div style={{ flex: 1, height: '1px', background: 'var(--glass-border)' }} />
                                OR
                                <div style={{ flex: 1, height: '1px', background: 'var(--glass-border)' }} />
                            </div>

                            {/* Email Login */}
                            <button
                                onClick={() => setMode('email_input')}
                                style={{
                                    padding: '12px', borderRadius: '12px', border: '1px solid var(--glass-border)',
                                    background: 'transparent', color: 'var(--text-primary)', fontWeight: '600',
                                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
                                }}
                            >
                                ✉️ Continue with Email
                            </button>

                            {/* Phone Login */}
                            <button
                                onClick={() => setMode('phone_input')}
                                style={{
                                    ...buttonStyle,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
                                }}
                            >
                                📱 Continue with Phone
                            </button>
                        </div>
                    )}

                    {/* Email Input */}
                    {mode === 'email_input' && (
                        <form onSubmit={handleEmailCheck} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {error && <div style={{ color: '#ef4444', fontSize: '0.9rem', textAlign: 'center' }}>{error}</div>}

                            <input
                                type="email"
                                placeholder="Enter your email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                style={inputStyle}
                                autoFocus
                            />

                            <button type="submit" disabled={isLoading} style={buttonStyle}>
                                {isLoading ? 'Checking...' : 'Continue'}
                            </button>

                            <button type="button" onClick={reset} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.9rem' }}>
                                Back
                            </button>
                        </form>
                    )}

                    {/* Email Signup */}
                    {mode === 'email_signup' && (
                        <form onSubmit={handleEmailSignup} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                Welcome! Tell us your name.
                            </div>
                            {error && <div style={{ color: '#ef4444', fontSize: '0.9rem', textAlign: 'center' }}>{error}</div>}

                            <input
                                type="text"
                                placeholder="Your Full Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                style={inputStyle}
                                autoFocus
                            />

                            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
                                Email: {email}
                            </div>

                            <button type="submit" disabled={isLoading} style={buttonStyle}>
                                {isLoading ? 'Creating Account...' : 'Create Account'}
                            </button>

                            <button type="button" onClick={() => setMode('email_input')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.9rem' }}>
                                Use Different Email
                            </button>
                        </form>
                    )}

                    {/* Phone Input */}
                    {mode === 'phone_input' && (
                        <form onSubmit={handleSendOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {error && <div style={{ color: '#ef4444', fontSize: '0.9rem', textAlign: 'center' }}>{error}</div>}

                            <input
                                type="tel"
                                placeholder="Enter Phone Number"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                style={inputStyle}
                            />

                            <button type="submit" disabled={isLoading} style={buttonStyle}>
                                {isLoading ? 'Sending...' : 'Send OTP'}
                            </button>

                            <button type="button" onClick={reset} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.9rem' }}>
                                Back
                            </button>
                        </form>
                    )}

                    {/* OTP Verify */}
                    {mode === 'otp_verify' && (
                        <form onSubmit={handleVerifyOtp} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                                OTP sent to {phoneNumber}
                            </div>

                            {error && <div style={{ color: '#ef4444', fontSize: '0.9rem', textAlign: 'center' }}>{error}</div>}

                            <input
                                type="text"
                                placeholder="Enter 4-digit OTP"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                style={{ ...inputStyle, textAlign: 'center', letterSpacing: '8px', fontSize: '1.5rem' }}
                                maxLength={4}
                            />

                            <button type="submit" disabled={isLoading} style={buttonStyle}>
                                {isLoading ? 'Verifying...' : 'Verify Code'}
                            </button>

                            <button type="button" onClick={() => setMode('phone_input')} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.9rem' }}>
                                Change Number
                            </button>
                        </form>
                    )}

                    {/* Phone Details Input */}
                    {mode === 'details_input' && (
                        <form onSubmit={handleCompleteSignup} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                Almost there! Tell us about yourself.
                            </div>
                            {error && <div style={{ color: '#ef4444', fontSize: '0.9rem', textAlign: 'center' }}>{error}</div>}

                            <input
                                type="text"
                                placeholder="Full Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                style={inputStyle}
                            />

                            <input
                                type="email"
                                placeholder="Email Address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                style={inputStyle}
                            />

                            <button type="submit" disabled={isLoading} style={buttonStyle}>
                                {isLoading ? 'Creating Account...' : 'Complete Signup'}
                            </button>
                        </form>
                    )}

                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default AuthModal;

