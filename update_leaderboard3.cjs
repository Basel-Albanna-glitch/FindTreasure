const fs = require('fs');
const file = 'frontend/src/AdminDashboard.jsx';
let t = fs.readFileSync(file, 'utf8');

t = t.replace(/>Live Player Progress</, '>{activeTab === "overview" ? "🏆 Top Hunters (Leaderboard)" : "👥 Live Player Leaderboard"}<');
t = t.replace(/'dY '/g, "'\\uD83E\\uDD47 '");
t = t.replace(/'dY\^ '/g, "'\\uD83E\\uDD48 '");
t = t.replace(/'dY% '/g, "'\\uD83E\\uDD49 '");

// Limit to 5 on overview tab
t = t.replace(
  '{progress.length > 0 ? [...progress].sort((a,b)=>(b.points||0)-(a.points||0)).map((p, idx) => (',
  '{progress.length > 0 ? [...progress].sort((a,b)=>(b.points||0)-(a.points||0)).slice(0, activeTab === "overview" ? 5 : progress.length).map((p, idx) => ('
);

fs.writeFileSync(file, t, 'utf8');
