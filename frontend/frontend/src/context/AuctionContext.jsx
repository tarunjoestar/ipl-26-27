import { createContext, useState, useContext, useEffect } from 'react';

// --- IMPORT DATA DIRECTLY ---
// This path must match where you put the file in Step 1
import auctionData from '../data/data.json';

const AuctionContext = createContext();

export const AuctionProvider = ({ children }) => {
    const [teams, setTeams] = useState(auctionData.teams);
    const [unsoldPlayers, setUnsoldPlayers] = useState([]);
    const [unsoldPool, setUnsoldPool] = useState([]);
    const [loading, setLoading] = useState(true);

    // --- NEW TOURNAMENT STATE ---
    const [tournament, setTournament] = useState({
        seeds: { q1_a: '', q1_b: '', ko_wait: '', elim_a: '', elim_b: '' },
        winners: { q1: '', elim: '', ko: '', chal: '', final: '' }
    });

    useEffect(() => {
        // 1. Try to load from localStorage first
        try {
            const stored = localStorage.getItem('ipl_auction_data');
            if (stored) {
                const parsed = JSON.parse(stored);
                if (parsed.teams && parsed.teams.length > 0 && parsed.unsoldPlayers) {
                    setTeams(parsed.teams);
                    setUnsoldPlayers(parsed.unsoldPlayers);
                    // Add re-circulation support
                    setUnsoldPool(parsed.unsoldPool || []);
                    setLoading(false);
                    return; // Loaded from storage
                }
            }
        } catch (e) { console.error("Restore failed", e); }

        // 2. Load basic teams from data.json first so UI isn't stuck
        setTeams(auctionData.teams || []);

        // 3. Fallback: Parse CSV from public folder
        fetchStats();
    }, []);

    // --- PERSIST TO LOCAL STORAGE ---
    useEffect(() => {
        if (loading) return; // Prevent overwriting during initialization
        
        const data = {
            teams,
            unsoldPlayers,
            unsoldPool
        };
        localStorage.setItem('ipl_auction_data', JSON.stringify(data));
    }, [teams, unsoldPlayers, unsoldPool, loading]);

    const fetchStats = async () => {
        try {
            // Fetch processed players from Backend instead of local CSV
            const response = await fetch('http://localhost:5000/api/players');
            const players = await response.json();
            
            if (!players || players.length === 0) {
                throw new Error("No players received from backend API");
            }

            // Randomize
            for (let i = players.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [players[i], players[j]] = [players[j], players[i]];
            }
            if (players && players.length > 0) {
                setUnsoldPlayers(players);
            }
            // Always ensure teams are loaded from data.json if not already present
            setTeams(auctionData.teams || []);
            setLoading(false);

        } catch (err) {
            console.error("CSV fetch failed", err);
            if (auctionData) {
                setTeams(auctionData.teams || []);
                setUnsoldPlayers(auctionData.unsoldPlayers || []);
            }
            setLoading(false);
        }
    };


    // --- ACTIONS ---
    const sellPlayer = async (player, teamId, amount) => {
        const teamIndex = teams.findIndex(t => t.id === teamId);
        if (teamIndex === -1) return false;

        const team = teams[teamIndex];
        if (team.budget < amount) return false;

        const updatedTeam = {
            ...team,
            budget: team.budget - amount,
            players: [...(team.players || []), { ...player, soldPrice: amount }]
        };

        const newTeams = [...teams];
        newTeams[teamIndex] = updatedTeam;
        setTeams(newTeams);

        setUnsoldPlayers(prev => prev.filter(p => p.id !== player.id));

        return true;
    };

    const removePlayer = (playerToRemove, teamId) => {
        const teamIndex = teams.findIndex(t => t.id === teamId);
        if (teamIndex === -1) return false;

        const team = teams[teamIndex];
        const playerIndex = (team.players || []).findIndex(p => p.id === playerToRemove.id);
        
        if (playerIndex === -1) return false;

        const amountToRefund = playerToRemove.soldPrice || 0;

        const updatedTeamPlayers = [...team.players];
        updatedTeamPlayers.splice(playerIndex, 1);

        const updatedTeam = {
            ...team,
            budget: team.budget + amountToRefund,
            players: updatedTeamPlayers
        };

        const newTeams = [...teams];
        newTeams[teamIndex] = updatedTeam;
        setTeams(newTeams);

        // Remove soldPrice and return to unsold pool
        const playerRestored = { ...playerToRemove };
        delete playerRestored.soldPrice;
        
        setUnsoldPlayers(prev => [playerRestored, ...prev]);

        return true;
    };

    const markAsUnsold = (player) => {
        setUnsoldPlayers(prev => {
            const remaining = prev.filter(p => p.id !== player.id);
            // If main pool empty, move from pool to unsold
            if (remaining.length === 0 && unsoldPool.length > 0) {
                // This logic needs to be careful. 
                // Let's just update both states.
            }
            return remaining;
        });
        setUnsoldPool(prev => [...prev, player]);
    };

    // Function to manually swap pools
    const startUnsoldAuction = () => {
        if (unsoldPool.length > 0) {
            const recirculated = unsoldPool.map(p => ({ ...p, isRecirculated: true }));
            setUnsoldPlayers(recirculated);
            setUnsoldPool([]);
        }
    };

    const updateSeed = (key, value) => {
        setTournament(prev => ({
            ...prev,
            seeds: { ...prev.seeds, [key]: value }
        }));
    };

    const updateWinner = (matchKey, winnerName) => {
        setTournament(prev => ({
            ...prev,
            winners: { ...prev.winners, [matchKey]: winnerName }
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
        <AuctionContext.Provider value={{
            teams, unsoldPlayers, unsoldPool, sellPlayer, removePlayer,
            tournament, updateSeed, updateWinner,
            getTeamValidation,
            markAsUnsold, startUnsoldAuction,
            loading
        }}>
            {children}
        </AuctionContext.Provider>
    );
};

export const useAuction = () => useContext(AuctionContext);