const fs = require('fs');
const file = 'frontend/src/AdminDashboard.jsx';
let content = fs.readFileSync(file, 'utf8');

// The mangled text looks like "dY\"S Overview" or "dY???T,,? Players" etc. due to terminal UTF-8 encoding differences.
// Let's replace the nav button strings with the correct emojis directly.

content = content.replace(/dY"S Overview/g, "📊 Overview");
content = content.replace(/dY\?\?\?T,,\? Players/g, "👥 Players");
content = content.replace(/dY-,\? Game Stages/g, "🗺️ Game Stages");
content = content.replace(/~?\?,\? Light Mode/g, "☀️ Light Mode");
content = content.replace(/dYOT Dark Mode/g, "🌙 Dark Mode");

// Wait, the raw printout shows exact strings like:
// dY"S Overview
// dY???T,,? Players
// dY-,? Game Stages
// ~?,? Light Mode
// dYOT Dark Mode

content = content.replace(/dY"S Overview/g, "📊 Overview");
content = content.replace(/dY\?.*?\? Players/g, "👥 Players");
content = content.replace(/dY-.*?,?\s*Game Stages/g, "🗺️ Game Stages");
content = content.replace(/~?.*?,\?\s*Light Mode/g, "☀️ Light Mode");
content = content.replace(/dYOT Dark Mode/g, "🌙 Dark Mode");

fs.writeFileSync(file, content, 'utf8');
