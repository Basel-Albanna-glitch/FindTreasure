const fs = require('fs');
const file = 'frontend/src/AdminDashboard.jsx';
let content = fs.readFileSync(file, 'utf8');

// The replacement worked, but saving to file changed emojis back into mangled unicode characters
// due to utf-8 encoding/bom issues in the terminal environment/Node.js context.
// Let's use unicode escapes directly to prevent this corruption!

content = content.replace(/dY"S Overview/g, "\\uD83D\\uDCCA Overview");
content = content.replace(/dY` Players/g, "\\uD83D\\uDC65 Players");
content = content.replace(/dY-,\? Game Stages/g, "\\uD83D\\uDDFA\\uFE0F Game Stages");
content = content.replace(/~\?,\? Light Mode/g, "\\u2600\\uFE0F Light Mode");
content = content.replace(/dYOT Dark Mode/g, "\\uD83C\\uDF19 Dark Mode");
content = content.replace(/dYs Log Out/g, "\\uD83D\\uDEAA Log Out");

// Wait, doing this via string literals in JSX requires standard JS string behavior,
// but they are currently inside React node text context.
// Better way: use actual unicode escape sequences in JSX braces.
// e.g., {'\uD83D\uDCCA'} Overview

content = content.replace(/>dY"S Overview/g, ">{'\\uD83D\\uDCCA'} Overview");
content = content.replace(/>dY` Players/g, ">{'\\uD83D\\uDC65'} Players");
content = content.replace(/>dY-,\? Game Stages/g, ">{'\\uD83D\\uDDFA\\uFE0F'} Game Stages");
content = content.replace(/'~\?,\? Light Mode'/g, "`${'\\u2600\\uFE0F'} Light Mode`");
content = content.replace(/'dYOT Dark Mode'/g, "`${'\\uD83C\\uDF19'} Dark Mode`");
content = content.replace(/>dYs Log Out/g, ">{'\\uD83D\\uDEAA'} Log Out");

fs.writeFileSync(file, content);
