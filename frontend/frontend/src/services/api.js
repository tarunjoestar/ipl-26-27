import axios from 'axios';
import { assetUrl } from '../utils/assetUrl';

const API_URL = 'http://localhost:5000/api';

const isLocalhost = () =>
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const fetchStaticDB = async () => {
  const response = await fetch(assetUrl('/database/data.json'));
  if (!response.ok) {
    throw new Error(`Failed to load static database (${response.status})`);
  }
  return response.json();
};

export const getTeams = async () => {
  if (isLocalhost()) {
    try {
      const response = await axios.get(`${API_URL}/teams`, { timeout: 1500 });
      return response.data;
    } catch {
      // Fall back to static repo JSON when Express server is not running
    }
  }
  try {
    const db = await fetchStaticDB();
    return db.teams || [];
  } catch (error) {
    console.error('Failed to load teams:', error);
    return [];
  }
};

export const getPlayers = async () => {
  if (isLocalhost()) {
    try {
      const response = await axios.get(`${API_URL}/players`, { timeout: 1500 });
      return response.data;
    } catch {
      // Fall back to static repo JSON when Express server is not running
    }
  }
  try {
    const db = await fetchStaticDB();
    return db.players || [];
  } catch (error) {
    console.error('Failed to load players:', error);
    return [];
  }
};

export const sellPlayerToBackend = async (playerId, teamId, amount) => {
  if (!isLocalhost()) {
    return { success: true };
  }
  try {
    const response = await axios.post(`${API_URL}/sell`, { playerId, teamId, amount });
    return response.data;
  } catch (error) {
    alert(error.response?.data?.message || 'Sale Failed');
    return { success: false };
  }
};

export const resetAuctionData = async () => {
  if (isLocalhost()) {
    try {
      await axios.post(`${API_URL}/reset`, {}, { timeout: 1500 });
    } catch {
      // Proceed cleanly with local client reset if backend is offline
    }
  }
  localStorage.removeItem('isLoggedIn');
  return { success: true };
};

export const loginUser = async (username, password) => {
  if (username === 'admin' && password === 'admin123') {
    localStorage.setItem('isLoggedIn', 'true');
    return { success: true };
  }
  return { success: false };
};
