const fs = require('fs');
const file = 'frontend/src/AdminDashboard.jsx';
let t = fs.readFileSync(file, 'utf8');

// Fix Unicode escapes
t = t.replace(/>dY\?\+ Top Hunters \(Leaderboard\)/g, ">{'\\uD83C\\uDFC6'} Top Hunters (Leaderboard)");
t = t.replace(/>dY` Live Player Leaderboard</g, ">{'\\uD83D\\uDC65'} Live Player Leaderboard<");
t = t.replace(/'dY\?\? '/g, "'\\uD83E\\uDD47 '");
t = t.replace(/'dY\?\^ '/g, "'\\uD83E\\uDD48 '");
t = t.replace(/'dY\?% '/g, "'\\uD83E\\uDD49 '");

// Just in case exact unicode didn't match:
t = t.replace(/idx === 0 \? '.*?' : idx === 1 \? '.*?' : idx === 2 \? '.*?' : ''/g, "idx === 0 ? '\\uD83E\\uDD47 ' : idx === 1 ? '\\uD83E\\uDD48 ' : idx === 2 ? '\\uD83E\\uDD49 ' : ''");

fs.writeFileSync(file, t, 'utf8');
