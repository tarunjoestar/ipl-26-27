import { createContext, useState, useContext, useEffect } from 'react';
import auctionData from '../data/data.json';
import { assetUrl } from '../utils/assetUrl';

const AuctionContext = createContext();

const normalizePlayer = (p) => ({
  ...p,
  photo: assetUrl(p.photo),
  flag: assetUrl(p.flag),
});

const normalizeTeam = (t) => ({
  ...t,
  logo: assetUrl(t.logo),
  players: (t.players || []).map(normalizePlayer),
});

const isLocalhost = () =>
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

export const AuctionProvider = ({ children }) => {
  const [teams, setTeams] = useState(() => (auctionData.teams || []).map(normalizeTeam));
  const [unsoldPlayers, setUnsoldPlayers] = useState([]);
  const [unsoldPool, setUnsoldPool] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- TOURNAMENT STATE ---
  const [tournament, setTournament] = useState({
    seeds: { q1_a: '', q1_b: '', ko_wait: '', elim_a: '', elim_b: '' },
    winners: { q1: '', elim: '', ko: '', chal: '', final: '' },
  });

  useEffect(() => {
    // 1. Try to load from localStorage first
    try {
      const stored = localStorage.getItem('ipl_auction_data');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.teams && parsed.teams.length > 0 && parsed.unsoldPlayers) {
          setTeams(parsed.teams.map(normalizeTeam));
          setUnsoldPlayers(parsed.unsoldPlayers.map(normalizePlayer));
          setUnsoldPool((parsed.unsoldPool || []).map(normalizePlayer));
          setLoading(false);
          return;
        }
      }
    } catch (e) {
      console.error('Restore failed', e);
    }

    // 2. Load basic teams from data.json first so UI isn't stuck
    setTeams((auctionData.teams || []).map(normalizeTeam));

    // 3. Load full player & team database
    fetchStats();
  }, []);

  // --- PERSIST TO LOCAL STORAGE ---
  useEffect(() => {
    if (loading) return;

    const data = {
      teams,
      unsoldPlayers,
      unsoldPool,
    };
    localStorage.setItem('ipl_auction_data', JSON.stringify(data));
  }, [teams, unsoldPlayers, unsoldPool, loading]);

  const shufflePlayers = (list) => {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  const fetchStats = async () => {
    try {
      let players = null;
      let loadedTeams = null;

      // Try local Express backend only during local development
      if (isLocalhost()) {
        try {
          const response = await fetch('http://localhost:5000/api/players');
          if (response.ok) {
            const apiPlayers = await response.json();
            if (Array.isArray(apiPlayers) && apiPlayers.length > 0) {
              players = apiPlayers;
            }
          }
        } catch {
          // Backend offline -> fall back to static database/data.json below
        }
      }

      // Load from separate static database file (used on GitHub Pages and offline local mode)
      if (!players) {
        const staticResp = await fetch(assetUrl('/database/data.json'));
        if (!staticResp.ok) {
          throw new Error(`Failed to fetch static database (${staticResp.status})`);
        }
        const staticDB = await staticResp.json();
        players = staticDB.players || [];
        if (Array.isArray(staticDB.teams) && staticDB.teams.length > 0) {
          loadedTeams = staticDB.teams;
        }
      }

      const normalizedPlayers = shufflePlayers(players.map(normalizePlayer));
      setUnsoldPlayers(normalizedPlayers);
      setTeams((loadedTeams || auctionData.teams || []).map(normalizeTeam));
      setLoading(false);
    } catch (err) {
      console.error('Database fetch failed', err);
      if (auctionData) {
        setTeams((auctionData.teams || []).map(normalizeTeam));
        setUnsoldPlayers((auctionData.unsoldPlayers || []).map(normalizePlayer));
      }
      setLoading(false);
    }
  };

  // --- ACTIONS ---
  const sellPlayer = async (player, teamId, amount) => {
    const teamIndex = teams.findIndex((t) => t.id === teamId);
    if (teamIndex === -1) return false;

    const team = teams[teamIndex];
    if (team.budget < amount) return false;

    const updatedTeam = {
      ...team,
      budget: team.budget - amount,
      players: [...(team.players || []), { ...player, soldPrice: amount }],
    };

    const newTeams = [...teams];
    newTeams[teamIndex] = updatedTeam;
    setTeams(newTeams);

    setUnsoldPlayers((prev) => prev.filter((p) => p.id !== player.id));
    return true;
  };

  const removePlayer = (playerToRemove, teamId) => {
    const teamIndex = teams.findIndex((t) => t.id === teamId);
    if (teamIndex === -1) return false;

    const team = teams[teamIndex];
    const playerIndex = (team.players || []).findIndex((p) => p.id === playerToRemove.id);
    if (playerIndex === -1) return false;

    const amountToRefund = playerToRemove.soldPrice || 0;

    const updatedTeamPlayers = [...team.players];
    updatedTeamPlayers.splice(playerIndex, 1);

    const updatedTeam = {
      ...team,
      budget: team.budget + amountToRefund,
      players: updatedTeamPlayers,
    };

    const newTeams = [...teams];
    newTeams[teamIndex] = updatedTeam;
    setTeams(newTeams);

    const playerRestored = { ...playerToRemove };
    delete playerRestored.soldPrice;

    setUnsoldPlayers((prev) => [playerRestored, ...prev]);
    return true;
  };

  const markAsUnsold = (player) => {
    setUnsoldPlayers((prev) => prev.filter((p) => p.id !== player.id));
    setUnsoldPool((prev) => [...prev, player]);
  };

  const startUnsoldAuction = () => {
    if (unsoldPool.length > 0) {
      const recirculated = unsoldPool.map((p) => ({ ...p, isRecirculated: true }));
      setUnsoldPlayers(recirculated);
      setUnsoldPool([]);
    }
  };

  const updateSeed = (key, value) => {
    setTournament((prev) => ({
      ...prev,
      seeds: { ...prev.seeds, [key]: value },
    }));
  };

  const updateWinner = (matchKey, winnerName) => {
    setTournament((prev) => ({
      ...prev,
      winners: { ...prev.winners, [matchKey]: winnerName },
    }));
  };

  // --- SQUAD VALIDATION HELPER ---
  const getTeamValidation = (team) => {
    if (!team || !team.players) return { isValid: false, reason: 'No squad data' };
    const total = team.players.length;
    if (total < 7) return { isValid: false, reason: `Insufficient players (${total}/7)` };
    return { isValid: true, reason: '' };
  };

  return (
    <AuctionContext.Provider
      value={{
        teams,
        unsoldPlayers,
        unsoldPool,
        sellPlayer,
        removePlayer,
        tournament,
        updateSeed,
        updateWinner,
        getTeamValidation,
        markAsUnsold,
        startUnsoldAuction,
        loading,
      }}
    >
      {children}
    </AuctionContext.Provider>
  );
};

export const useAuction = () => useContext(AuctionContext);
