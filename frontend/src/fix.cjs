const fs = require('fs');
const f = 'AdminDashboard.jsx';
let t = fs.readFileSync(f, 'utf8');

const regex = /<button className=" btn-logout-sidebar\\ onClick=\{[\s\S]*?<\/aside>/;
const replacement = `<button className="btn-logout-sidebar" onClick={() => { localStorage.removeItem('admin_token'); window.location.href = '/'; }} style={{ marginTop: '10px', padding: '10px', backgroundColor: '#e74c3c', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', width: '100%' }}>
            Log Out
          </button>
        </div>
      </aside>`;

t = t.replace(regex, replacement);
fs.writeFileSync(f, t);
console.log('Fixed');