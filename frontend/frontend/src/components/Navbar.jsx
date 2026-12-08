import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const NAV_ITEMS = [
  { label: 'Auction', to: '/auction' },
  { label: 'Teams', to: '/teams' },
  { label: 'Fixtures', to: '/fixtures' },
  { label: 'Matches', to: '/matches' },
  { label: 'Rules', to: '/rules' },
];

const StaggerText = ({ text }) => (
  <span className="jl-stagger-label">
    {text.split('').map((ch, idx) => (
      <span
        key={idx}
        className="jl-stagger-char"
        style={{ transitionDelay: `${idx * 18}ms` }}
      >
        {ch === ' ' ? '\u00A0' : ch}
      </span>
    ))}
  </span>
);

const SwatchButton = ({ size = 48, onClick, title }) => (
  <button
    onClick={onClick}
    title={title}
    aria-label={title}
    className="jl-swatch-btn"
    style={{
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: '50%',
      background: 'var(--jl-accent)',
      border: '1.5px solid var(--jl-border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      flexShrink: 0,
      padding: 0,
      boxShadow: '0 4px 0 var(--jl-border)',
      transition: 'transform 0.2s ease, background-color 0.3s ease',
    }}
  >
    <svg
      className="jl-swatch-spin"
      width={Math.round(size * 0.68)}
      height={Math.round(size * 0.68)}
      viewBox="0 0 40 40"
      fill="none"
    >
      <path
        d="M20 2L23.9 10.7L32.7 7.3L29.3 16.1L38 20L29.3 23.9L32.7 32.7L23.9 29.3L20 38L16.1 29.3L7.3 32.7L10.7 23.9L2 20L10.7 16.1L7.3 7.3L16.1 10.7L20 2Z"
        fill="var(--jl-bg)"
        stroke="var(--jl-border)"
        strokeWidth="1.5"
      />
      <circle cx="20" cy="20" r="5" fill="var(--jl-highlight)" stroke="var(--jl-border)" strokeWidth="1.5" />
    </svg>
  </button>
);

const Navbar = () => {
  const location = useLocation();
  const { theme, cycleTheme } = useTheme();

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        padding: '16px 20px 10px',
        background: 'transparent',
      }}
    >
      {/* DESKTOP BAR (matches JuicyLads top block bar + swatch rotator) */}
      <nav
        className="jl-nav-desktop"
        style={{
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          maxWidth: '1440px',
          margin: '0 auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            flex: 1,
            border: '1.5px solid var(--jl-border)',
            background: 'var(--jl-surface)',
            overflow: 'hidden',
            height: '48px',
          }}
        >
          {/* Left Brand Block */}
          <Link
            to="/"
            className="jl-nav-link"
            style={{
              flex: '1.8 1 280px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 18px',
              background: location.pathname === '/' ? 'var(--jl-surface)' : '#f5f7ef',
              color: 'var(--jl-ink)',
              textDecoration: 'none',
              fontFamily: 'var(--jl-font-display)',
              fontWeight: 700,
              fontSize: '18px',
              letterSpacing: '-0.02em',
              borderRight: '1.5px solid var(--jl-border)',
            }}
          >
            <StaggerText text="IPL AUCTION ©2027" />
            <span
              style={{
                fontFamily: 'var(--jl-font-hand)',
                fontSize: '1rem',
                color: 'var(--jl-bg-deep)',
              }}
            >
              [ SASTRA E-CELL ]
            </span>
          </Link>

          {/* Navigation Items */}
          {NAV_ITEMS.map((item, idx) => {
            const isActive =
              location.pathname === item.to ||
              (item.to === '/teams' && location.pathname.startsWith('/team/')) ||
              (item.to === '/matches' &&
                (location.pathname.startsWith('/select-players') ||
                  location.pathname === '/points-table'));

            return (
              <Link
                key={item.to}
                to={item.to}
                className="jl-nav-link"
                style={{
                  flex: '1 1 140px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 18px',
                  background: isActive ? 'var(--jl-accent)' : 'var(--jl-surface)',
                  color: 'var(--jl-ink)',
                  textDecoration: 'none',
                  fontFamily: 'var(--jl-font-display)',
                  fontWeight: isActive ? 800 : 600,
                  fontSize: '18px',
                  letterSpacing: '-0.02em',
                  borderRight: idx < NAV_ITEMS.length - 1 ? '1.5px solid var(--jl-border)' : 'none',
                  transition: 'background-color 0.2s ease',
                }}
              >
                <StaggerText text={item.label} />
                {isActive && (
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: 'var(--jl-bg)',
                      border: '1px solid var(--jl-border)',
                    }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        <SwatchButton
          size={48}
          onClick={cycleTheme}
          title={`Switch palette (Current: ${theme.name})`}
        />
      </nav>

      {/* MOBILE / TABLET PILL BAR (matches JuicyLads mobile 51px pill nav + 38px swatch) */}
      <nav
        className="jl-nav-mobile"
        style={{
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            overflowX: 'auto',
            flex: 1,
            paddingBottom: '2px',
          }}
        >
          <Link
            to="/"
            style={{
              padding: '10px 14px',
              borderRadius: '51px',
              background: location.pathname === '/' ? 'var(--jl-surface)' : 'var(--jl-accent)',
              color: location.pathname === '/' ? 'var(--jl-ink)' : 'var(--jl-bg-deep)',
              border: '1.5px solid var(--jl-border)',
              textDecoration: 'none',
              fontFamily: 'var(--jl-font-display)',
              fontWeight: 800,
              fontSize: '14px',
              letterSpacing: '-0.02em',
              whiteSpace: 'nowrap',
            }}
          >
            IPL ©27
          </Link>
          {NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                style={{
                  padding: '10px 14px',
                  borderRadius: '51px',
                  background: isActive ? 'var(--jl-surface)' : 'var(--jl-accent)',
                  color: isActive ? 'var(--jl-ink)' : 'var(--jl-bg-deep)',
                  border: '1.5px solid var(--jl-border)',
                  textDecoration: 'none',
                  fontFamily: 'var(--jl-font-display)',
                  fontWeight: 700,
                  fontSize: '14px',
                  letterSpacing: '-0.02em',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
        <SwatchButton
          size={38}
          onClick={cycleTheme}
          title={`Switch palette (Current: ${theme.name})`}
        />
      </nav>
    </header>
  );
};

export default Navbar;
