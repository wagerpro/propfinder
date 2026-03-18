// NBA Betting Helper - Fixed CORS + Error Handling
const BASE_URL = "https://www.balldontlie.io/api/v1";

let currentPlayer = null;
let dvppData = null;

// Helper: Safe fetch with CORS and error handling
async function safeFetch(url, options = {}) {
  try {
    const response = await fetch(url, {
      ...options,
      mode: 'cors', // Explicit CORS mode [web:30]
      headers: { 'Accept': 'application/json' }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    throw new Error(`API failed (CORS? Try GitHub Pages or local server): ${error.message}`);
  }
}

// 1. SEARCH PLAYER BY NAME
async function searchPlayerByName(name) {
  const data = await safeFetch(`${BASE_URL}/players?search=${encodeURIComponent(name)}&per_page=10`);
  return data.data || [];
}

// 2. GET PLAYER GAME STATS
async function getPlayerGameStats(playerId, perPage = 25, page = 1) {
  const url = new URL(`${BASE_URL}/stats`);
  url.searchParams.append("player_ids[]", playerId);
  url.searchParams.append("per_page", perPage);
  url.searchParams.append("page", page);
  const data = await safeFetch(url.toString());
  return data;
}

// [Rest of functions unchanged - loadLast5Games, loadLast5H2H, loadGamesWithoutTeammate, loadDvppData, getDvpp remain the same]

async function loadLast5Games(playerId) {
  try {
    const data = await getPlayerGameStats(playerId, 5, 1);
    const container = document.getElementById("player-last5");
    container.innerHTML = "<h4>Last 5 games:</h4>";
    
    if (!data.data?.length) {
      container.innerHTML += "<p>No recent games found.</p>";
      return;
    }

    data.data.forEach(stat => {
      const game = stat.game;
      const div = document.createElement("div");
      div.innerHTML = `
        <strong>${game.date.slice(0, 10)}</strong> 
        ${game.home_team.abbreviation} vs ${game.visitor_team.abbreviation} | 
        PTS: ${stat.pts || 0} | REB: ${stat.reb || 0} | AST: ${stat.ast || 0}
      `;
      container.appendChild(div);
    });
  } catch (error) {
    document.getElementById("player-last5").innerHTML = `<p>Error: ${error.message}</p>`;
  }
}

// Copy the other functions from previous script.js exactly (loadLast5H2H, loadGamesWithoutTeammate, loadDvppData, getDvpp)

// EVENT LISTENERS with better UX
document.addEventListener("DOMContentLoaded", () => {
  // Add CORS warning
  const warning = document.createElement("div");
  warning.id = "cors-warning";
  warning.style.cssText = "background: #ff4444; color: white; padding: 10px; margin-bottom: 10px; border-radius: 4px;";
  warning.innerHTML = `
    <strong>🚨 CORS Issue?</strong> Use GitHub Pages (https://yourusername.github.io/repo) or run <code>python3 -m http.server 8000</code> then visit localhost:8000
  `;
  document.body.insertBefore(warning, document.body.firstChild);

  document.getElementById("player-search-btn").addEventListener("click", async () => {
    try {
      const name = document.getElementById("player-name-input").value.trim();
      if (!name) return alert("Enter player name");

      const players = await searchPlayerByName(name);
      if (!players.length) {
        document.getElementById("player-info").innerHTML = "<p>No player found. Try 'LeBron James'.</p>";
        return;
      }

      currentPlayer = players[0];
      document.getElementById("player-info").innerHTML = `
        <h3>${currentPlayer.first_name} ${currentPlayer.last_name}</h3>
        <p>Team: ${currentPlayer.team.full_name} | Pos: ${currentPlayer.position}</p>
      `;
      await loadLast5Games(currentPlayer.id);
    } catch (error) {
      alert(error.message);
    }
  });

  // [Add the other event listeners exactly as before - h2h-btn, no-injured-btn, dvpp-btn]
  
  // H2H button
  document.getElementById("h2h-btn").addEventListener("click", async () => {
    if (!currentPlayer) return alert("Search player first");
    const opp = document.getElementById("h2h-opponent-input").value.trim().toUpperCase();
    if (!opp) return alert("Enter opponent e.g. BOS");
    try {
      await loadLast5H2H(currentPlayer.id, opp);
    } catch (error) {
      alert(error.message);
    }
  });

  // Without teammate
  document.getElementById("no-injured-btn").addEventListener("click", async () => {
    if (!currentPlayer) return alert("Search player first");
    const teammateName = document.getElementById("excluded-player-input").value.trim();
    if (!teammateName) return alert("Enter teammate name");
    try {
      await loadGamesWithoutTeammate(currentPlayer.id, teammateName);
    } catch (error) {
      alert(error.message);
    }
  });

  // DvP
  document.getElementById("dvpp-btn").addEventListener("click", async () => {
    const team = document.getElementById("team-abbrev-input").value.trim().toUpperCase();
    const pos = document.getElementById("position-select").value;
    if (!team) return alert("Enter team e.g. BOS");
    try {
      const stats = await getDvpp(team, pos);
      const container = document.getElementById("dvpp-result");
      if (!stats) {
        container.innerHTML = "<p>No data. Add to dvpp.json.</p>";
        return;
      }
      container.innerHTML = `
        <h4>${team} vs ${pos}:</h4>
        PTS: ${stats.pts} | REB: ${stats.reb} | AST: ${stats.ast}
      `;
    } catch (error) {
      document.getElementById("dvpp-result").innerHTML = `<p>Error: ${error.message}</p>`;
    }
  });
});
