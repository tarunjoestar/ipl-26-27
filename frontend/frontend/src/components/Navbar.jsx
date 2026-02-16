import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();

  return (
    <nav style={{ 
        height: '90px', 
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(180deg, rgba(0, 80, 255, 0.9) 0%, rgba(0, 30, 100, 0.7) 100%)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255,255,255,0.2)',
        position: 'sticky', top: 0, zIndex: 1000,
        boxShadow: '0 4px 30px rgba(0, 50, 150, 0.5)'
    }}>

      {/* Left Logo */}
      <img src="/ipl_logo.png" alt="IPL" style={logoStyle('left')} />

      {/* Center Menu */}
      <div style={{ display: 'flex', gap: '30px' }}>
        {['Home', 'Auction', 'Teams', 'Fixtures', 'Matches', 'Rules'].map(item => (
            <NavLink 
                key={item} 
                to={item === 'Home' ? '/' : `/${item.toLowerCase()}`} 
                current={location.pathname} 
                label={item} 
            />
        ))}
      </div>

      {/* Right Logo */}
      <img src="/ecell_logo.png" alt="E-Cell" style={logoStyle('right')} />

    </nav>
  );
};

const logoStyle = (side) => ({
    position: 'absolute', [side]: '20px', height: '75px', objectFit: 'contain',
    filter: 'drop-shadow(0 0 8px rgba(255,255,255,0.5))'
});

const NavLink = ({ to, current, label }) => {
    const isActive = current === to;
    return (
        <Link to={to} style={{
            color: 'white', textDecoration: 'none', fontSize: '1.1rem', fontWeight: isActive ? '700' : '500',
            padding: '10px', position: 'relative', textShadow: isActive ? '0 0 10px #00c6ff' : 'none'
        }}>
            {label}
            {isActive && <div style={{ position: 'absolute', bottom: '0', left: '0', width: '100%', height: '3px', background: '#00c6ff', boxShadow: '0 0 10px #00c6ff' }} />}
        </Link>
    );
};

export default Navbar;