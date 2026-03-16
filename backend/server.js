const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware (Allows Frontend to talk to Backend)
app.use(cors());
app.use(bodyParser.json());

// Helper Function: Read & Write Database
const DB_FILE = path.join(__dirname, 'database', 'data.json');

const getDB = () => {
    // Read the file and convert JSON text to JavaScript Object
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
};

const saveDB = (data) => {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// --- CSV PARSING LOGIC (Mirroring Frontend) ---
const CSV_FILE = path.join(__dirname, '..', 'frontend', 'frontend', 'public', 'Stats.csv');

const parseCSV = () => {
    try {
        if (!fs.existsSync(CSV_FILE)) return [];
        const text = fs.readFileSync(CSV_FILE, 'utf-8');
        const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        
        let players = [];
        let currentRole = '';
        let headers = [];

        lines.forEach((line) => {
            const cells = line.split(',').map(c => c.trim());
            if (cells.length === 0) return;

            const firstCell = cells[0].toLowerCase();
            if (firstCell === 'batters') { currentRole = 'Batter'; return; }
            if (firstCell === 'wk-batters') { currentRole = 'WK-Batter'; return; }
            if (firstCell === 'bowlers') { currentRole = 'Bowler'; return; }
            if (firstCell === 'all-rounders') { currentRole = 'All-Rounder'; return; }

            if (cells.includes('Name')) { headers = cells; return; }

            if (currentRole && !isNaN(parseInt(cells[0]))) {
                const p = { 
                    id: `p${players.length + 1}`, 
                    name: '', nationality: '', flag: '', 
                    role: currentRole, basePrice: 0, stats: '',
                    sold: false
                };
                let statParts = [];

                headers.forEach((h, i) => {
                    const val = cells[i];
                    if (!val || val === '-') return;
                    const header = h.trim();
                    const hLower = header.toLowerCase();

                    if (header === 'Name') p.name = val.trim().replace(/[\s\u00A0]+$/, '');
                    else if (header === 'Nationality') {
                        p.nationality = val;
                        const nat = val.toLowerCase();
                        if (nat === 'india' || nat === 'indian') p.flag = '/Flags/india.png';
                        else if (nat.includes('west indies') || nat.includes('west indian')) p.flag = '/Flags/west indies.png';
                        else if (nat.includes('south africa') || nat.includes('south african')) p.flag = '/Flags/south africa.png';
                        else if (nat.includes('england') || nat.includes('english')) p.flag = '/Flags/england.png';
                        else if (nat.includes('australia') || nat.includes('australian')) p.flag = '/Flags/austarlia.png';
                        else if (nat.includes('afghan')) p.flag = '/Flags/afghanistan.png';
                        else if (nat.includes('sri lanka') || nat.includes('srilankan')) p.flag = '/Flags/srilanka.png';
                        else if (nat.includes('new zealand') || nat.includes('new zealander')) p.flag = '/Flags/new zealand.png';
                    }
                    else if (header === 'Base Price') p.basePrice = parseInt(val.toString().replace(/[^0-9]/g, '')) || 0;
                    else if (hLower === 'runs') statParts.push(`RUNS: ${val}`);
                    else if (hLower.includes('bat') && hLower.includes('avg')) statParts.push(`AVG: ${val}`);
                    else if (hLower.includes('bat') && hLower.includes('sr')) statParts.push(`SR: ${val}`);
                    else if (hLower === 'overs') statParts.push(`OVERS: ${val}`);
                    else if (hLower === 'wickets') statParts.push(`WKTS: ${val}`);
                    else if (hLower === 'economy') statParts.push(`ECO: ${val}`);
                    else if (hLower.includes('bowl') && hLower.includes('avg')) statParts.push(`BOWL_AVG: ${val}`);
                    else if (hLower.includes('bowl') && hLower.includes('sr')) statParts.push(`BOWL_SR: ${val}`);
                });

                p.stats = statParts.join(', ');
                const folderMap = { 'Batter': 'Batters', 'WK-Batter': 'WK-Batters', 'Bowler': 'Bowlers', 'All-Rounder': 'All-Rounders' };
                const folder = folderMap[currentRole] || 'Batters';
                p.photo = `/Players/${folder}/${p.name}.png`;

                if (p.name) players.push(p);
            }
        });
        return players;
    } catch (e) {
        console.error("Backend CSV Parse Error:", e);
        return [];
    }
};

// --- API ROUTES ---

// 1. Get All Teams
app.get('/api/teams', (req, res) => {
    const db = getDB();
    res.json(db.teams);
});

// 2. Get All Players
app.get('/api/players', (req, res) => {
    const db = getDB();
    // If DB has players, return them. Otherwise parse CSV.
    if (db.players && db.players.length > 0) {
        return res.json(db.players);
    }
    const players = parseCSV();
    res.json(players);
});

// 3. Sell Player Logic
app.post('/api/sell', (req, res) => {
    const { playerId, teamId, amount } = req.body;
    const db = getDB();

    // Find the Team and Player in the database
    const teamIndex = db.teams.findIndex(t => t.id === teamId);
    const playerIndex = db.players.findIndex(p => p.id === playerId);

    if (teamIndex === -1 || playerIndex === -1) {
        return res.status(404).json({ success: false, message: "Team or Player not found" });
    }

    const team = db.teams[teamIndex];
    const player = db.players[playerIndex];

    // Check Rules
    if (player.sold) {
        return res.status(400).json({ success: false, message: "Player already sold!" });
    }
    if (team.budget < amount) {
        return res.status(400).json({ success: false, message: "Not enough budget!" });
    }

    // --- EXECUTE SALE ---
    // 1. Deduct Money
    team.budget -= amount;
    
    // 2. Update Player Status
    player.sold = true;
    player.soldPrice = amount;
    player.soldTo = teamId;

    // 3. Add Player to Team's Squad list
    team.players.push(player);

    // 4. Update Stats (Batsman/Bowler counts)
    const role = player.role.toLowerCase();
    if (role.includes('bat')) team.stats.bat++;
    if (role.includes('bowl')) team.stats.bowl++;
    if (role.includes('all')) team.stats.all++;
    if (role.includes('keeper')) team.stats.wk++;

    // 5. Save Changes to File
    saveDB(db);

    console.log(`SOLD: ${player.name} to ${team.name} for ${amount}L`);
    res.json({ success: true, team: team, player: player });
});

// 4. Login (Admin/Team)
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const db = getDB();

    // Admin Check
    if (username === 'admin' && password === db.adminPass) {
        return res.json({ success: true, role: 'admin' });
    }

    // Team Check (e.g., username: "csk", password: "csk")
    const team = db.teams.find(t => t.id === username);
    if (team && password === username) {
        return res.json({ success: true, role: 'team', teamId: team.id });
    }

    res.json({ success: false, message: "Invalid Credentials" });
});
// ... existing code ...

// --- DEFINING THE ORIGINAL DATA ---
const INITIAL_DATA = {
  "adminPass": "admin123",
  "teams": [
    { "id": "csk", "name": "Chennai Super Kings", "budget": 6000, "players": [], "stats": { "bat": 0, "bowl": 0, "all": 0, "wk": 0 }, "logo": "/teams/csk.png", "color": "linear-gradient(135deg, #F9CD05 0%, #F49E1E 100%)" },
    { "id": "dc", "name": "Delhi Capitals", "budget": 6000, "players": [], "stats": { "bat": 0, "bowl": 0, "all": 0, "wk": 0 }, "logo": "/teams/dc.png", "color": "linear-gradient(135deg, #00008B 0%, #B9253C 100%)" },
    { "id": "gt", "name": "Gujarat Titans", "budget": 6000, "players": [], "stats": { "bat": 0, "bowl": 0, "all": 0, "wk": 0 }, "logo": "/teams/gt.png", "color": "linear-gradient(135deg, #1B2133 0%, #BFA267 100%)" },
    { "id": "kkr", "name": "Kolkata Knight Riders", "budget": 6000, "players": [], "stats": { "bat": 0, "bowl": 0, "all": 0, "wk": 0 }, "logo": "/teams/kkr.png", "color": "linear-gradient(135deg, #3A225D 0%, #B3A123 100%)" },
    { "id": "lsg", "name": "Lucknow Super Giants", "budget": 6000, "players": [], "stats": { "bat": 0, "bowl": 0, "all": 0, "wk": 0 }, "logo": "/teams/LSG.png", "color": "linear-gradient(135deg, #A0CEF7 0%, #0081E9 100%)" },
    { "id": "mi", "name": "Mumbai Indians", "budget": 6000, "players": [], "stats": { "bat": 0, "bowl": 0, "all": 0, "wk": 0 }, "logo": "/teams/mi.png", "color": "linear-gradient(135deg, #004BA0 0%, #002D63 100%)" },
    { "id": "pbks", "name": "Punjab Kings", "budget": 6000, "players": [], "stats": { "bat": 0, "bowl": 0, "all": 0, "wk": 0 }, "logo": "/teams/pbks.png", "color": "linear-gradient(135deg, #DD1F2D 0%, #A81C28 100%)" },
    { "id": "rr", "name": "Rajasthan Royals", "budget": 6000, "players": [], "stats": { "bat": 0, "bowl": 0, "all": 0, "wk": 0 }, "logo": "/teams/rr.png", "color": "linear-gradient(135deg, #EB83B5 0%, #1D418D 100%)" },
    { "id": "rcb", "name": "Royal Challengers Bangalore", "budget": 6000, "players": [], "stats": { "bat": 0, "bowl": 0, "all": 0, "wk": 0 }, "logo": "/teams/rcb.png", "color": "linear-gradient(135deg, #EC1C24 0%, #2B2A29 100%)" },
    { "id": "srh", "name": "Sunrisers Hyderabad", "budget": 6000, "players": [], "stats": { "bat": 0, "bowl": 0, "all": 0, "wk": 0 }, "logo": "/teams/srh.png", "color": "linear-gradient(135deg, #F7A721 0%, #E85D1E 100%)" }
  ],
  "players": [
    { "id": 1, "name": "Virat Kohli", "role": "Batter", "stats": "Runs: 7000+", "basePrice": 200, "sold": false, "photo": "/Players/Batters/Virat Kohli.png", "flag": "/Flags/india.png" },
    { "id": 2, "name": "Jasprit Bumrah", "role": "Bowler", "stats": "Wickets: 150+", "basePrice": 200, "sold": false, "photo": "/Players/Bowlers/Jasprit Bumrah.png", "flag": "/Flags/india.png" },
    { "id": 3, "name": "Ben Stokes", "role": "All-Rounder", "stats": "Runs: 3000 / Wkts: 80", "basePrice": 150, "sold": false, "photo": "/Players/All-Rounders/Ben Stokes.png", "flag": "/Flags/england.png" },
    { "id": 4, "name": "Rohit Sharma", "role": "Batter", "stats": "Runs: 6000+", "basePrice": 200, "sold": false, "photo": "/Players/Batters/Rohit Sharma.png", "flag": "/Flags/india.png" },
    { "id": 5, "name": "Rashid Khan", "role": "Bowler", "stats": "Wickets: 130+", "basePrice": 150, "sold": false, "photo": "/Players/Bowlers/Rashid Khan.png", "flag": "/Flags/afghanistan.png" },
    { "id": 6, "name": "Surya Kumar Yadav", "role": "Batter", "stats": "SR: 180+", "basePrice": 180, "sold": false, "photo": "/Players/Batters/Surya Kumar Yadav.png", "flag": "/Flags/india.png" },
    { "id": 7, "name": "Hardik Pandya", "role": "All-Rounder", "stats": "Runs: 2000 / Wkts: 50", "basePrice": 150, "sold": false, "photo": "/Players/All-Rounders/Hardik Pandya.png", "flag": "/Flags/india.png" },
    { "id": 8, "name": "MS Dhoni", "role": "WK-Batter", "stats": "Stumpings: 150+", "basePrice": 100, "sold": false, "photo": "/Players/WK-Batters/MS Dhoni.png", "flag": "/Flags/india.png" },
    { "id": 9, "name": "Ravindra Jadeja", "role": "All-Rounder", "stats": "Runs: 2500 / Wkts: 100", "basePrice": 100, "sold": false, "photo": "/Players/All-Rounders/Ravindra Jadeja.png", "flag": "/Flags/india.png" },
    { "id": 10, "name": "Jos Buttler", "role": "WK-Batter", "stats": "Runs: 3200 / SR: 145", "basePrice": 200, "sold": false, "photo": "/Players/WK-Batters/Jos Buttler.png", "flag": "/Flags/england.png" }
  ]
};

// 5. RESET ROUTE
app.post('/api/reset', (req, res) => {
    // Overwrite the file with the original data but PRESERVE players from CSV
    const resetData = { ...INITIAL_DATA };
    resetData.players = parseCSV();
    saveDB(resetData); 
    console.log("DATABASE RESET TO INITIAL STATE (CSV Players Loaded)");
    res.json({ success: true, message: "Database Reset" });
});

// Start the Server...
// Start the Server
app.listen(PORT, () => {
    console.log(`Backend Server is running on http://localhost:${PORT}`);
});