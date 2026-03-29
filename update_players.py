import os
f = 'frontend/src/AdminDashboard.jsx'
with open(f, 'r', encoding='utf-8') as file:
    t = file.read()

t = t.replace(
    '<th>Status</th>',
    '<th>Status</th>\n                      {activeTab === \'players\' && <th>Actions</th>}'
)

t = t.replace(
    '<td>{p.completed_all ? "Winner" : "Hunting"}</td>',
    '<td>{p.completed_all ? "Winner" : "Hunting"}</td>\n                          {activeTab === \'players\' && (\n                            <td>\n                              <button onClick={() => handleDeletePlayer(p.id)} style={{backgroundColor: \'#e74c3c\', color: \'white\', border: \'none\', padding: \'4px 8px\', borderRadius: \'3px\', cursor: \'pointer\', fontSize: \'11px\'}}>Delete Progress</button>\n                            </td>\n                          )}'
)

t = t.replace(
    'const handleDeleteStage = async (id) => {',
    '''const handleDeletePlayer = async (id) => {
    if (!window.confirm('Are you sure you want to delete this player\\'s progress?')) return;
    try {
      const res = await fetch(`http://localhost:8000/api/game/admin/progress/${id}/`, { method: 'DELETE' });
      if (res.ok) {
        setMessage('Player progress deleted.');
        fetchData();
      } else {
        setMessage('Failed to delete player progress.');
      }
    } catch (err) {
      setMessage('Error deleting player progress.');
    }
  };

  const handleDeleteStage = async (id) => {'''
)

t = t.replace('colSpan="4"', 'colSpan="5"')

with open(f, 'w', encoding='utf-8') as file:
    file.write(t)
