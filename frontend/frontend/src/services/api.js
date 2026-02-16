import axios from 'axios';

// Point to your new backend server
const API_URL = 'http://localhost:5000/api';

export const getTeams = async () => {
    try {
        const response = await axios.get(`${API_URL}/teams`);
        return response.data;
    } catch (error) {
        console.error("Backend offline. Using empty data.", error);
        return [];
    }
};

export const getPlayers = async () => {
    try {
        const response = await axios.get(`${API_URL}/players`);
        return response.data;
    } catch (error) {
        console.error("Backend offline.", error);
        return [];
    }
};

export const sellPlayerToBackend = async (playerId, teamId, amount) => {
    try {
        const response = await axios.post(`${API_URL}/sell`, { playerId, teamId, amount });
        return response.data; // { success: true, team: ... }
    } catch (error) {
        alert(error.response?.data?.message || "Sale Failed");
        return { success: false };
    }
};

// ... existing getTeams, getPlayers ...

// NEW: Reset Function
// frontend/src/services/api.js

export const resetAuctionData = async () => {
    try {
        // Call the new backend reset route
        await axios.post(`${API_URL}/reset`);
        
        // Clear login state
        localStorage.removeItem('isLoggedIn');
        
        // Reload page to fetch the clean data
        window.location.reload();
        
        return { success: true };
    } catch (error) {
        console.error("Reset Failed:", error);
        return { success: false };
    }
};

// ... keep loginUser and other functions same ...

// NEW: Login Function
export const loginUser = async (username, password) => {
    // Simple Hardcoded Login
    if(username === 'admin' && password === 'admin123') {
        localStorage.setItem('isLoggedIn', 'true'); // Save login state
        return { success: true };
    }
    return { success: false };
};