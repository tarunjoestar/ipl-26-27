import { useState, useEffect } from 'react';
import { useAuction } from '../context/AuctionContext';

const CRITERIA_LABELS = ['CRITERIA 1', 'CRITERIA 2', 'GRAND FINAL'];

const CRITERIA1_MATCHES = ['M1', 'M2', 'M3', 'M4', 'M5'];
const CRITERIA2_MATCHES = ['Qualifier 1', 'Eliminator', 'Knockout', 'Qualifier 2'];

const Matches = () => {
    const { teams } = useAuction();

    // --- CRITERIA NAVIGATION ---
    const [currentCriteria, setCurrentCriteria] = useState(0);

    // --- SAVED MATCHES (persisted) ---
    const [savedMatches, setSavedMatches] = useState(() => {
        try {
            const stored = localStorage.getItem('ipl_saved_matches');
            return stored ? JSON.parse(stored) : { criteria1: [], criteria2: [], grandFinal: false };
        } catch {
            return { criteria1: [], criteria2: [], grandFinal: false };
        }
    });

    // --- MATCH RESULTS (persisted) ---
    const [matchResults, setMatchResults] = useState(() => {
        try {
            const stored = localStorage.getItem('ipl_match_results');
            return stored ? JSON.parse(stored) : {};
        } catch {
            return {};
        }
    });

    // --- FIXTURE DATA (from Fixtures page) ---
    const [fixtureData, setFixtureData] = useState([]);

    useEffect(() => {
        try {
            const stored = localStorage.getItem('ipl_fixture_matches');
            if (stored) setFixtureData(JSON.parse(stored));
        } catch { /* ignore */ }
    }, []);

    // --- CURRENT SELECTIONS ---
    const [selectedMatch, setSelectedMatch] = useState('');
    const [teamA, setTeamA] = useState('');
    const [teamB, setTeamB] = useState('');
    const [winner, setWinner] = useState('');

    // --- PERSIST TO LOCAL STORAGE ---
    useEffect(() => {
        localStorage.setItem('ipl_saved_matches', JSON.stringify(savedMatches));
    }, [savedMatches]);

    useEffect(() => {
        localStorage.setItem('ipl_match_results', JSON.stringify(matchResults));
    }, [matchResults]);

    // --- AUTO-ADVANCE when all matches in current criteria are finished ---
    useEffect(() => {
        if (currentCriteria === 0 && savedMatches.criteria1.length === CRITERIA1_MATCHES.length) {
            setCurrentCriteria(1);
            resetSelections();
        } else if (currentCriteria === 1 && savedMatches.criteria2.length === CRITERIA2_MATCHES.length) {
            setCurrentCriteria(2);
            resetSelections();
        }
    }, [savedMatches, currentCriteria]);

    // --- CRITERIA 2 DEPENDENCY LOGIC ---
    const isCriteria2MatchAvailable = (matchName) => {
        const saved = savedMatches.criteria2;
        switch (matchName) {
            case 'Qualifier 1':
            case 'Eliminator':
                return !saved.includes(matchName);
            case 'Knockout':
                return !saved.includes(matchName) && saved.includes('Eliminator');
            case 'Qualifier 2':
                return !saved.includes(matchName) && saved.includes('Qualifier 1') && saved.includes('Knockout');
            default:
                return false;
        }
    };

    // --- GET AVAILABLE MATCHES ---
    const getAvailableMatches = () => {
        if (currentCriteria === 0) {
            return CRITERIA1_MATCHES.filter(m => !savedMatches.criteria1.includes(m));
        } else if (currentCriteria === 1) {
            return CRITERIA2_MATCHES.filter(m => isCriteria2MatchAvailable(m));
        } else {
            return savedMatches.grandFinal ? [] : ['Grand Final'];
        }
    };

    // --- SAVE MATCH ---
    const handleSaveMatch = () => {
        if (!selectedMatch || !teamA || !teamB || !winner) {
            alert('Please select a match, both teams, and the winner before saving.');
            return;
        }
        if (teamA === teamB) {
            alert('Team A and Team B cannot be the same!');
            return;
        }

        // Store result
        const result = { match: selectedMatch, teamA, teamB, winner };
        setMatchResults(prev => ({ ...prev, [selectedMatch]: result }));

        // Mark as saved
        if (currentCriteria === 0) {
            setSavedMatches(prev => ({ ...prev, criteria1: [...prev.criteria1, selectedMatch] }));
        } else if (currentCriteria === 1) {
            setSavedMatches(prev => ({ ...prev, criteria2: [...prev.criteria2, selectedMatch] }));
        } else {
            setSavedMatches(prev => ({ ...prev, grandFinal: true }));
        }

        // Reset selections
        setSelectedMatch('');
        setTeamA('');
        setTeamB('');
        setWinner('');
    };

    // --- NAVIGATION ---
    const handleNextCriteria = () => {
        if (currentCriteria < 2) {
            setCurrentCriteria(prev => prev + 1);
            resetSelections();
        }
    };

    const resetSelections = () => {
        setSelectedMatch('');
        setTeamA('');
        setTeamB('');
        setWinner('');
    };

    const availableMatches = getAvailableMatches();

    // --- TEAMS USED IN SAVED MATCHES (per criteria) ---
    const getUsedTeams = () => {
        const used = new Set();
        const criteriaKey = currentCriteria === 0 ? 'criteria1' : currentCriteria === 1 ? 'criteria2' : 'grandFinal';
        Object.values(matchResults).forEach(r => {
            // Only count teams used in the current criteria's saved matches
            const savedList = currentCriteria === 0 ? savedMatches.criteria1 : currentCriteria === 1 ? savedMatches.criteria2 : [];
            if (savedList.includes(r.match) || (currentCriteria === 2 && savedMatches.grandFinal)) {
                used.add(r.teamA);
                used.add(r.teamB);
            }
        });
        // Also add currently selected teams
        if (teamA) used.add(teamA);
        if (teamB) used.add(teamB);
        return used;
    };

    // --- GET FIXTURE INFO for selected match ---
    const getFixtureTeams = () => {
        if (!selectedMatch || currentCriteria !== 0) return null;
        const matchIndex = CRITERIA1_MATCHES.indexOf(selectedMatch);
        if (matchIndex === -1 || !fixtureData[matchIndex]) return null;
        const fixture = fixtureData[matchIndex];
        if (fixture.home && fixture.away) return `${fixture.home} vs ${fixture.away}`;
        if (fixture.home) return fixture.home;
        if (fixture.away) return fixture.away;
        return null;
    };

    const usedTeams = getUsedTeams();
    const fixtureInfo = getFixtureTeams();

    // --- TITLE ---
    const getTitle = () => {
        if (currentCriteria === 2) return 'GRAND FINAL';
        return CRITERIA_LABELS[currentCriteria];
    };

    return (
        <div style={pageContainer}>
            {/* Background overlay */}
            <div style={overlay}></div>

            {/* Content */}
            <div style={contentWrapper}>
                {/* Title */}
                <h1 style={{
                    ...titleStyle,
                    color: currentCriteria === 2 ? '#ffd700' : '#ffcc00',
                    textShadow: currentCriteria === 2
                        ? '0 0 30px rgba(255, 215, 0, 0.8), 0 0 60px rgba(255, 215, 0, 0.4)'
                        : '0 0 20px rgba(255, 204, 0, 0.6)'
                }}>
                    {getTitle()} {currentCriteria === 2 && '🏆'}
                </h1>

                {/* Main content area */}
                <div style={mainArea}>
                    {/* Left column */}
                    <div style={leftColumn}>
                        {/* Select Match Dropdown */}
                        <div style={dropdownContainer}>
                            <select
                                value={selectedMatch}
                                onChange={e => setSelectedMatch(e.target.value)}
                                style={selectMatchStyle}
                            >
                                <option value="" disabled>SELECT MATCH</option>
                                {availableMatches.map(m => (
                                    <option key={m} value={m}>{m.toUpperCase()}</option>
                                ))}
                            </select>
                            <span style={dropdownArrow}>▾</span>
                        </div>

                        {/* Row 1: Team A label + SELECT TEAM A */}
                        <div style={teamRowContainer}>
                            <div style={teamLabelOval}>
                                {teamA || 'Team A'}
                            </div>
                            <select
                                value={teamA}
                                onChange={e => setTeamA(e.target.value)}
                                style={teamSelectStyle}
                            >
                                <option value="" disabled>SELECT TEAM A PLAYERS</option>
                                {teams.filter(t => !usedTeams.has(t.name) || t.name === teamA).map((t, i) => (
                                    <option key={i} value={t.name} disabled={t.name === teamB}>
                                        {t.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Row 2: Team B label + SELECT TEAM B */}
                        <div style={teamRowContainer}>
                            <div style={{ ...teamLabelOval, background: 'linear-gradient(135deg, #1565c0, #0d47a1)' }}>
                                {teamB || 'Team B'}
                            </div>
                            <select
                                value={teamB}
                                onChange={e => setTeamB(e.target.value)}
                                style={{ ...teamSelectStyle, borderColor: '#00c6ff' }}
                            >
                                <option value="" disabled>SELECT TEAM B PLAYERS</option>
                                {teams.filter(t => !usedTeams.has(t.name) || t.name === teamB).map((t, i) => (
                                    <option key={i} value={t.name} disabled={t.name === teamA}>
                                        {t.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Right column — Image placeholder */}
                    <div style={imagePlaceholder}>
                        {/* User will add an image here later */}
                    </div>
                </div>

                {/* Bottom section — Team cards & Winner */}
                <div style={bottomSection}>
                    <div style={teamCardContainer}>
                        {/* Team A Card */}
                        <div style={teamCard}>
                            <div style={{ ...teamCardHeader, background: 'linear-gradient(90deg, #00c853, #1b5e20)' }}>
                                TEAM A
                            </div>
                            <div style={teamCardBody}>
                                {teamA || '—'}
                            </div>
                        </div>

                        {/* Winner Card */}
                        <div style={{ ...teamCard, minWidth: '200px' }}>
                            <div style={{ ...teamCardHeader, background: 'linear-gradient(90deg, #f9a825, #f57f17)' }}>
                                WINNER
                            </div>
                            <div style={teamCardBody}>
                                {teamA && teamB ? (
                                    <select
                                        value={winner}
                                        onChange={e => setWinner(e.target.value)}
                                        style={winnerSelectStyle}
                                    >
                                        <option value="" disabled>Select Winner</option>
                                        <option value={teamA}>{teamA}</option>
                                        <option value={teamB}>{teamB}</option>
                                    </select>
                                ) : (
                                    '—'
                                )}
                            </div>
                        </div>

                        {/* Team B Card */}
                        <div style={teamCard}>
                            <div style={{ ...teamCardHeader, background: 'linear-gradient(90deg, #d32f2f, #b71c1c)' }}>
                                TEAM B
                            </div>
                            <div style={teamCardBody}>
                                {teamB || '—'}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action buttons */}
                <div style={actionBar}>
                    <div style={actionLeft}>
                        <button onClick={handleSaveMatch} style={saveBtnStyle}>
                            SAVE MATCH
                        </button>
                    </div>
                    <div>
                        <button onClick={handleNextCriteria} style={nextBtnStyle}>
                            POINTS TABLE
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// ==================== STYLES ====================

const pageContainer = {
    position: 'relative',
    minHeight: 'calc(100vh - 90px)',
    width: '100%',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
};

const overlay = {
    position: 'absolute',
    top: 0, left: 0, width: '100%', height: '100%',
    background: 'linear-gradient(180deg, rgba(10, 20, 60, 0.85) 0%, rgba(5, 10, 40, 0.95) 100%)',
    zIndex: 0,
};

const contentWrapper = {
    position: 'relative',
    zIndex: 1,
    padding: '30px 40px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    flex: 1,
};

const titleStyle = {
    textAlign: 'center',
    fontSize: '3rem',
    fontWeight: '900',
    letterSpacing: '4px',
    textTransform: 'uppercase',
    margin: '0 0 10px 0',
    fontFamily: "'Segoe UI', 'Impact', sans-serif",
};

const mainArea = {
    display: 'flex',
    gap: '30px',
    alignItems: 'flex-start',
    flex: 1,
};

const leftColumn = {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
    flex: '0 0 auto',
    minWidth: '320px',
};

const dropdownContainer = {
    position: 'relative',
    width: '340px',
};

const selectMatchStyle = {
    width: '100%',
    padding: '12px 40px 12px 15px',
    fontSize: '1rem',
    fontWeight: '700',
    letterSpacing: '1px',
    background: 'rgba(0, 0, 0, 0.7)',
    color: 'white',
    border: '2px solid rgba(255, 255, 255, 0.3)',
    borderRadius: '6px',
    cursor: 'pointer',
    outline: 'none',
    appearance: 'none',
    WebkitAppearance: 'none',
    MozAppearance: 'none',
};

const dropdownArrow = {
    position: 'absolute',
    right: '15px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'white',
    pointerEvents: 'none',
    fontSize: '1rem',
};

const teamRowContainer = {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
    flexWrap: 'wrap',
};

const teamLabelOval = {
    padding: '10px 20px',
    fontSize: '0.85rem',
    fontWeight: '700',
    letterSpacing: '1px',
    background: 'linear-gradient(135deg, #d32f2f, #b71c1c)',
    color: 'white',
    border: 'none',
    borderRadius: '30px',
    textAlign: 'center',
    whiteSpace: 'nowrap',
    minWidth: '100px',
};

const teamSelectStyle = {
    padding: '12px 20px',
    fontSize: '0.85rem',
    fontWeight: '700',
    letterSpacing: '1px',
    background: 'transparent',
    color: 'white',
    border: '3px solid #d32f2f',
    borderRadius: '30px',
    cursor: 'pointer',
    outline: 'none',
    appearance: 'none',
    WebkitAppearance: 'none',
    MozAppearance: 'none',
    textAlign: 'center',
    minWidth: '200px',
};

const imagePlaceholder = {
    flex: 1,
    minHeight: '200px',
    maxWidth: '450px',
    background: 'linear-gradient(135deg, rgba(200, 215, 240, 0.9), rgba(220, 230, 250, 0.7))',
    borderRadius: '16px',
    marginLeft: 'auto',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2)',
};

const bottomSection = {
    display: 'flex',
    justifyContent: 'center',
    marginTop: '5px',
};

const teamCardContainer = {
    display: 'flex',
    gap: '15px',
    alignItems: 'stretch',
};

const teamCard = {
    minWidth: '120px',
    borderRadius: '6px',
    overflow: 'hidden',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
};

const teamCardHeader = {
    padding: '6px 20px',
    color: 'white',
    fontWeight: '800',
    fontSize: '0.8rem',
    letterSpacing: '1px',
    textAlign: 'center',
    textTransform: 'uppercase',
};

const teamCardBody = {
    padding: '10px 15px',
    background: 'rgba(230, 230, 240, 0.9)',
    color: '#333',
    textAlign: 'center',
    fontSize: '0.85rem',
    fontWeight: '600',
    minHeight: '35px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
};

const winnerSelectStyle = {
    width: '100%',
    padding: '4px',
    fontSize: '0.8rem',
    background: 'transparent',
    border: '1px solid #ccc',
    borderRadius: '4px',
    cursor: 'pointer',
    outline: 'none',
    color: '#333',
    fontWeight: '600',
};

const actionBar = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '5px',
};

const actionLeft = {
    display: 'flex',
    gap: '15px',
    alignItems: 'center',
};

const baseBtnStyle = {
    padding: '12px 30px',
    fontSize: '1rem',
    fontWeight: '800',
    letterSpacing: '1px',
    border: 'none',
    borderRadius: '30px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    textTransform: 'uppercase',
};

const saveBtnStyle = {
    ...baseBtnStyle,
    background: 'linear-gradient(45deg, #ffcc00, #ffaa00)',
    color: '#000',
    boxShadow: '0 4px 15px rgba(255, 204, 0, 0.4)',
};

const nextBtnStyle = {
    ...baseBtnStyle,
    background: 'linear-gradient(45deg, #ffcc00, #ffaa00)',
    color: '#000',
    boxShadow: '0 4px 15px rgba(255, 204, 0, 0.4)',
};

export default Matches;
