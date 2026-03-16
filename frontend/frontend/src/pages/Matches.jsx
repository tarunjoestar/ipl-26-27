import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuction } from '../context/AuctionContext';

const ALL_MATCHES = ['M1', 'M2', 'M3', 'M4', 'M5', 'Qualifier 1', 'Eliminator', 'Knockout', 'Qualifier 2', 'Grand Final'];

const Matches = () => {
    const { teams, getTeamValidation } = useAuction();
    const navigate = useNavigate();

    // --- FIXTURE DATA (from Fixtures page) ---
    const [fixtureData, setFixtureData] = useState([]);
    const [topTeams, setTopTeams] = useState(['', '', '', '', '']);

    // --- MATCH RESULTS (persisted) ---
    const [matchResults, setMatchResults] = useState(() => {
        try {
            const stored = localStorage.getItem('ipl_match_results');
            return stored ? JSON.parse(stored) : {};
        } catch { return {}; }
    });

    // --- CURRENT SELECTIONS (persisted in sessionStorage for navigation) ---
    const [selectedMatch, setSelectedMatch] = useState(() => {
        try { return sessionStorage.getItem('ipl_selected_match') || ''; } catch { return ''; }
    });
    const [teamA, setTeamA] = useState(() => {
        try { return sessionStorage.getItem('ipl_team_a') || ''; } catch { return ''; }
    });
    const [teamB, setTeamB] = useState(() => {
        try { return sessionStorage.getItem('ipl_team_b') || ''; } catch { return ''; }
    });

    // --- ANIMATION STATE ---
    const [showScoreA, setShowScoreA] = useState(false);
    const [showScoreB, setShowScoreB] = useState(false);
    const [showWinner, setShowWinner] = useState(false);
    const [animationDone, setAnimationDone] = useState(false);

    // --- LOAD FIXTURES ---
    useEffect(() => {
        try {
            const stored = localStorage.getItem('ipl_fixture_matches');
            if (stored) setFixtureData(JSON.parse(stored));
            const storedTop = localStorage.getItem('ipl_top_teams');
            if (storedTop) setTopTeams(JSON.parse(storedTop));
        } catch { /* ignore */ }
    }, []);

    // --- PERSIST MATCH RESULTS ---
    useEffect(() => {
        localStorage.setItem('ipl_match_results', JSON.stringify(matchResults));
    }, [matchResults]);

    // --- PERSIST CURRENT SELECTIONS ---
    useEffect(() => {
        sessionStorage.setItem('ipl_selected_match', selectedMatch);
        sessionStorage.setItem('ipl_team_a', teamA);
        sessionStorage.setItem('ipl_team_b', teamB);
    }, [selectedMatch, teamA, teamB]);

    // --- DETERMINE CURRENT CRITERIA from selected match ---
    // --- DETERMINE CURRENT CRITERIA from progress ---
    const getCurrentCriteria = () => {
        if (selectedMatch) {
            if (['M1', 'M2', 'M3', 'M4', 'M5'].includes(selectedMatch)) return 0;
            if (['Qualifier 1', 'Eliminator', 'Knockout', 'Qualifier 2'].includes(selectedMatch)) return 1;
            if (selectedMatch === 'Grand Final') return 2;
        }

        // Persistent detection if no selection
        const leagueMatches = ['M1', 'M2', 'M3', 'M4', 'M5'];
        const allLeagueDone = leagueMatches.every(m => matchResults[m]);
        if (!allLeagueDone) return 0;

        const playoffMatches = ['Qualifier 1', 'Eliminator', 'Knockout', 'Qualifier 2'];
        const allPlayoffDone = playoffMatches.every(m => matchResults[m]);
        if (!allPlayoffDone) return 1;

        return 2;
    };

    // --- AUTO-POPULATE TEAMS when match is selected ---
    useEffect(() => {
        if (!selectedMatch) {
            setTeamA('');
            setTeamB('');
            resetAnimation();
            return;
        }

        // Fresh load if state is empty (prevents sync issues)
        let currentFixtures = fixtureData;
        let currentTop = topTeams;
        if (fixtureData.length === 0) {
            try {
                const stored = localStorage.getItem('ipl_fixture_matches');
                if (stored) currentFixtures = JSON.parse(stored);
                const storedTop = localStorage.getItem('ipl_top_teams');
                if (storedTop) currentTop = JSON.parse(storedTop);
            } catch { /* ignore */ }
        }

        const matchIndex = ['M1', 'M2', 'M3', 'M4', 'M5'].indexOf(selectedMatch);
        if (matchIndex !== -1 && currentFixtures[matchIndex]) {
            setTeamA(currentFixtures[matchIndex].home || '');
            setTeamB(currentFixtures[matchIndex].away || '');
        } else if (selectedMatch === 'Qualifier 1') {
            setTeamA(currentTop[0] || '');
            setTeamB(currentTop[1] || '');
        } else if (selectedMatch === 'Eliminator') {
            setTeamA(currentTop[3] || '');
            setTeamB(currentTop[4] || '');
        } else if (selectedMatch === 'Knockout') {
            setTeamA(currentTop[2] || '');
            const elimWinner = matchResults['Eliminator']?.winner || '';
            setTeamB(elimWinner);
        } else if (selectedMatch === 'Qualifier 2') {
            const q1Result = matchResults['Qualifier 1'];
            const q1Loser = q1Result ? (q1Result.teamA === q1Result.winner ? q1Result.teamB : q1Result.teamA) : '';
            const koWinner = matchResults['Knockout']?.winner || '';
            setTeamA(q1Loser);
            setTeamB(koWinner);
        } else if (selectedMatch === 'Grand Final') {
            const q1Winner = matchResults['Qualifier 1']?.winner || '';
            const q2Winner = matchResults['Qualifier 2']?.winner || '';
            setTeamA(q1Winner);
            setTeamB(q2Winner);
        }

        resetAnimation();
    }, [selectedMatch, fixtureData, topTeams, matchResults]);

    const resetAnimation = () => {
        setShowScoreA(false);
        setShowScoreB(false);
        setShowWinner(false);
        setAnimationDone(false);
    };

    // --- GET AVAILABLE MATCHES (not yet played) ---
    const getAvailableMatches = () => {
        const leagueMatches = ['M1', 'M2', 'M3', 'M4', 'M5'];
        const allLeagueDone = leagueMatches.every(m => matchResults[m]);

        const available = [];

        // League matches
        leagueMatches.forEach(m => {
            if (!matchResults[m]) available.push(m);
        });

        // Playoff matches (only if all league done)
        if (allLeagueDone) {
            if (!matchResults['Qualifier 1']) available.push('Qualifier 1');
            if (!matchResults['Eliminator']) available.push('Eliminator');
            if (matchResults['Eliminator'] && !matchResults['Knockout']) available.push('Knockout');
            if (matchResults['Qualifier 1'] && matchResults['Knockout'] && !matchResults['Qualifier 2']) available.push('Qualifier 2');
            if (matchResults['Qualifier 1'] && matchResults['Qualifier 2'] && !matchResults['Grand Final']) available.push('Grand Final');
        }

        return available;
    };

    // --- PARSE PLAYER STATS STRING ---
    const parsePlayerStats = (statsStr) => {
        if (!statsStr || typeof statsStr !== 'string') return {};
        const stats = {};
        statsStr.split(',').forEach(part => {
            const [key, value] = (part || '').split(':').map(s => s.trim());
            if (!key || !value) return;
            let k = key.toUpperCase();
            // Standardize common keys for mapping
            if (k === 'ECONOMY' || k === 'ECON' || k === 'ECO') k = 'ECO';
            if (k === 'WICKETS' || k === 'WKTS') k = 'WKTS';
            stats[k] = parseFloat(value) || 0;
        });
        return stats;
    };

    // --- AGGREGATE TEAM STATS ---
    const getTeamStats = (teamName) => {
        const team = teams.find(t => t.name === teamName);
        if (!team || !team.players || team.players.length === 0) {
            return { totalRuns: 0, batAvg: 0, batSR: 0, totalWickets: 0, bowlAvg: 0, bowlSR: 0, economy: 0, totalOvers: 0 };
        }

        // IMPORTANT: We should only use the players SELECTED for this match if ipl_match_players exists
        const storedSelections = localStorage.getItem('ipl_match_players');
        let selectedNames = [];
        try {
            if (storedSelections) {
                const data = JSON.parse(storedSelections);
                selectedNames = data[teamName] || [];
            }
        } catch { /* ignore */ }

        // Fallback to all players if no selections yet
        const playersToScore = selectedNames.length > 0
            ? team.players.filter(p => selectedNames.includes(p.name))
            : team.players;

        let totalRuns = 0, batAvgSum = 0, batSRSum = 0, batCount = 0;
        let totalWickets = 0, bowlAvgSum = 0, bowlSRSum = 0, ecoSum = 0, totalOvers = 0, bowlCount = 0;

        playersToScore.forEach(p => {
            const s = parsePlayerStats(p.stats);
            const role = (p.role || '').toLowerCase();

            // Batting logic
            if (role.includes('batter') || role.includes('all-rounder')) {
                totalRuns += s['RUNS'] || 0;
                batAvgSum += s['AVG'] || 0;
                batSRSum += s['SR'] || 0;
                batCount++;
            }

            // Bowling logic
            if (role.includes('bowler') || role.includes('all-rounder')) {
                totalWickets += s['WKTS'] || 0;
                bowlAvgSum += s['BOWL_AVG'] || s['AVG'] || 0;
                bowlSRSum += s['BOWL_SR'] || s['SR'] || 0;
                ecoSum += s['ECO'] || 0;
                totalOvers += s['OVERS'] || 0;
                bowlCount++;
            }
        });

        return {
            totalRuns,
            batAvg: batCount > 0 ? batAvgSum / batCount : 0,
            batSR: batCount > 0 ? batSRSum / batCount : 0,
            totalWickets,
            bowlAvg: bowlCount > 0 ? bowlAvgSum / bowlCount : 0,
            bowlSR: bowlCount > 0 ? bowlSRSum / bowlCount : 0,
            economy: bowlCount > 0 ? ecoSum / bowlCount : 0,
            totalOvers,
        };
    };

    // --- SCORING FORMULAS ---
    // C1 = 150 + (3/500 * RunsA) - (7/100 * WktsB) - (3/200 * OversB)
    const calcScore1 = (statsA, statsB) => {
        return 150 + (3 / 500 * statsA.totalRuns) - (7 / 100 * statsB.totalWickets) - (3 / 200 * statsB.totalOvers);
    };

    // C2 = 185 + (RunsA/200) + (4/15 * BatAvgA) - (3/50 * WktsB) - (3/250 * OversB) - (4 * EcoB) - (7/25 * BowlAvgB)
  const calcScore2 = (statsA, statsB) => {

    const ecoStrength = 12 - statsB.economy;
    const avgStrength = 200 - statsB.bowlAvg;

    return 185
        + (statsA.totalRuns / 200)
        + (4/15 * statsA.batAvg)

        - (3/50 * statsB.totalWickets)
        - (3/250 * statsB.totalOvers)

        - (4 * ecoStrength)
        - ((7/25) * avgStrength);
};

    // C3 = 195 + (9/2000 * RunsA) + (13/20 * BatAvgA) + (11/200 * BatSRA) - (11/200 * WktsB
    // ) - (11/1000 * OversB) - (9/2 * EcoB) - (3/10 * BowlAvgB) - (1/5 * BowlSRB)
 const calcGrandFinal = (statsA, statsB) => {

    const ecoStrength = 12 - statsB.economy;
    const avgStrength = 200 - statsB.bowlAvg;
    const srStrength  = 150 - statsB.bowlSR;

    return 205
        + (9/2000 * statsA.totalRuns)
        + (13/20 * statsA.batAvg)
        + (11/200 * statsA.batSR)

        - (11/200 * statsB.totalWickets)
        - (11/1000 * statsB.totalOvers)

        - (4.5 * ecoStrength)
        - (0.3 * avgStrength)
        - (0.2 * srStrength);
};

    // --- COMPUTE SCORES ---
    const computeScores = () => {
        if (!teamA || !teamB || teamA === teamB) return null;

        const tA = teams.find(t => t.name === teamA);
        const tB = teams.find(t => t.name === teamB);

        const valA = getTeamValidation(tA);
        const valB = getTeamValidation(tB);

        // Special Rule: Automatic Elimination
        if (!valA.isValid && !valB.isValid) {
            return { scoreA: '0.00', scoreB: '0.00', winner: 'No Winner', label: 'Score', margin: '0.00', disqualified: true };
        }
        if (!valA.isValid) {
            return { scoreA: '0.00', scoreB: '100.00', winner: teamB, label: 'Score', margin: '0.00', disqualified: true, disqualifiedTeam: teamA };
        }
        if (!valB.isValid) {
            return { scoreA: '100.00', scoreB: '0.00', winner: teamA, label: 'Score', margin: '0.00', disqualified: true, disqualifiedTeam: teamB };
        }

        const statsA = getTeamStats(teamA);
        const statsB = getTeamStats(teamB);
        const criteria = getCurrentCriteria();

        let scoreA, scoreB, label;
        if (criteria === 0) {
            scoreA = calcScore1(statsA, statsB);
            scoreB = calcScore1(statsB, statsA);
            label = 'Score';
        } else if (criteria === 1) {
            scoreA = calcScore2(statsA, statsB);
            scoreB = calcScore2(statsB, statsA);
            label = 'Score';
        } else {
            scoreA = calcGrandFinal(statsA, statsB);
            scoreB = calcGrandFinal(statsB, statsA);
            label = 'Runs';
        }

        const winner = scoreA > scoreB ? teamA : scoreB > scoreA ? teamB : teamA;
        const margin = Math.abs(scoreA - scoreB).toFixed(2);
        return { scoreA: scoreA.toFixed(2), scoreB: scoreB.toFixed(2), winner, label, margin };
    };

    const scores = computeScores();

    // --- START SCORE ANIMATION ---
    const handleStartAnimation = () => {
        if (!scores || !teamA || !teamB) return;

        resetAnimation();
        setTimeout(() => setShowScoreA(true), 6000);
        setTimeout(() => setShowScoreB(true), 12000);
        setTimeout(() => {
            setShowWinner(true);
            setAnimationDone(true);
        }, 18000);
    };

    // --- SAVE MATCH ---
    const handleSaveMatch = () => {
        if (!selectedMatch || !teamA || !teamB || !scores) {
            alert('Please select a match and ensure both teams are set.');
            return;
        }

        const result = {
            match: selectedMatch,
            teamA,
            teamB,
            winner: scores.winner,
            scoreA: scores.scoreA,
            scoreB: scores.scoreB,
            margin: scores.margin,
        };

        const newResults = { ...matchResults, [selectedMatch]: result };
        setMatchResults(newResults);

        // Also update fixture data with winner and margin
        if (['M1', 'M2', 'M3', 'M4', 'M5'].includes(selectedMatch)) {
            const matchIndex = ['M1', 'M2', 'M3', 'M4', 'M5'].indexOf(selectedMatch);
            try {
                const stored = localStorage.getItem('ipl_fixture_matches');
                if (stored) {
                    const fixtures = JSON.parse(stored);
                    if (fixtures[matchIndex]) {
                        fixtures[matchIndex].winner = scores.winner;
                        fixtures[matchIndex].margin = scores.margin;
                        localStorage.setItem('ipl_fixture_matches', JSON.stringify(fixtures));
                    }

                    // Clear selections for these teams so they are fresh for next time
                    try {
                        const storedPlayers = localStorage.getItem('ipl_match_players');
                        if (storedPlayers) {
                            const data = JSON.parse(storedPlayers);
                            delete data[teamA];
                            delete data[teamB];
                            localStorage.setItem('ipl_match_players', JSON.stringify(data));
                        }
                    } catch { /* ignore */ }

                    // If all 5 league matches done, compute top teams by margin
                    const allDone = fixtures.every(f => f.winner);
                    if (allDone) {
                        const sorted = [...fixtures]
                            .sort((a, b) => {
                                const diff = parseFloat(b.margin || 0) - parseFloat(a.margin || 0);
                                if (diff !== 0) return diff;
                                // Tie-breaker: Match order (M1 > M2 > M3...)
                                const idA = parseInt(a.id.replace('M', '')) || 0;
                                const idB = parseInt(b.id.replace('M', '')) || 0;
                                return idA - idB;
                            })
                            .map(f => f.winner);
                        localStorage.setItem('ipl_top_teams', JSON.stringify(sorted));
                    }
                }
            } catch { /* ignore */ }
        }

        // Reset and go back to fixtures
        setSelectedMatch('');
        setTeamA('');
        setTeamB('');
        resetAnimation();
    };

    const availableMatches = getAvailableMatches();
    const criteria = getCurrentCriteria();

    // --- CRITERIA FORMULA DISPLAY ---
    const getCriteriaTitle = () => {
        if (criteria === 0) return 'CRITERIA 1';
        if (criteria === 1) return 'CRITERIA 2';
        return 'GRAND FINAL';
    };

    const getPageTitle = () => {
        if (availableMatches.length === 0 && Object.keys(matchResults).length > 0) return 'MATCH RESULTS';
        if (selectedMatch) return getCriteriaTitle();
        if (availableMatches.some(m => ['M1', 'M2', 'M3', 'M4', 'M5'].includes(m))) return 'CRITERIA 1';
        if (availableMatches.some(m => ['Qualifier 1', 'Eliminator', 'Knockout', 'Qualifier 2'].includes(m))) return 'CRITERIA 2';
        if (availableMatches.includes('Grand Final')) return 'GRAND FINAL';
        return 'ALL MATCHES COMPLETED';
    };

    const renderResultBox = (id) => {
        const r = matchResults[id];
        if (!r) return <div style={finalResultBoxEmpty} key={id}>{id.toUpperCase()}</div>;
        return (
            <div key={id} style={finalResultBox}>
                <div style={{ color: '#ffd700', fontWeight: '800', fontSize: '0.85rem', marginBottom: '8px', textTransform: 'uppercase' }}>
                    {id}
                </div>
                <div style={{ color: '#ffffff', fontSize: '0.9rem', fontWeight: '600', marginBottom: '8px' }}>
                    {r.teamA} <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem' }}>vs</span> {r.teamB}
                </div>
                <div style={{ color: '#00e676', fontSize: '1.1rem', fontWeight: '900', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    🏆 {r.winner}
                </div>
            </div>
        );
    };

    return (
        <div style={pageContainer}>
            <div style={overlay}></div>

            <div style={contentWrapper}>
                {/* Points Table button (Top-Left if Finished, Bottom-Right if Ongoing) */}
                <button
                    onClick={() => navigate('/points-table')}
                    style={{
                        position: 'fixed',
                        top: availableMatches.length === 0 ? '15px' : 'auto',
                        bottom: availableMatches.length === 0 ? 'auto' : '15px',
                        left: availableMatches.length === 0 ? '15px' : 'auto',
                        right: availableMatches.length === 0 ? 'auto' : '15px',
                        background: 'rgba(255,255,255,0.08)',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '6px',
                        color: '#fff',
                        padding: '8px 16px',
                        fontSize: '0.8rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        zIndex: 200,
                        letterSpacing: '0.5px',
                        boxShadow: availableMatches.length > 0 ? '0 4px 15px rgba(0,0,0,0.3)' : 'none',
                    }}
                >
                    POINTS TABLE
                </button>
                {/* Title */}
                <h1 style={{
                    ...titleStyle,
                    color: criteria === 2 ? '#ffd700' : '#ffcc00',
                    textShadow: criteria === 2
                        ? '0 0 30px rgba(255, 215, 0, 0.8), 0 0 60px rgba(255, 215, 0, 0.4)'
                        : '0 0 20px rgba(255, 204, 0, 0.6)',
                }}>
                    {getPageTitle()} {criteria === 2 && '🏆'}
                </h1>

                {/* Main content area */}
                {availableMatches.length > 0 ? (
                    <>
                        <div style={mainArea}>
                            {/* Left column */}
                            <div style={leftColumn}>
                                {/* Select Match row with Calculate button */}
                                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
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
                                    {teamA && teamB && !animationDone && (
                                        <button onClick={handleStartAnimation} style={calcBtnStyle}>
                                            ⚡ CALCULATE SCORES
                                        </button>
                                    )}
                                </div>

                                {/* Team A row */}
                                <div style={teamRowContainer}>
                                    <div style={{ ...teamLabelOval, background: 'linear-gradient(135deg, #00c853, #009624)' }}>
                                        {teamA || 'Team A'}
                                    </div>
                                    <button
                                        onClick={() => teamA && navigate(`/select-players/${encodeURIComponent(teamA)}`)}
                                        style={{ ...selectPlayerBtn, borderColor: '#00c853' }}
                                        disabled={!teamA}
                                    >
                                        SELECT TEAM A PLAYERS
                                    </button>
                                </div>

                                {/* Team B row */}
                                <div style={teamRowContainer}>
                                    <div style={{ ...teamLabelOval, background: 'linear-gradient(135deg, #d32f2f, #b71c1c)' }}>
                                        {teamB || 'Team B'}
                                    </div>
                                    <button
                                        onClick={() => teamB && navigate(`/select-players/${encodeURIComponent(teamB)}`)}
                                        style={{ ...selectPlayerBtn, borderColor: '#d32f2f' }}
                                        disabled={!teamB}
                                    >
                                        SELECT TEAM B PLAYERS
                                    </button>
                                </div>
                            </div>

                            {/* Right column — Criteria image */}
                            <div style={formulaBox}>
                                <img
                                    src={criteria === 0 ? '/c1.png' : criteria === 1 ? '/c2.png' : '/gf.png'}
                                    alt={getCriteriaTitle()}
                                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: '8px' }}
                                />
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
                                        <div style={{ fontWeight: '700', fontSize: '0.85rem' }}>{teamA || '—'}</div>
                                        {showScoreA && scores && (
                                            <div style={scoreReveal}>
                                                {scores.disqualified && scores.disqualifiedTeam === teamA ? 'DISQUALIFIED' : `${scores.label}: ${scores.scoreA}`}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Winner Card */}
                                <div style={{ ...teamCard, minWidth: '250px' }}>
                                    <div style={{ ...teamCardHeader, background: 'linear-gradient(90deg, #f9a825, #f57f17)' }}>
                                        WINNER
                                    </div>
                                    <div style={teamCardBody}>
                                        {showWinner && scores ? (
                                            <span style={{
                                                color: '#1565c0',
                                                fontWeight: '900',
                                                fontSize: '1.2rem',
                                                textShadow: '0 0 10px rgba(21, 101, 192, 0.3)',
                                                animation: 'fadeIn 0.5s ease',
                                            }}>
                                                🏆 {scores.winner}
                                            </span>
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
                                        <div style={{ fontWeight: '700', fontSize: '0.85rem' }}>{teamB || '—'}</div>
                                        {showScoreB && scores && (
                                            <div style={scoreReveal}>
                                                {scores.disqualified && scores.disqualifiedTeam === teamB ? 'DISQUALIFIED' : `${scores.label}: ${scores.scoreB}`}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Action buttons */}
                        <div style={actionBar}>
                            <div style={actionLeft}>
                                <button
                                    onClick={handleSaveMatch}
                                    style={{
                                        ...saveBtnStyle,
                                        opacity: animationDone ? 1 : 0.4,
                                        cursor: animationDone ? 'pointer' : 'not-allowed',
                                    }}
                                    disabled={!animationDone}
                                >
                                    SAVE MATCH
                                </button>
                            </div>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button onClick={() => navigate('/fixtures')} style={backBtnStyle}>
                                    ← FIXTURES
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    // ALL MATCHES FINISHED VIEW
                    <div style={{ ...finalResultsContainer, position: 'relative' }}>
                        {/* CRITERIA 1 */}
                        <div style={criteriaGroup}>
                            <div style={criteriaGroupTitle}>CRITERIA 1</div>
                            <div style={resultsRow}>
                                {['M1', 'M2', 'M3'].map(id => renderResultBox(id))}
                            </div>
                            <div style={resultsRow}>
                                {['M4', 'M5'].map(id => renderResultBox(id))}
                            </div>
                        </div>

                        {/* CRITERIA 2 */}
                        <div style={criteriaGroup}>
                            <div style={criteriaGroupTitle}>CRITERIA 2</div>
                            <div style={resultsRow}>
                                {['Qualifier 1', 'Eliminator', 'Knockout', 'Qualifier 2'].map(id => renderResultBox(id))}
                            </div>
                        </div>

                        {/* GRAND FINAL */}
                        <div style={criteriaGroup}>
                            <div style={criteriaGroupTitle}>GRAND FINAL</div>
                            <div style={resultsRow}>
                                {renderResultBox('Grand Final')}
                            </div>
                        </div>
                    </div>
                )}

                {/* Saved match results (only show if matches still going) */}
                {availableMatches.length > 0 && Object.keys(matchResults).length > 0 && (
                    <div style={resultsSection}>
                        <h3 style={{ color: '#ffd700', margin: '0 0 10px 0', fontSize: '0.85rem', letterSpacing: '2px' }}>MATCH RESULTS</h3>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                            {Object.entries(matchResults).map(([key, r]) => (
                                <div key={key} style={resultChip}>
                                    <span style={{ fontWeight: '800', color: '#ffd700' }}>{key}</span>
                                    <span style={{ fontSize: '0.7rem', color: '#aaa' }}>{r.teamA} vs {r.teamB}</span>
                                    <span style={{ fontSize: '0.7rem', color: '#00e676' }}>🏆 {r.winner}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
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
    padding: '15px 30px',
    display: 'flex',
    flexDirection: 'column',
    gap: '35px',
    flex: 1,
};

const titleStyle = {
    textAlign: 'center',
    fontSize: '2.5rem',
    fontWeight: '900',
    letterSpacing: '4px',
    textTransform: 'uppercase',
    margin: '0',
    fontFamily: "'Segoe UI', 'Impact', sans-serif",
};

const mainArea = {
    display: 'flex',
    gap: '20px',
    alignItems: 'flex-start',
};

const leftColumn = {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '27px',
    maxWidth: '500px',
};

const dropdownContainer = {
    position: 'relative',
    maxWidth: '390px',
};

const selectMatchStyle = {
    width: '100%',
    padding: '14px 26px',
    fontSize: '1.1rem',
    fontWeight: '700',
    letterSpacing: '1px',
    background: 'linear-gradient(135deg, #0d47a1, #1a237e)',
    color: 'white',
    border: '2px solid rgba(255,255,255,0.2)',
    borderRadius: '30px',
    cursor: 'pointer',
    outline: 'none',
    appearance: 'none',
    WebkitAppearance: 'none',
    MozAppearance: 'none',
    textAlign: 'center',
    // Options styling
    color: 'white',
    backgroundColor: '#0d47a1',
    border: '2px solid #0d47a1',
};

const dropdownArrow = {
    position: 'absolute',
    right: '15px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'white',
    fontSize: '1rem',
    pointerEvents: 'none',
};

const teamRowContainer = {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
    flexWrap: 'wrap',
};

const teamLabelOval = {
    padding: '10px 20px',
    fontSize: '0.8rem',
    fontWeight: '700',
    letterSpacing: '1px',
    background: 'linear-gradient(135deg, #d32f2f, #b71c1c)',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    textAlign: 'center',
    whiteSpace: 'nowrap',
    minWidth: '240px',
    width: '240px',
};

const selectPlayerBtn = {
    padding: '10px 20px',
    fontSize: '0.75rem',
    fontWeight: '700',
    letterSpacing: '1px',
    background: 'transparent',
    color: 'white',
    border: '2px solid #d32f2f',
    borderRadius: '30px',
    cursor: 'pointer',
    outline: 'none',
    textTransform: 'uppercase',
    transition: 'all 0.3s ease',
};

const calcBtnStyle = {
    padding: '12px 24px',
    fontSize: '0.85rem',
    fontWeight: '800',
    letterSpacing: '1px',
    border: 'none',
    borderRadius: '30px',
    background: 'linear-gradient(45deg, #00c853, #009624)',
    color: 'white',
    cursor: 'pointer',
    textTransform: 'uppercase',
    boxShadow: '0 4px 15px rgba(0, 200, 83, 0.4)',
    maxWidth: '250px',
    marginTop: '5px',
};

const formulaBox = {
    flex: 1,
    minHeight: '198px',
    maxWidth: '495px',
    background: 'linear-gradient(135deg, rgba(20, 30, 60, 0.95), rgba(15, 25, 50, 0.9))',
    borderRadius: '16px',
    marginLeft: 'auto',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255,255,255,0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
};

const formulaContainer = { textAlign: 'center', color: 'white', width: '100%' };

const formulaTitleStyle = {
    fontSize: '0.7rem', fontWeight: '800', letterSpacing: '2px',
    color: '#ffd700', marginBottom: '12px', textTransform: 'uppercase',
};

const formulaContent = {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    gap: '8px', flexWrap: 'wrap',
};

const formulaLine = { display: 'flex', alignItems: 'center', gap: '6px' };

const formulaVar = {
    fontStyle: 'italic', fontSize: '1.1rem', fontWeight: '700',
    color: '#e0e0e0', fontFamily: "'Georgia', 'Times New Roman', serif",
};

const formulaOp = {
    fontSize: '0.9rem', color: 'rgba(255, 255, 255, 0.7)',
    fontFamily: "'Georgia', 'Times New Roman', serif",
};

const formulaFrac = {
    fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.85)',
    fontFamily: "'Georgia', 'Times New Roman', serif", fontStyle: 'italic',
};

const fractionBlock = {
    display: 'inline-flex', flexDirection: 'column',
    alignItems: 'center', gap: '2px',
};

const numeratorStyle = { padding: '0 8px 4px 8px' };
const denominatorStyle = { padding: '4px 8px 0 8px' };

const fractionBar = {
    width: '100%', height: '2px',
    background: 'rgba(255, 255, 255, 0.6)', borderRadius: '1px',
};

const bottomSection = {
    display: 'flex', justifyContent: 'center', marginTop: '1px',
    paddingTop: '6px', paddingBottom: '6px',
};

const teamCardContainer = {
    display: 'flex', gap: '15px', alignItems: 'stretch',
};

const teamCard = {
    minWidth: '240px', borderRadius: '6px', overflow: 'hidden',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.3)',
};

const teamCardHeader = {
    padding: '6px 20px', color: 'white', fontWeight: '800',
    fontSize: '0.75rem', letterSpacing: '1px', textAlign: 'center',
    textTransform: 'uppercase',
};

const teamCardBody = {
    padding: '10px 15px',
    background: 'rgba(230, 230, 240, 0.9)',
    color: '#333', textAlign: 'center',
    fontSize: '0.8rem', fontWeight: '600',
    minHeight: '75px',
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', gap: '4px',
};

const scoreReveal = {
    fontSize: '0.8rem', fontWeight: '800', color: '#1565c0',
    background: 'rgba(21, 101, 192, 0.1)',
    padding: '4px 12px', borderRadius: '12px',
    animation: 'fadeIn 0.5s ease',
};

const actionBar = {
    display: 'flex', justifyContent: 'space-between',
    alignItems: 'center', marginTop: '-5px',
};

const actionLeft = { display: 'flex', gap: '15px', alignItems: 'center' };

const baseBtnStyle = {
    padding: '10px 24px', fontSize: '0.85rem', fontWeight: '800',
    letterSpacing: '1px', border: 'none', borderRadius: '30px',
    cursor: 'pointer', transition: 'all 0.3s ease', textTransform: 'uppercase',
};

const saveBtnStyle = {
    ...baseBtnStyle,
    background: 'linear-gradient(45deg, #ffcc00, #ffaa00)',
    color: '#000', boxShadow: '0 4px 15px rgba(255, 204, 0, 0.4)',
};

const backBtnStyle = {
    ...baseBtnStyle,
    background: 'rgba(255,255,255,0.1)',
    color: 'white', border: '1px solid rgba(255,255,255,0.3)',
};

const resultsSection = {
    marginTop: '10px',
    padding: '12px 16px',
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.1)',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
    gap: '10px',
};

const resultChip = {
    display: 'flex', flexDirection: 'column', gap: '2px',
    padding: '8px 14px', background: 'rgba(255,255,255,0.05)',
    borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)',
    width: '100%',
    boxSizing: 'border-box',
};

const finalResultsContainer = {
    display: 'flex',
    flexDirection: 'column',
    gap: '40px',
    padding: '20px',
    alignItems: 'center',
    width: '100%',
};

const criteriaGroup = {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    alignItems: 'center',
    width: '100%',
};

const criteriaGroupTitle = {
    color: '#ffd700',
    fontSize: '1.2rem',
    fontWeight: '900',
    letterSpacing: '3px',
    textTransform: 'uppercase',
    borderBottom: '2px solid rgba(255, 215, 0, 0.3)',
    paddingBottom: '8px',
    width: 'fit-content',
};

const resultsRow = {
    display: 'flex',
    gap: '20px',
    justifyContent: 'center',
    flexWrap: 'wrap',
    width: '100%',
};

const finalResultBox = {
    background: 'rgba(255, 255, 255, 0.05)',
    border: '2px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
    padding: '24px 15px',
    textAlign: 'center',
    width: '280px',
    height: '140px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
    transition: 'transform 0.3s ease',
    boxSizing: 'border-box',
};

const finalResultBoxEmpty = {
    ...finalResultBox,
    background: 'rgba(255, 255, 255, 0.02)',
    border: '2px dashed rgba(255, 255, 255, 0.05)',
    color: 'rgba(255, 255, 255, 0.1)',
    fontWeight: '700',
    fontSize: '0.8rem',
};

export default Matches;
