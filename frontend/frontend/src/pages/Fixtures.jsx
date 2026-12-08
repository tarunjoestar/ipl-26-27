import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuction } from '../context/AuctionContext';

const Fixtures = () => {
    const { teams } = useAuction();
    const navigate = useNavigate();

    // --- LEAGUE MATCHES ---
    const [leagueMatches, setLeagueMatches] = useState(() => {
        try {
            const stored = localStorage.getItem('ipl_fixture_matches');
            return stored ? JSON.parse(stored) : [
                { id: 'M1', home: '', away: '', winner: '', margin: '' },
                { id: 'M2', home: '', away: '', winner: '', margin: '' },
                { id: 'M3', home: '', away: '', winner: '', margin: '' },
                { id: 'M4', home: '', away: '', winner: '', margin: '' },
                { id: 'M5', home: '', away: '', winner: '', margin: '' }
            ];
        } catch {
            return [
                { id: 'M1', home: '', away: '', winner: '', margin: '' },
                { id: 'M2', home: '', away: '', winner: '', margin: '' },
                { id: 'M3', home: '', away: '', winner: '', margin: '' },
                { id: 'M4', home: '', away: '', winner: '', margin: '' },
                { id: 'M5', home: '', away: '', winner: '', margin: '' }
            ];
        }
    });

    // --- LOCK STATE ---
    const [isLocked, setIsLocked] = useState(() => {
        try {
            return localStorage.getItem('ipl_fixtures_locked') === 'true';
        } catch { return false; }
    });

    // --- TOP TEAMS (sorted by margin after all matches) ---
    const [topTeams, setTopTeams] = useState(() => {
        try {
            const stored = localStorage.getItem('ipl_top_teams');
            return stored ? JSON.parse(stored) : ['', '', '', '', ''];
        } catch { return ['', '', '', '', '']; }
    });

    // --- MATCH RESULTS (from Matches page) ---
    const [matchResults, setMatchResults] = useState(() => {
        try {
            const stored = localStorage.getItem('ipl_match_results');
            return stored ? JSON.parse(stored) : {};
        } catch { return {}; }
    });

    // --- PERSIST ---
    useEffect(() => {
        localStorage.setItem('ipl_fixture_matches', JSON.stringify(leagueMatches));
    }, [leagueMatches]);

    useEffect(() => {
        localStorage.setItem('ipl_fixtures_locked', isLocked.toString());
    }, [isLocked]);

    useEffect(() => {
        localStorage.setItem('ipl_top_teams', JSON.stringify(topTeams));
    }, [topTeams]);

    // --- POLL MATCH RESULTS from localStorage ---
    useEffect(() => {
        const interval = setInterval(() => {
            try {
                const stored = localStorage.getItem('ipl_match_results');
                if (stored) {
                    const results = JSON.parse(stored);
                    setMatchResults(results);

                    // Update league matches with results
                    setLeagueMatches(prev => {
                        const updated = prev.map(m => {
                            const result = results[m.id];
                            if (result) {
                                return {
                                    ...m,
                                    winner: result.winner || '',
                                    margin: result.margin || ''
                                };
                            }
                            return m;
                        });
                        return JSON.stringify(updated) !== JSON.stringify(prev) ? updated : prev;
                    });
                }
            } catch { /* ignore */ }
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    // --- COMPUTE TOP TEAMS when all 5 matches finished ---
    useEffect(() => {
        const allDone = leagueMatches.every(m => m.winner);
        if (allDone && leagueMatches.some(m => m.winner)) {
            const sorted = [...leagueMatches]
                .sort((a, b) => {
                    const diff = parseFloat(b.margin || 0) - parseFloat(a.margin || 0);
                    if (diff !== 0) return diff;
                    // Lower match number (M1, M2...) wins tie
                    const idA = parseInt(a.id.replace('M', '')) || 0;
                    const idB = parseInt(b.id.replace('M', '')) || 0;
                    return idA - idB;
                })
                .map(m => m.winner);
            setTopTeams(sorted);
        }
    }, [leagueMatches]);

    const handleLeagueChange = (index, field, value) => {
        if (isLocked) return;
        const newMatches = [...leagueMatches];
        newMatches[index] = { ...newMatches[index], [field]: value };
        setLeagueMatches(newMatches);
    };

    // --- GET AVAILABLE TEAMS for a specific slot ---
    const getAvailableTeams = (matchIndex, field) => {
        const used = [];
        leagueMatches.forEach((m, i) => {
            // Skip the current slot being edited
            if (i === matchIndex && field === 'home') {
                // Only count the away value of this match
                if (m.away) used.push(m.away);
            } else if (i === matchIndex && field === 'away') {
                // Only count the home value of this match
                if (m.home) used.push(m.home);
            } else {
                // Count both values of other matches
                if (m.home) used.push(m.home);
                if (m.away) used.push(m.away);
            }
        });
        const currentValue = leagueMatches[matchIndex][field];
        return teams.filter(t => t.name === currentValue || !used.includes(t.name));
    };

    // --- ALL TEAMS ASSIGNED? ---
    const allTeamsAssigned = leagueMatches.every(m => m.home && m.away);

    // --- LOCK TOGGLE ---
    const handleLock = () => {
        if (!allTeamsAssigned && !isLocked) {
            alert('Please assign Home and Away teams for all 5 matches before locking.');
            return;
        }

        // Prevent unlocking if any match has been played
        if (isLocked && Object.keys(matchResults).length > 0) {
            alert('Matches have already started! Fixtures cannot be unlocked once match results are recorded.');
            return;
        }

        setIsLocked(prev => !prev);
    };



    // --- TOP TEAM BOX (header + body, same size as M card) ---
    const TopTeamBox = ({ label, teamName, top, left }) => (
        <div style={{ position: 'absolute', top, left, width: '210px', height: '60px', zIndex: 10 }}>
            {/* Golden header */}
            <div style={{
                background: 'linear-gradient(90deg, #ffd700, #ffaa00)',
                color: '#1a1a2e',
                padding: '3px 8px',
                borderRadius: '4px 4px 0 0',
                fontWeight: 'bold',
                fontSize: '0.7rem',
                textTransform: 'uppercase',
                textAlign: 'center',
                letterSpacing: '1px',
            }}>
                {label}
            </div>
            {/* Body */}
            <div style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderTop: 'none',
                borderRadius: '0 0 4px 4px',
                padding: '6px 8px',
                textAlign: 'center',
                fontSize: '0.7rem',
                fontWeight: '600',
                color: teamName ? '#fff' : 'rgba(255,255,255,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flex: 1,
                height: 'calc(100% - 24px)',
                boxSizing: 'border-box',
            }}>
                {teamName || '—'}
            </div>
        </div>
    );

    // --- BRACKET CARD ---
    const BracketCard = ({ title, top, left, width = '187px', height = '102px', isFinal, t1, t2, winner }) => (
        <div style={{ position: 'absolute', top, left, width, height, zIndex: 10 }}>
            <div style={{
                background: isFinal ? '#ffd700' : 'linear-gradient(90deg, #1e3c72, #2a5298)',
                color: isFinal ? '#000' : '#fff',
                padding: '3px 8px', borderRadius: '4px 4px 0 0',
                fontWeight: 'bold', fontSize: '0.7rem', textTransform: 'uppercase',
                textAlign: 'center', letterSpacing: '1px',
            }}>
                {title}
            </div>
            <div style={{
                background: 'rgba(15, 23, 42, 0.95)',
                border: isFinal ? '1px solid #ffd700' : '1px solid rgba(255,255,255,0.15)',
                borderRadius: '0 0 4px 4px', padding: '5px',
                display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '5px',
                boxShadow: '0 4px 10px rgba(0,0,0,0.3)', boxSizing: 'border-box',
                height: `calc(${height} - 22px)`,
            }}>
                <div style={{
                    ...readOnlyBox,
                    ...(winner === t1 && t1 && !t1.includes('Winner') && !t1.includes('Loser') && !t1.includes('Top Team') ? {
                        background: 'rgba(0, 200, 83, 0.3)',
                        border: '1px solid #00c853',
                        color: '#fff',
                        fontWeight: 'bold'
                    } : {})
                }}>{t1}</div>
                <div style={{
                    ...readOnlyBox,
                    ...(winner === t2 && t2 && !t2.includes('Winner') && !t2.includes('Loser') && !t2.includes('Top Team') ? {
                        background: 'rgba(0, 200, 83, 0.3)',
                        border: '1px solid #00c853',
                        color: '#fff',
                        fontWeight: 'bold'
                    } : {})
                }}>{t2}</div>
            </div>
        </div>
    );

    // --- Bracket fill logic ---
    const q1T1 = topTeams[0] || 'Top Team 1';
    const q1T2 = topTeams[1] || 'Top Team 2';
    const elimT1 = topTeams[3] || 'Top Team 4';
    const elimT2 = topTeams[4] || 'Top Team 5';
    const koT1 = topTeams[2] || 'Top Team 3';

    const q1Winner = matchResults['Qualifier 1']?.winner || '';
    const q1Loser = matchResults['Qualifier 1'] ? (matchResults['Qualifier 1'].teamA === q1Winner ? matchResults['Qualifier 1'].teamB : matchResults['Qualifier 1'].teamA) : '';
    const elimWinner = matchResults['Eliminator']?.winner || '';
    const koWinner = matchResults['Knockout']?.winner || '';
    const q2Winner = matchResults['Qualifier 2']?.winner || '';

    return (
        <div style={pageContainer}>
            <div style={contentArea}>

                {/* SVG Connectors */}
                <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                    <defs>
                        <marker id="arrowWhite" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="rgba(255,255,255,0.5)" /></marker>
                        <marker id="arrowGold" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#ffd700" /></marker>
                        <marker id="arrowLeft" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="rgba(255,255,255,0.5)" /></marker>
                    </defs>

                    {/* === SINGLE VERTICAL BAR connecting M1–M5 === */}
                    <line x1="265" y1="50" x2="265" y2="370" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />

                    {/* M1 stub → vertical → Top Team 1 */}
                    <line x1="250" y1="50" x2="265" y2="50" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                    <line x1="265" y1="50" x2="290" y2="50" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                    {/* M2 stub → vertical → Top Team 2 */}
                    <line x1="250" y1="130" x2="265" y2="130" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                    <line x1="265" y1="130" x2="290" y2="130" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                    {/* M3 stub → vertical → Top Team 3 */}
                    <line x1="250" y1="210" x2="265" y2="210" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                    <line x1="265" y1="210" x2="290" y2="210" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                    {/* M4 stub → vertical → Top Team 4 */}
                    <line x1="250" y1="290" x2="265" y2="290" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                    <line x1="265" y1="290" x2="290" y2="290" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                    {/* M5 stub → vertical → Top Team 5 */}
                    <line x1="250" y1="370" x2="265" y2="370" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                    <line x1="265" y1="370" x2="290" y2="370" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />

                    {/* === Top Teams → Bracket Cards === */}
                    {/* TT1 middle → Q1 top slot (Top Team 1 box) */}
                    <path d="M 500 50 L 520 50 L 520 63 L 540 63" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none" markerEnd="url(#arrowWhite)" />
                    {/* TT2 middle → Q1 bottom slot (Top Team 2 box) */}
                    <path d="M 500 130 L 520 130 L 520 101 L 540 101" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none" markerEnd="url(#arrowWhite)" />

                    {/* TT3 middle → KO top slot (Top Team 3 box) */}
                    <path d="M 500 210 L 520 210 L 520 202 L 540 202" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none" markerEnd="url(#arrowWhite)" />

                    {/* TT4 middle → Elim top slot (Top Team 4 box) */}
                    <path d="M 500 290 L 520 290 L 520 341 L 540 341" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none" markerEnd="url(#arrowWhite)" />
                    {/* TT5 middle → Elim bottom slot (Top Team 5 box) */}
                    <path d="M 500 370 L 520 370 L 520 379 L 540 379" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none" markerEnd="url(#arrowWhite)" />

                    {/* === Playoff Flow === */}
                    {/* Elim center → KO Eliminator Winner slot (backward arrow, right-to-right) */}
                    <path d="M 727 349 L 742 349 L 742 240 L 729 240" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none" markerEnd="url(#arrowLeft)" />

                    {/* Q1 Top Team 1 slot → Final Q1 Winner slot */}
                    <path d="M 727 63 L 970 63 L 970 202 L 994 202" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none" markerEnd="url(#arrowWhite)" />

                    {/* Q1 Top Team 2 slot → Q2 Q1 Loser slot */}
                    <path d="M 727 101 L 745 101 L 745 202 L 767 202" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none" markerEnd="url(#arrowWhite)" />

                    {/* KO center → Q2 Knockout Winner slot */}
                    <path d="M 727 210 L 750 210 L 750 240 L 767 240" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none" markerEnd="url(#arrowWhite)" />

                    {/* Q2 center → Final Q2 Winner slot */}
                    <path d="M 954 210 L 978 210 L 978 240 L 994 240" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none" markerEnd="url(#arrowWhite)" />
                </svg>

                {/* --- LEAGUE MATCHES (inline, not a component, to avoid remounting) --- */}
                {leagueMatches.map((m, i) => {
                    const homeTeams = getAvailableTeams(i, 'home');
                    const awayTeams = getAvailableTeams(i, 'away');
                    const isHomeWinner = m.winner && m.winner === m.home;
                    const isAwayWinner = m.winner && m.winner === m.away;
                    return (
                        <div key={i} style={{ position: 'absolute', top: `${20 + i * 80}px`, left: '40px', width: '210px', height: '60px', zIndex: 10 }}>
                            <div style={cardBodyLeague}>
                                <div style={matchNumberBox}>M{i + 1}</div>
                                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                    <select
                                        value={m.home || ''}
                                        onChange={e => handleLeagueChange(i, 'home', e.target.value)}
                                        style={{
                                            ...selectStyle,
                                            pointerEvents: isLocked ? 'none' : 'auto',
                                            opacity: isLocked ? 0.8 : 1,
                                            ...(isHomeWinner ? {
                                                boxShadow: '0 0 10px rgba(0, 200, 83, 0.8)',
                                                border: '2px solid #00c853',
                                                background: 'rgba(0, 200, 83, 0.3)',
                                                color: '#fff', fontWeight: 'bold'
                                            } : {}),
                                        }}
                                        disabled={isLocked}
                                    >
                                        <option value="" disabled>Home</option>
                                        {homeTeams.map((t, j) => (
                                            <option key={j} value={t.name}>{t.name}</option>
                                        ))}
                                    </select>
                                    <select
                                        value={m.away || ''}
                                        onChange={e => handleLeagueChange(i, 'away', e.target.value)}
                                        style={{
                                            ...selectStyle,
                                            pointerEvents: isLocked ? 'none' : 'auto',
                                            opacity: isLocked ? 0.8 : 1,
                                            ...(isAwayWinner ? {
                                                boxShadow: '0 0 10px rgba(0, 200, 83, 0.8)',
                                                border: '2px solid #00c853',
                                                background: 'rgba(0, 200, 83, 0.3)',
                                                color: '#fff', fontWeight: 'bold'
                                            } : {}),
                                        }}
                                        disabled={isLocked}
                                    >
                                        <option value="" disabled>Away</option>
                                        {awayTeams.map((t, j) => (
                                            <option key={j} value={t.name}>{t.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div style={marginBox}>
                                    {m.margin ? parseFloat(m.margin).toFixed(1) : ''}
                                </div>
                            </div>
                        </div>
                    );
                })}

                {/* --- TOP TEAMS --- */}
                <TopTeamBox label="Top Team 1" teamName={topTeams[0]} top="20px" left="290px" />
                <TopTeamBox label="Top Team 2" teamName={topTeams[1]} top="100px" left="290px" />
                <TopTeamBox label="Top Team 3" teamName={topTeams[2]} top="180px" left="290px" />
                <TopTeamBox label="Top Team 4" teamName={topTeams[3]} top="260px" left="290px" />
                <TopTeamBox label="Top Team 5" teamName={topTeams[4]} top="340px" left="290px" />

                {/* --- BRACKET --- */}
                <BracketCard title="Qualifier 1" top="20px" left="540px"
                    t1={q1T1} t2={q1T2}
                    winner={matchResults['Qualifier 1']?.winner}
                />

                <BracketCard title="Knockout" top="159px" left="540px"
                    t1={koT1} t2={elimWinner || 'Eliminator Winner'}
                    winner={matchResults['Knockout']?.winner}
                />

                <BracketCard title="Eliminator" top="298px" left="540px"
                    t1={elimT1} t2={elimT2}
                    winner={matchResults['Eliminator']?.winner}
                />

                <BracketCard title="Qualifier 2" top="159px" left="767px"
                    t1={q1Loser || 'Qualifier 1 Loser'} t2={koWinner || 'Knockout Winner'}
                    winner={matchResults['Qualifier 2']?.winner}
                />

                <BracketCard title="Final" top="159px" left="994px" isFinal
                    t1={q1Winner || 'Qualifier 1 Winner'} t2={q2Winner || 'Qualifier 2 Winner'}
                    winner={matchResults['Grand Final']?.winner}
                />

                {/* --- LOCK BUTTON --- */}
                <div
                    onClick={handleLock}
                    style={{
                        position: 'absolute',
                        top: '15px',
                        right: '20px',
                        zIndex: 20,
                        width: '44px',
                        height: '44px',
                        borderRadius: '8px',
                        background: isLocked
                            ? 'linear-gradient(135deg, #ffd700, #ffaa00)'
                            : 'rgba(255,255,255,0.1)',
                        border: isLocked ? '2px solid #ffd700' : '2px solid rgba(255,255,255,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: isLocked ? '0 0 15px rgba(255,215,0,0.4)' : 'none',
                    }}
                    title={isLocked ? 'Unlock fixtures' : 'Lock fixtures'}
                >
                    <span style={{ fontSize: '1.3rem' }}>{isLocked ? '🔒' : '🔓'}</span>
                </div>

                {/* --- BOTTOM BUTTONS --- */}
                <div style={{
                    position: 'absolute',
                    bottom: '20px',
                    right: '20px',
                    zIndex: 20,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    alignItems: 'flex-end',
                }}>
                    <button
                        onClick={() => navigate('/points-table')}
                        style={showPtsBtnStyle}
                    >
                        SHOW POINTS TABLE
                    </button>
                    <button
                        onClick={() => isLocked && navigate('/matches')}
                        disabled={!isLocked}
                        style={{
                            ...startMatchBtnStyle,
                            opacity: isLocked ? 1 : 0.4,
                            cursor: isLocked ? 'pointer' : 'not-allowed',
                        }}
                    >
                        START MATCH &nbsp; →
                    </button>
                </div>

            </div>
        </div>
    );
};

// ==================== STYLES ====================

const pageContainer = {
    height: 'calc(100vh - 76px)', width: '100%',
    background: 'var(--jl-card-bg)',
    backdropFilter: 'blur(12px)',
    borderTop: '2px solid var(--jl-border)',
    position: 'relative', overflowX: 'auto', overflowY: 'hidden',
};

const contentArea = {
    minWidth: '1120px', height: '100%', position: 'relative',
};

const cardBodyLeague = {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '4px', padding: '6px',
    display: 'flex', gap: '6px', alignItems: 'center',
    height: '100%', boxSizing: 'border-box',
};

const matchNumberBox = {
    width: '28px', minWidth: '28px', height: '100%',
    background: '#ffd700', color: '#000',
    borderRadius: '3px', display: 'flex', justifyContent: 'center', alignItems: 'center',
    fontWeight: 'bold', fontSize: '0.7rem',
};

const marginBox = {
    width: '36px', minWidth: '36px', height: '100%',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '3px',
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    fontSize: '0.6rem', fontWeight: '700', color: '#ffd700',
};

const selectStyle = {
    width: '100%', padding: '3px', fontSize: '0.7rem',
    background: 'rgba(0,0,0,0.5)', color: 'white',
    border: '1px solid rgba(255,255,255,0.2)', borderRadius: '3px',
    cursor: 'pointer', outline: 'none',
};

const readOnlyBox = {
    padding: '4px 8px', background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px',
    color: '#ccc', textAlign: 'center', fontSize: '0.7rem', fontWeight: '600',
};

const showPtsBtnStyle = {
    padding: '10px 24px',
    fontSize: '0.8rem',
    fontWeight: '800',
    letterSpacing: '0.5px',
    border: '2px solid var(--jl-border)',
    borderRadius: '51px',
    background: 'var(--jl-surface)',
    color: '#000',
    cursor: 'pointer',
    textTransform: 'uppercase',
    boxShadow: '0 4px 0 var(--jl-border)',
};

const startMatchBtnStyle = {
    padding: '12px 30px',
    fontSize: '0.9rem',
    fontWeight: '800',
    letterSpacing: '0.5px',
    border: '2px solid var(--jl-border)',
    borderRadius: '51px',
    background: 'var(--jl-highlight)',
    color: '#000',
    cursor: 'pointer',
    textTransform: 'uppercase',
    boxShadow: '0 4px 0 var(--jl-border)',
};

export default Fixtures;