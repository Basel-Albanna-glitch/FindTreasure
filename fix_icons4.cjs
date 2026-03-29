const fs = require('fs');
const file = 'frontend/src/AdminDashboard.jsx';
let content = fs.readFileSync(file, 'utf8');

// The mangled text keeps changing or is hard to match exactly due to character encoding drift.
// Let's replace the whole nav block and sidebar footer block with correct unicode literals!

const navRegex = /<nav className="sidebar-nav">[\s\S]*?<\/nav>/;
const newNav = `<nav className="sidebar-nav">
          <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>{'\\uD83D\\uDCCA'} Overview</button>
          <button className={activeTab === 'players' ? 'active' : ''} onClick={() => setActiveTab('players')}>{'\\uD83D\\uDC65'} Players</button>
          <button className={activeTab === 'stages' ? 'active' : ''} onClick={() => setActiveTab('stages')}>{'\\uD83D\\uDDFA\\uFE0F'} Game Stages</button>
        </nav>`;

content = content.replace(navRegex, newNav);

const footerRegex = /<div className="sidebar-footer">[\s\S]*?<\/aside>/;
const newFooter = `<div className="sidebar-footer">
          <button className="theme-toggle-btn" onClick={() => setIsDarkMode(!isDarkMode)}>
            {isDarkMode ? '\\u2600\\uFE0F Light Mode' : '\\uD83C\\uDF19 Dark Mode'}
          </button>
          <button className="btn-logout-sidebar" onClick={() => { localStorage.removeItem('admin_token'); window.location.href = '/'; }} style={{ marginTop: '10px', padding: '10px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', width: '100%' }}>
            {'\\uD83D\\uDEAA'} Log Out
          </button>
        </div>
      </aside>`;

content = content.replace(footerRegex, newFooter);

fs.writeFileSync(file, content);
console.log('Done!');
