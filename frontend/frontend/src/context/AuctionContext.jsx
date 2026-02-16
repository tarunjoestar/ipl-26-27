import { createContext, useState, useContext, useEffect } from 'react';

// --- IMPORT DATA DIRECTLY ---
// This path must match where you put the file in Step 1
import auctionData from '../data/data.json'; 

const AuctionContext = createContext();

export const AuctionProvider = ({ children }) => {
    const [teams, setTeams] = useState([]);
    const [unsoldPlayers, setUnsoldPlayers] = useState([]);

    // --- NEW TOURNAMENT STATE ---
    const [tournament, setTournament] = useState({
        seeds: { q1_a: '', q1_b: '', ko_wait: '', elim_a: '', elim_b: '' },
        winners: { q1: '', elim: '', ko: '', chal: '', final: '' }
    });

    useEffect(() => {
        // Load data directly from the imported JSON
        if (auctionData) {
            console.log("Data Loaded:", auctionData); // Debugging log
            setTeams(auctionData.teams || []);
            setUnsoldPlayers(auctionData.unsoldPlayers || []);
        }
    }, []);

    // --- ACTIONS ---
    const sellPlayer = async (player, teamId, amount) => {
        const teamIndex = teams.findIndex(t => t.id === teamId);
        if (teamIndex === -1) return false;
        
        const team = teams[teamIndex];
        if (team.budget < amount) return false;

        const updatedTeam = {
            ...team,
            budget: team.budget - amount,
            players: [...team.players, { ...player, soldPrice: amount }]
        };

        const newTeams = [...teams];
        newTeams[teamIndex] = updatedTeam;
        setTeams(newTeams);

        setUnsoldPlayers(prev => prev.filter(p => p.id !== player.id));
        
        return true;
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

    return (
        <AuctionContext.Provider value={{ 
            teams, unsoldPlayers, sellPlayer, 
            tournament, updateSeed, updateWinner 
        }}>
            {children}
        </AuctionContext.Provider>
    );
};

export const useAuction = () => useContext(AuctionContext);