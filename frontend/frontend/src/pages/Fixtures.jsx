import { useState, useEffect } from 'react';
import { useAuction } from '../context/AuctionContext';

const Fixtures = () => {
    const { teams, tournament } = useAuction();
    const { winners } = tournament;

    // --- LEAGUE MATCHES ---
    const [leagueMatches, setLeagueMatches] = useState([
        { id: 'M1', home: '', away: '' },
        { id: 'M2', home: '', away: '' },
        { id: 'M3', home: '', away: '' },
        { id: 'M4', home: '', away: '' },
        { id: 'M5', home: '', away: '' }
    ]);

    const handleLeagueChange = (index, field, value) => {
        const newMatches = [...leagueMatches];
        newMatches[index][field] = value;
        setLeagueMatches(newMatches);
    };

    // Persist fixture data to localStorage for Matches page
    useEffect(() => {
        localStorage.setItem('ipl_fixture_matches', JSON.stringify(leagueMatches));
    }, [leagueMatches]);

    // --- FILTER LOGIC ---
    const getUsedTeams = () => {
        const used = [];
        leagueMatches.forEach(m => {
            if (m.home) used.push(m.home);
            if (m.away) used.push(m.away);
        });
        return used;
    };

    const TeamSelect = ({ value, onChange, placeholder }) => {
        const usedTeams = getUsedTeams();
        const availableTeams = teams.filter(t => t.name === value || !usedTeams.includes(t.name));

        return (
            <select
                value={value || ''}
                onChange={e => onChange(e.target.value)}
                style={selectStyle}
            >
                <option value="" disabled>{placeholder}</option>
                {availableTeams.map((t, i) => (
                    <option key={i} value={t.name}>{t.name}</option>
                ))}
            </select>
        );
    };

    // --- CARDS ---
    const LeagueCard = ({ match, index, top, left }) => (
        <div style={{ position: 'absolute', top, left, width: '210px', height: '60px', zIndex: 10 }}>
            <div style={cardBodyLeague}>
                <div style={matchNumberBox}>M{index + 1}</div>
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <TeamSelect value={match.home} onChange={v => handleLeagueChange(index, 'home', v)} placeholder="Home" />
                    <TeamSelect value={match.away} onChange={v => handleLeagueChange(index, 'away', v)} placeholder="Away" />
                </div>
            </div>
        </div>
    );

    // Updated BracketCard to accept 'hideSeparator' prop
    const BracketCard = ({ title, subTitle, top, left, width = '200px', height = '80px', isFinal, t1, t2, hideSeparator }) => (
        <div style={{ position: 'absolute', top, left, width, height, zIndex: 10 }}>
            <div style={{
                background: isFinal ? '#ffd700' : 'linear-gradient(90deg, #1e3c72, #2a5298)',
                color: isFinal ? '#000' : '#fff',
                padding: '4px 8px', borderRadius: '4px 4px 0 0',
                fontWeight: 'bold', fontSize: '0.65rem', textTransform: 'uppercase',
                display: 'flex', justifyContent: 'space-between'
            }}>
                <span>{title}</span>
                <span style={{ fontSize: '0.55rem', opacity: 0.8, textTransform: 'none' }}>{subTitle}</span>
            </div>
            <div style={{
                background: 'rgba(15, 23, 42, 0.95)', border: isFinal ? '1px solid #ffd700' : '1px solid rgba(255,255,255,0.15)',
                borderRadius: '0 0 4px 4px', padding: '10px', height: '100%',
                display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '8px',
                boxShadow: '0 4px 10px rgba(0,0,0,0.3)', boxSizing: 'border-box'
            }}>
                <div style={readOnlyBox}>{t1}</div>

                {/* Conditionally render separator line */}
                {!isFinal && !hideSeparator && <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)' }}></div>}

                <div style={readOnlyBox}>{t2}</div>
            </div>
        </div>
    );

    // --- POSITIONS ---
    const pos = {
        m1: '20px', m2: '120px', m3: '220px', m4: '320px', m5: '420px',
        q1: '20px',
        ko: '190px',
        elim: '380px',
        q2: '105px',
        final: '105px'
    };

    return (
        <div style={pageContainer}>
            <div style={contentArea}>

                <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
                    <defs>
                        <marker id="arrowWhite" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#fff" /></marker>
                        <marker id="arrowGold" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L0,6 L9,3 z" fill="#ffd700" /></marker>
                    </defs>

                    {/* League -> Bracket Connectors */}
                    <path d="M 250 50 L 300 50 L 300 60 L 350 60" stroke="rgba(255,255,255,0.2)" strokeWidth="1" fill="none" />
                    <path d="M 250 150 L 300 150 L 300 80 L 350 80" stroke="rgba(255,255,255,0.2)" strokeWidth="1" fill="none" />
                    <path d="M 250 250 L 300 250 L 300 230 L 350 230" stroke="rgba(255,255,255,0.2)" strokeWidth="1" fill="none" />
                    <path d="M 250 350 L 300 350 L 300 400 L 350 400" stroke="rgba(255,255,255,0.2)" strokeWidth="1" fill="none" />
                    <path d="M 250 450 L 300 450 L 300 420 L 350 420" stroke="rgba(255,255,255,0.2)" strokeWidth="1" fill="none" />

                    {/* --- BRACKET FLOW --- */}

                    {/* Q1 Winner -> Final TOP HALF */}
                    <path d="M 550 50 L 870 50 L 870 130 L 890 130" stroke="#ffd700" strokeWidth="1" fill="none" markerEnd="url(#arrowGold)" />

                    {/* Q1 Loser -> Q2 Top Input */}
                    <path d="M 550 70 L 580 70 L 580 130 L 610 130" stroke="#fff" strokeWidth="1" fill="none" markerEnd="url(#arrowWhite)" />

                    {/* Elim Winner -> KO Bottom Input */}
                    <path d="M 550 420 L 580 420 L 580 270 L 550 270" stroke="#fff" strokeWidth="1" fill="none" markerEnd="url(#arrowWhite)" />

                    {/* KO Winner -> Q2 Bottom Input */}
                    <path d="M 550 230 L 580 230 L 580 170 L 610 170" stroke="#fff" strokeWidth="1" fill="none" markerEnd="url(#arrowWhite)" />

                    {/* Q2 Winner -> Final BOTTOM HALF */}
                    <path d="M 850 150 L 870 150 L 870 180 L 890 180" stroke="#fff" strokeWidth="1" fill="none" markerEnd="url(#arrowWhite)" />

                </svg>


                {/* --- LEAGUE MATCHES --- */}
                {leagueMatches.map((m, i) => (
                    <LeagueCard key={i} match={m} index={i} top={Object.values(pos)[i]} left="40px" />
                ))}

                {/* --- BRACKET --- */}

                <BracketCard title="QUALIFIER 1" subTitle="(Rank 1 vs 2)" top={pos.q1} left="350px"
                    t1="Rank 1" t2="Rank 2"
                />

                <BracketCard title="KNOCKOUT" subTitle="(Rank 3 vs Elim)" top={pos.ko} left="350px"
                    t1="Rank 3" t2={winners.elim || 'Winner Elim'}
                />

                <BracketCard title="ELIMINATOR" subTitle="(Rank 4 vs 5)" top={pos.elim} left="350px"
                    t1="Rank 4" t2="Rank 5"
                />

                <BracketCard
                    title="QUALIFIER 2"
                    subTitle="Q1 Loser vs KO Winner"
                    top={pos.q2}
                    left="610px"
                    width="240px"
                    height="100px"
                    hideSeparator={true} // Separator removed here
                    t1={winners.q1 ? `Loser Q1 (${winners.q1 === 'Rank 1' ? 'Rank 2' : 'Rank 1'})` : 'Loser Q1'}
                    t2={winners.ko || 'Winner Knockout'}
                />

                <BracketCard title="GRAND FINAL" subTitle="The Ultimate Glory" top={pos.final} left="890px" width="260px" height="100px" isFinal
                    t1={winners.q1 || 'Qualifier 1 Winner'}
                    t2={winners.chal || 'Qualifier 2 Winner'}
                />

            </div>
        </div>
    );
};

// --- STYLES ---

const pageContainer = {
    height: 'calc(100vh - 90px)', width: '100%',
    background: '#0f172a',
    position: 'relative', overflowX: 'auto', overflowY: 'hidden'
};

const contentArea = {
    minWidth: '1200px', height: '100%', position: 'relative'
};

const cardBodyLeague = {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '4px', padding: '6px',
    display: 'flex', gap: '6px', alignItems: 'center',
    height: '100%', boxSizing: 'border-box'
};

const matchNumberBox = {
    width: '24px', height: '100%',
    background: '#ffd700', color: '#000',
    borderRadius: '3px', display: 'flex', justifyContent: 'center', alignItems: 'center',
    fontWeight: 'bold', fontSize: '0.7rem'
};

const selectStyle = {
    width: '100%', padding: '3px', fontSize: '0.75rem',
    background: 'rgba(0,0,0,0.5)', color: 'white',
    border: '1px solid rgba(255,255,255,0.2)', borderRadius: '3px',
    cursor: 'pointer', outline: 'none'
};

const readOnlyBox = {
    padding: '4px', background: 'rgba(255,255,255,0.08)',
    border: '1px solid rgba(255,255,255,0.1)', borderRadius: '3px',
    color: '#ccc', textAlign: 'center', fontSize: '0.75rem'
};

export default Fixtures;