const fs = require('fs');
const file = 'frontend/src/AdminDashboard.jsx';
let t = fs.readFileSync(file, 'utf8');

const tableHeader = `                  <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>ID</th>
                      <th>Points</th>
                      <th>Current Stage</th>
                      <th>Status</th>
                      {activeTab === 'players' && <th>Actions</th>}
                    </tr>
                  </thead>`;

const tableBody = `<tr key={idx}>
                        <td><strong>{p.student_name}</strong></td>
                        <td>{p.student_id}</td>
                        <td><strong>{p.points || 0}</strong></td>
                        <td>
                          {p.completed_all ? (
                            <span className="badge badge-success">Finished</span>
                          ) : p.stage_number ? (
                            <span className="badge badge-primary">Stage {p.stage_number}: {p.stage_title}</span>
                          ) : (
                            <span className="badge badge-warning">Not Started</span>
                          )}
                        </td>`;

t = t.replace(/<thead>[\s\S]*?<\/thead>/, tableHeader);
t = t.replace(/<tr key={idx}>[\s\S]*?<span className="badge badge-success">Finished<\/span>/, tableBody);
t = t.replace('colSpan="5"', 'colSpan="6"');

// Sort the progress list by points automatically so it's a true leaderboard
t = t.replace('{progress.length > 0 ? progress.map((p, idx) => (', '{progress.length > 0 ? [...progress].sort((a,b)=>(b.points||0)-(a.points||0)).map((p, idx) => (');

fs.writeFileSync(file, t, 'utf8');
