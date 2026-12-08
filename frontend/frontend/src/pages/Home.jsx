import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser, resetAuctionData } from '../services/api';
import Trophy3D from '../components/Trophy3D';
import { assetUrl } from '../utils/assetUrl';

const LEFT_LETTERS = ['I', 'P', 'L'];
const RIGHT_LETTERS = ['2', '7'];

const Home = () => {
  const navigate = useNavigate();
  const stageRef = useRef(null);

  // --- AUTH STATE ---
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [resetPass, setResetPass] = useState('');

  // --- INTERACTIVE POSTER LETTER STATE ---
  const [activeLetter, setActiveLetter] = useState(null);

  // --- AUTH HANDLERS ---
  const handleStartClick = () => {
    if (localStorage.getItem('isLoggedIn') === 'true') {
      navigate('/auction');
    } else {
      setShowLoginModal(true);
    }
  };

  const handleLoginSubmit = async (e) => {
    if (e) e.preventDefault();
    const result = await loginUser(username, password);
    if (result.success) {
      setShowLoginModal(false);
      navigate('/auction');
    } else {
      alert('Invalid Credentials!');
    }
  };

  const handleResetSubmit = async (e) => {
    if (e) e.preventDefault();
    if (resetPass === 'admin123') {
      if (confirm('Are you sure? This will delete all auction progress.')) {
        await resetAuctionData();

        const keysToClear = [
          'isLoggedIn',
          'ipl_auction_data',
          'ipl_match_players',
          'ipl_saved_matches',
          'ipl_match_results',
          'ipl_fixture_matches',
          'ipl_top_teams',
          'ipl_selected_match',
          'ipl_team_a',
          'ipl_team_b',
          'ipl_fixtures_locked',
          'ipl_points_table',
        ];
        keysToClear.forEach((k) => localStorage.removeItem(k));
        sessionStorage.clear();

        setShowResetModal(false);
        window.location.hash = '#/';
        window.location.reload();
      }
    } else {
      alert('Wrong Password!');
    }
  };

  return (
    <main
      ref={stageRef}
      style={{
        position: 'relative',
        minHeight: 'calc(100vh - 76px)',
        width: '100%',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '12px 20px 26px',
        userSelect: 'none',
      }}
    >
      {/* TOP BAR: RESET PILL */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          maxWidth: '1440px',
          width: '100%',
          margin: '0 auto',
          zIndex: 20,
        }}
      >
        <button
          onClick={() => setShowResetModal(true)}
          className="jl-pill-btn"
          style={{
            padding: '8px 18px',
            background: 'var(--jl-surface)',
            color: '#c92a2a',
            fontSize: '0.95rem',
          }}
        >
          ↻ Reset Auction
        </button>
      </div>

      {/* GIANT POSTER TYPOGRAPHY: [ IPL ] — [ 3D TROPHY ] — [ 27 ] */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          maxWidth: '1440px',
          width: '100%',
          margin: '0 auto',
          minHeight: '420px',
        }}
      >
        <div className="jl-hero-stage" style={{ gap: 'clamp(10px, 1.8vw, 28px)' }}>
          {/* LEFT GROUP: IPL */}
          <div
            aria-label="IPL"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'clamp(4px, 0.7vw, 12px)',
              zIndex: 2,
            }}
          >
            {LEFT_LETTERS.map((char, idx) => {
              const letterKey = `left-${idx}`;
              const isActive = activeLetter === letterKey;
              return (
                <div
                  key={letterKey}
                  onMouseEnter={() => setActiveLetter(letterKey)}
                  onMouseLeave={() => setActiveLetter(null)}
                  onClick={() => setActiveLetter(isActive ? null : letterKey)}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    cursor: 'pointer',
                    fontFamily: 'var(--jl-font-poster)',
                    fontWeight: 400,
                    fontSize: 'clamp(9.5rem, 25vw, 29rem)',
                    lineHeight: 0.78,
                    letterSpacing: '-0.03em',
                    color: 'var(--jl-accent)',
                    WebkitTextStroke: '5px var(--jl-border)',
                    paintOrder: 'stroke fill',
                    padding: '0 0.01em',
                    transform: isActive
                      ? `scaleX(0.80) scaleY(1.42) rotate(${idx % 2 === 0 ? -2.5 : 2.5}deg)`
                      : 'scaleX(0.76) scaleY(1.34)',
                    transition: 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {char}
                </div>
              );
            })}
          </div>

          {/* CENTERPIECE: Interactive 3D GLB TATA IPL Trophy between IPL & 27 */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginTop: '-12px',
              zIndex: 5,
            }}
          >
            <div
              style={{
                position: 'absolute',
                width: 'clamp(220px, 24vw, 330px)',
                height: 'clamp(220px, 24vw, 330px)',
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255,219,59,0.34) 0%, rgba(255,219,59,0) 70%)',
                pointerEvents: 'none',
              }}
            />
            <Trophy3D modelUrl={assetUrl('/ipl-trophy.glb')} fallbackImg={assetUrl('/ipl_trophy.png')} />
          </div>

          {/* RIGHT GROUP: 27 */}
          <div
            aria-label="27"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'clamp(4px, 0.7vw, 12px)',
              zIndex: 2,
            }}
          >
            {RIGHT_LETTERS.map((char, idx) => {
              const letterKey = `right-${idx}`;
              const isActive = activeLetter === letterKey;
              return (
                <div
                  key={letterKey}
                  onMouseEnter={() => setActiveLetter(letterKey)}
                  onMouseLeave={() => setActiveLetter(null)}
                  onClick={() => setActiveLetter(isActive ? null : letterKey)}
                  style={{
                    position: 'relative',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    cursor: 'pointer',
                    fontFamily: 'var(--jl-font-poster)',
                    fontWeight: 400,
                    fontSize: 'clamp(9.5rem, 25vw, 29rem)',
                    lineHeight: 0.78,
                    letterSpacing: '-0.03em',
                    color: 'var(--jl-accent)',
                    WebkitTextStroke: '5px var(--jl-border)',
                    paintOrder: 'stroke fill',
                    padding: '0 0.01em',
                    transform: isActive
                      ? `scaleX(0.80) scaleY(1.42) rotate(${idx % 2 === 0 ? -2.5 : 2.5}deg)`
                      : 'scaleX(0.76) scaleY(1.34)',
                    transition: 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                >
                  {char}

                  {/* MEGA 27! sticker on 7 */}
                  {idx === 1 && (
                    <div
                      style={{
                        position: 'absolute',
                        top: '5%',
                        right: '-18%',
                        background: 'var(--jl-highlight)',
                        color: '#000',
                        border: '2px solid #222',
                        borderRadius: '51px',
                        padding: '4px 14px',
                        fontFamily: 'var(--jl-font-hand)',
                        fontWeight: 400,
                        fontSize: 'clamp(0.95rem, 1.45vw, 1.4rem)',
                        lineHeight: 1.2,
                        letterSpacing: '0.04em',
                        WebkitTextStroke: '0px',
                        whiteSpace: 'nowrap',
                        transform: 'scaleX(1.30) scaleY(0.75) rotate(11deg)',
                        boxShadow: '0 4px 0 #222',
                        pointerEvents: 'none',
                      }}
                    >
                      MEGA 27!
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* BOTTOM ACTION BAR */}
      <div
        style={{
          position: 'relative',
          zIndex: 20,
          maxWidth: '1440px',
          width: '100%',
          margin: '0 auto',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span className="jl-bracket-tag">[ Live Bidding • 10 Franchises • 2027 ]</span>
          <span
            style={{
              fontFamily: 'var(--jl-font-display)',
              fontSize: '1.05rem',
              color: 'var(--jl-surface)',
              opacity: 0.92,
              letterSpacing: '0.01em',
            }}
          >
            Build your 2027 squad, lock fixtures, and simulate the championship.
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <button
            onClick={() => navigate('/teams')}
            className="jl-pill-btn"
            style={{
              padding: '13px 24px',
              background: 'var(--jl-surface)',
              color: 'var(--jl-ink)',
              fontSize: '1.05rem',
            }}
          >
            View Squads
          </button>

          <button
            onClick={() => navigate('/rules')}
            className="jl-pill-btn"
            style={{
              padding: '13px 24px',
              background: 'var(--jl-accent)',
              color: 'var(--jl-bg-deep)',
              fontSize: '1.05rem',
            }}
          >
            Rule Book
          </button>

          <button
            onClick={handleStartClick}
            className="jl-pill-btn"
            style={{
              padding: '14px 34px',
              background: 'var(--jl-highlight)',
              color: '#000',
              fontSize: '1.25rem',
              fontWeight: 800,
            }}
          >
            ENTER AUCTION ROOM ➔
          </button>
        </div>
      </div>

      {/* LOGIN MODAL */}
      {showLoginModal && (
        <div style={modalOverlay}>
          <form onSubmit={handleLoginSubmit} style={modalBox}>
            <span className="jl-bracket-tag" style={{ color: 'var(--jl-bg-deep)', fontSize: '1.1rem' }}>
              [ Auction Access ]
            </span>
            <h2 style={modalTitle}>Admin / Team Login</h2>
            <input
              type="text"
              placeholder="Username (e.g. admin or csk)"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={inputStyle}
              autoFocus
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
            />
            <button type="submit" className="jl-pill-btn" style={primaryModalBtn}>
              Login ➔
            </button>
            <button
              type="button"
              onClick={() => setShowLoginModal(false)}
              className="jl-pill-btn"
              style={cancelModalBtn}
            >
              Cancel
            </button>
          </form>
        </div>
      )}

      {/* RESET MODAL */}
      {showResetModal && (
        <div style={modalOverlay}>
          <form onSubmit={handleResetSubmit} style={modalBox}>
            <span className="jl-bracket-tag" style={{ color: '#c92a2a', fontSize: '1.1rem' }}>
              [ Danger Zone ]
            </span>
            <h2 style={{ ...modalTitle, color: '#c92a2a' }}>⚠️ Reset 2027 Auction</h2>
            <input
              type="password"
              placeholder="Admin Password"
              value={resetPass}
              onChange={(e) => setResetPass(e.target.value)}
              style={inputStyle}
              autoFocus
            />
            <button
              type="submit"
              className="jl-pill-btn"
              style={{ ...primaryModalBtn, background: '#e03131', color: '#fff' }}
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setShowResetModal(false)}
              className="jl-pill-btn"
              style={cancelModalBtn}
            >
              Cancel
            </button>
          </form>
        </div>
      )}
    </main>
  );
};

const modalOverlay = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0, 0, 0, 0.72)',
  backdropFilter: 'blur(8px)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 2000,
  padding: '20px',
};

const modalBox = {
  background: '#ffffff',
  color: '#000',
  padding: '28px',
  borderRadius: '20px',
  border: '2px solid #222',
  boxShadow: '0 10px 0 #222',
  width: '100%',
  maxWidth: '340px',
  textAlign: 'center',
};

const modalTitle = {
  fontFamily: 'var(--jl-font-display)',
  fontSize: '1.75rem',
  fontWeight: 800,
  margin: '6px 0 14px',
  color: '#111',
  textTransform: 'uppercase',
  letterSpacing: '-0.02em',
};

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  margin: '8px 0',
  borderRadius: '10px',
  border: '1.5px solid #222',
  fontFamily: 'var(--jl-font-body)',
  fontSize: '1rem',
  outline: 'none',
};

const primaryModalBtn = {
  width: '100%',
  padding: '12px',
  background: 'var(--jl-accent)',
  color: '#000',
  fontSize: '1.05rem',
  marginTop: '12px',
};

const cancelModalBtn = {
  width: '100%',
  padding: '10px',
  background: '#eef0e8',
  color: '#222',
  fontSize: '0.95rem',
  marginTop: '8px',
};

export default Home;
