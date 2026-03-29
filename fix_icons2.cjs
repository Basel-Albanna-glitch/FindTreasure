const fs = require('fs');
const file = 'frontend/src/AdminDashboard.jsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(
  "onClick={() => setActiveTab('overview')}>Overview</button>",
  "onClick={() => setActiveTab('overview')}>📊 Overview</button>"
);
content = content.replace(
  "onClick={() => setActiveTab('players')}>Players</button>",
  "onClick={() => setActiveTab('players')}>👥 Players</button>"
);
content = content.replace(
  "onClick={() => setActiveTab('stages')}>Game Stages</button>",
  "onClick={() => setActiveTab('stages')}>🗺️ Game Stages</button>"
);
content = content.replace(
  "{isDarkMode ? 'Light Mode' : 'Dark Mode'}",
  "{isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}"
);
content = content.replace(
  "Log Out\n          </button>",
  "🚪 Log Out\n          </button>"
);

fs.writeFileSync(file, content, 'utf8');
