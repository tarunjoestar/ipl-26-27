import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';         // Import Home
import Auction from './pages/Auction';
import Teams from './pages/Teams';
import Fixtures from './pages/Fixtures';
import Rules from './pages/Rules';
import Matches from './pages/Matches';
import PointsTable from './pages/PointsTable';
import SelectPlayers from './pages/SelectPlayers';
import { AuctionProvider } from './context/AuctionContext';
import { ThemeProvider } from './context/ThemeContext';
import TeamDetail from './pages/TeamDetail';

function App() {
  return (
    <ThemeProvider>
      <AuctionProvider>
        <Router>
          <Navbar />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auction" element={<Auction />} />
            <Route path="/teams" element={<Teams />} />

            {/* Add this new route for dynamic team pages */}
            <Route path="/team/:id" element={<TeamDetail />} />

            <Route path="/fixtures" element={<Fixtures />} />
            <Route path="/matches" element={<Matches />} />
            <Route path="/points-table" element={<PointsTable />} />
            <Route path="/select-players/:teamName" element={<SelectPlayers />} />
            <Route path="/rules" element={<Rules />} />
          </Routes>
        </Router>
      </AuctionProvider>
    </ThemeProvider>
  );
}

export default App;