const fs = require('fs');
const file = 'frontend/src/AdminDashboard.jsx';
let t = fs.readFileSync(file, 'utf8');

const regex = /<tr key=\{idx\}>[\s\S]*?<td>\{p\.completed_all \? "Winner" : "Hunting"\}<\/td>/;
const repl = `<tr key={idx}>
                        <td>
                          {idx === 0 ? '🥇 ' : idx === 1 ? '🥈 ' : idx === 2 ? '🥉 ' : ''}
                          <strong>{p.student_name}</strong>
                        </td>
                        <td>{p.student_id}</td>
                        <td style={{color: 'var(--primary-color)', fontWeight: 'bold'}}>{p.points || 0}</td>
                        <td>
                          {p.completed_all ? (
                            <span className="badge badge-success">Finished</span>
                          ) : p.stage_number ? (
                            <span className="badge badge-primary">Stage {p.stage_number}: {p.stage_title}</span>
                          ) : (
                            <span className="badge badge-warning">Not Started</span>
                          )}
                        </td>
                        <td>{p.completed_all ? "Winner" : "Hunting"}</td>`;

t = t.replace(regex, repl);
fs.writeFileSync(file, t, 'utf8');
