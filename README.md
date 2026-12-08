# Project Architecture & Authentication Guide

## 1. Backend & Static Database Data

The application relies on a combination of JSON files, a raw CSV source, and browser `localStorage` to manage auction state, team rosters, and match fixtures across both local Express setups and static GitHub Pages deployments.

| File / Storage | Location / Key | Description |
| :--- | :--- | :--- |
| **Express Backend Database** | `backend/database/data.json` | Primary JSON store holding `adminPass` (`"admin123"`), `teams` (10 franchises with a `6000` budget each), and `players` (168 players). |
| **Static Database File** | `frontend/frontend/public/database/data.json` | Static copy of the backend database served at `/ipl-26-27/database/data.json` on GitHub Pages. Loaded asynchronously by `AuctionContext.jsx` and `api.js`. |
| **Frontend Fallback Teams** | `frontend/frontend/src/data/data.json` | Initial `teams` array used as a fallback before async fetching completes or if the network request fails. |
| **Raw Player Stats CSV** | `frontend/frontend/public/Stats.csv` | Source CSV file parsed by `parseCSV()` in `server.js` whenever `POST /api/reset` is triggered. |
| **Browser Persistence** | `localStorage` | Persists live auction and match states locally across sessions (see `Home.jsx`). |

### `localStorage` Keys
* `ipl_auction_data`
* `ipl_match_players`
* `ipl_fixture_matches`
* `ipl_match_results`
* `ipl_top_teams`
* `ipl_fixtures_locked`

---

## 2. Login & Reset Credentials

### Default Credentials
* **Admin Username:** `admin`
* **Admin Password / Reset Password:** `admin123`

### Authentication Flow
* **Frontend Login:** Handled locally by `loginUser()` in `api.js`, which validates the hardcoded `admin` / `admin123` credentials and sets `localStorage.setItem('isLoggedIn', 'true')`.
* **Reset Authorization:** The reset password (`admin123`) is hardcoded directly within `Home.jsx` and `Auction.jsx` to guard destructive state resets.
* **Backend Validation (`POST /api/login`):** `server.js` verifies admin credentials against `db.adminPass` (`"admin123"` in `backend/database/data.json`). It also supports team-level authentication (`username === team.id` and `password === username`), though the frontend currently bypasses this endpoint in favor of local validation via `api.js`.
