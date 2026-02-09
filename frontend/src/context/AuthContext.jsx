import React, { createContext, useContext, useState, useEffect } from 'react';
import { API_ENDPOINTS } from '../config/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Helper to persist user
    const saveUser = (userData) => {
        setUser(userData);
        localStorage.setItem('munnar_user', JSON.stringify(userData));
    };

    useEffect(() => {
        const verifyUserSession = async () => {
            const storedUser = localStorage.getItem('munnar_user');
            if (storedUser) {
                try {
                    const parsedUser = JSON.parse(storedUser);
                    // Set user immediately to keep them logged in
                    setUser(parsedUser);

                    // Verify with backend if API is available (non-blocking)
                    try {
                        const token = localStorage.getItem('token');
                        const res = await fetch(API_ENDPOINTS.USER_BY_ID(parsedUser.id), {
                            headers: {
                                'Authorization': token ? `Bearer ${token}` : '',
                                'Content-Type': 'application/json'
                            }
                        });
                        
                        if (res.status === 404) {
                            // User doesn't exist in DB - only log out if user is actually deleted
                            console.warn("User not found in database. Keeping local session.");
                            // Don't log out - keep user logged in locally
                        } else if (res.status === 401 || res.status === 403) {
                            // Token expired or invalid, but user data exists - keep logged in
                            // Token will be refreshed on next login
                            console.log("Token expired, but keeping user logged in.");
                            // Keep user logged in - they can still use the app
                        } else if (res.ok) {
                            // Update local user data with fresh data from backend
                            const freshData = await res.json();
                            saveUser({ ...parsedUser, ...freshData });
                        }
                    } catch (netError) {
                        // Network error - backend might be down, keep local user for offline mode
                        console.log("Could not verify session (backend unreachable), keeping local state.");
                        // User stays logged in
                    }

                } catch (e) {
                    console.error("Error parsing stored user:", e);
                    localStorage.removeItem('munnar_user');
                    localStorage.removeItem('token');
                    setUser(null);
                }
            }
            setLoading(false);
        };

        verifyUserSession();
    }, []);

    const loginWithGoogle = async (googleData = null) => {
        setLoading(true);
        // Use provided Google data or mock data for testing
        const userData = googleData || {
            name: "Google User",
            email: "user@gmail.com",
            avatar: "https://lh3.googleusercontent.com/a/default-user"
        };

        try {
            const res = await fetch(API_ENDPOINTS.USER_GOOGLE_AUTH, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });

            if (res.ok) {
                const data = await res.json();
                // Store JWT token if provided
                if (data.token) {
                    localStorage.setItem('token', data.token);
                }
                saveUser(data);
                return { success: true };
            } else {
                const errorData = await res.json().catch(() => ({}));
                throw new Error(errorData.detail || 'Google auth failed');
            }
        } catch (error) {
            console.error("Google Login Error:", error);
            setLoading(false);
            throw error; // Don't create mock users - require real authentication
        }
    };

    const loginWithEmail = async (email, name = null) => {
        setLoading(true);
        try {
            const res = await fetch(API_ENDPOINTS.USER_EMAIL_AUTH, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, name })
            });

            const data = await res.json();

            if (data.isNew) {
                // User doesn't exist, need to provide name
                setLoading(false);
                return { isNew: true, email };
            } else {
                // Store JWT token if provided
                if (data.token) {
                    localStorage.setItem('token', data.token);
                }
                saveUser(data);
                setLoading(false);
                return { success: true };
            }
        } catch (error) {
            console.error("Email Login Error:", error);
            setLoading(false);
            // If backend fails, still allow signup
            return { isNew: true, email };
        }
    };

    const completeEmailSignup = async (email, name) => {
        setLoading(true);
        try {
            const res = await fetch(API_ENDPOINTS.USER_EMAIL_AUTH, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, name })
            });

            if (res.ok) {
                const data = await res.json();
                // Store JWT token if provided
                if (data.token) {
                    localStorage.setItem('token', data.token);
                }
                saveUser(data);
                setLoading(false);
                return { success: true };
            } else {
                throw new Error('Signup failed');
            }
        } catch (error) {
            console.error("Email Signup Error:", error);
            setLoading(false);
            throw error; // Don't create mock users - require real authentication
        }
    };

    const loginWithPhone = async (phone) => {
        // Step 1: Request OTP (Mock - in production, integrate with SMS service)
        setLoading(true);
        return new Promise((resolve) => {
            setTimeout(() => {
                setLoading(false);
                resolve(true); // OTP Sent
            }, 1000);
        });
    };

    const verifyOtp = async (phone, otp) => {
        setLoading(true);
        // Step 2: Verify OTP (mock for now - in production, verify with SMS service)
        // For demo, accept any 4-digit OTP
        if (otp.length !== 4) {
            setLoading(false);
            return { error: 'Invalid OTP format' };
        }

        try {
            const res = await fetch(API_ENDPOINTS.USER_PHONE_AUTH, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone })
            });
            const data = await res.json();

            if (data.isNew) {
                // User needs to complete signup
                setLoading(false);
                return { isNew: true };
            } else {
                // Store JWT token if provided
                if (data.token) {
                    localStorage.setItem('token', data.token);
                }
                saveUser(data);
                setLoading(false);
                return { success: true };
            }
        } catch (error) {
            console.error("Phone Auth Error:", error);
            setLoading(false);
            return { isNew: true }; // Allow signup flow
        }
    };

    const completePhoneSignup = async (phone, name, email) => {
        setLoading(true);
        try {
            const res = await fetch(API_ENDPOINTS.USER_PHONE_COMPLETE, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ phone, name, email })
            });

            if (res.ok) {
                const data = await res.json();
                // Store JWT token if provided
                if (data.token) {
                    localStorage.setItem('token', data.token);
                }
                saveUser(data);
                setLoading(false);
                return { success: true };
            } else {
                throw new Error('Signup failed');
            }
        } catch (error) {
            console.error("Phone Signup Error:", error);
            setLoading(false);
            throw error; // Don't create mock users - require real authentication
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('munnar_user');
        localStorage.removeItem('token');
    };

    const refreshToken = async () => {
        // Try to refresh token using refresh token if available
        const refreshToken = localStorage.getItem('refresh_token');
        if (refreshToken) {
            try {
                const res = await fetch(`${API_ENDPOINTS.USERS.replace('/users/', '/token/refresh/')}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refresh: refreshToken })
                });
                if (res.ok) {
                    const data = await res.json();
                    localStorage.setItem('token', data.access);
                    if (data.refresh) {
                        localStorage.setItem('refresh_token', data.refresh);
                    }
                    return data.access;
                }
            } catch (error) {
                console.error('Failed to refresh token:', error);
            }
        }
        return null;
    };

    const reAuthenticate = async (email, password) => {
        // Re-authenticate user to get fresh token
        try {
            const res = await fetch(API_ENDPOINTS.USER_LOGIN, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            if (res.ok) {
                const data = await res.json();
                if (data.token) {
                    localStorage.setItem('token', data.token);
                    if (data.refresh) {
                        localStorage.setItem('refresh_token', data.refresh);
                    }
                    saveUser(data);
                    return true;
                }
            }
        } catch (error) {
            console.error('Re-authentication failed:', error);
        }
        return false;
    };

    const updateUser = async (updates) => {
        if (!user) return;
        try {
            const token = localStorage.getItem('token');
            const res = await fetch(API_ENDPOINTS.USER_BY_ID(user.id), {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': token ? `Bearer ${token}` : ''
                },
                body: JSON.stringify(updates)
            });

            if (!res.ok) {
                throw new Error('Failed to update user');
            }

            const updatedUser = await res.json();
            const merged = { ...user, ...updatedUser };
            saveUser(merged);
            return updatedUser;
        } catch (error) {
            console.error("Update User Error:", error);
            throw error;
        }
    };

    const refreshUserJourneys = async (userId) => {
        try {
            console.log("Refreshing journeys for user:", userId);
            const res = await fetch(`${API_ENDPOINTS.JOURNEYS}?userId=${userId}`, {
                headers: { 'Cache-Control': 'no-cache', 'Pragma': 'no-cache' },
                cache: 'no-store'
            });
            if (res.ok) {
                const data = await res.json();
                const journeys = Array.isArray(data) ? data : (data.results || []);

                // Merge journeys into user object for local context consistent usage
                // Ideally user object shouldn't store heavy data, but keeping pattern
                // Backend returns snake_case, helper to map if needed, 
                // but for now relying on backend serializer
                const mappedJourneys = journeys.map(j => ({
                    ...j,
                    spots: j.spots.map(js => ({ ...js.spot, ...js, id: js.spot.id })) // flatten structure slightly for frontend
                }));

                const updatedUser = { ...user, trails: mappedJourneys };
                // Don't save full journey list to local storage to avoid quota limits
                setUser(updatedUser);
                return mappedJourneys;
            }
        } catch (error) {
            console.error("Failed to refresh journeys", error);
        }
    };

    const createJourney = async (journeyData) => {
        if (!user) return;
        try {
            const payload = {
                name: journeyData.name,
                start_date: journeyData.startDate || null,
                end_date: journeyData.endDate || null,
                status: 'planned',
                user_id: user.id,
                spot_ids: journeyData.spots.map(s => s.id)
            };

            const res = await fetch(API_ENDPOINTS.JOURNEYS, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const newJourney = await res.json();
                await refreshUserJourneys(user.id);
                return newJourney;
            } else {
                const errData = await res.json().catch(() => ({}));
                console.error("Create Journey Failed Details:", errData);
                if (errData.user || errData.user_id || (errData.detail && errData.detail.includes("not found"))) {
                    throw new Error("Invalid Session");
                }
                throw new Error(errData.detail || 'Failed to create journey');
            }
        } catch (error) {
            console.error("Create Journey Error:", error);
            throw error;
        }
    };

    const updateJourney = async (journeyId, journeyData) => {
        if (!user) return;
        try {
            const payload = {
                name: journeyData.name,
                start_date: journeyData.startDate || null,
                end_date: journeyData.endDate || null,
                spot_ids: journeyData.spots.map(s => s.id)
            };

            const res = await fetch(API_ENDPOINTS.JOURNEY_BY_ID(journeyId), {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const updatedJourney = await res.json();
                await refreshUserJourneys(user.id);
                return updatedJourney;
            } else {
                const errData = await res.json().catch(() => ({}));
                console.error("Update Journey Failed Details:", errData);
                if (errData.user || errData.user_id || (errData.detail && errData.detail.includes("not found"))) {
                    throw new Error("Invalid Session");
                }
                throw new Error(errData.detail || 'Failed to update journey');
            }
        } catch (error) {
            console.error("Update Journey Error:", error);
            throw error;
        }
    };

    const deleteJourney = async (journeyId) => {
        if (!user) return;
        try {
            const res = await fetch(API_ENDPOINTS.JOURNEY_BY_ID(journeyId), {
                method: 'DELETE'
            });

            if (res.ok || res.status === 404) {
                // 404 means it's already gone, which IS success for a delete operation
                await refreshUserJourneys(user.id);
                return true;
            } else {
                const errContext = await res.text().catch(() => "Unknown error");
                throw new Error(`Failed to delete journey: ${res.status} ${errContext}`);
            }
        } catch (error) {
            console.error("Delete Journey Error:", error);
            // If network error, maybe rethrow, but for now we let UI handle
            throw error;
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            loading,
            loginWithGoogle,
            loginWithEmail,
            completeEmailSignup,
            loginWithPhone,
            verifyOtp,
            completePhoneSignup,
            createJourney,
            updateJourney,
            deleteJourney,
            refreshUserJourneys,
            logout,
            updateUser,
            refreshToken,
            reAuthenticate
        }}>
            {children}
        </AuthContext.Provider>
    );
};

