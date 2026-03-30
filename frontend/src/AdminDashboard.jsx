import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview'); 
  const [stages, setStages] = useState([]);
  const [progress, setProgress] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [message, setMessage] = useState('');
  
  // New state for manual creation and editing
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const initialStageState = {
    stage_number: '',
    title: '',
    information_text: '',
    next_location_clue: '',
    questions: [
      { question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A' }
    ]
  };
  
  const [newStage, setNewStage] = useState(initialStageState);

  useEffect(() => {
    document.body.className = isDarkMode ? 'dark-mode' : 'light-mode';
    fetchData();
  }, [isDarkMode]);

  const fetchData = async () => {
    try {
      const stageRes = await fetch('http://localhost:8000/api/game/admin/stages/');
      const stagesData = await stageRes.json();
      setStages(stagesData);

      const progressRes = await fetch('http://localhost:8000/api/game/admin/progress/');
      const progressData = await progressRes.json();
      setProgress(progressData);
    } catch (error) {
      console.error("Failed to load admin data");
    }
  };

  const handleFileUpload = (e) => {
    setMessage('Bulk upload is temporarily disabled due to schema changes.');
  };

  const handleInputChange = (e) => {
    setNewStage({ ...newStage, [e.target.name]: e.target.value });
  };

  const handleQuestionChange = (index, field, value) => {
    const updatedQs = [...newStage.questions];
    updatedQs[index][field] = value;
    setNewStage({ ...newStage, questions: updatedQs });
  };

  const addQuestion = () => {
    setNewStage({
      ...newStage,
      questions: [
        ...newStage.questions,
        { question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A' }
      ]
    });
  };

  const removeQuestion = (index) => {
    const updatedQs = [...newStage.questions];
    updatedQs.splice(index, 1);
    setNewStage({ ...newStage, questions: updatedQs });
  };

  const handleCreateStage = async (e) => {
    e.preventDefault();
    try {
      const url = isEditing ? `http://localhost:8000/api/game/admin/stages/${editingId}/` : 'http://localhost:8000/api/game/admin/stages/';
      const method = isEditing ? 'PUT' : 'POST';
      
      const res = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStage),
      });

      if (res.ok) {
        setMessage(isEditing ? 'Stage updated successfully!' : 'New Quiz Stage created successfully!');
        setNewStage(initialStageState);
        setShowCreateForm(false);
        setIsEditing(false);
        setEditingId(null);
        fetchData();
      } else {
        const err = await res.json();
        setMessage('Error saving stage: ' + JSON.stringify(err));
      }
    } catch (err) {
      setMessage('Failed to connect to server.');
    }
  };

  const handleEditStage = (stage) => {
    const formattedStage = {
      ...stage,
      questions: stage.questions && stage.questions.length > 0 ? stage.questions.map(q => ({
        question_text: q.question_text || q.text,
        option_a: q.option_a || q.options?.[0]?.val || '',
        option_b: q.option_b || q.options?.[1]?.val || '',
        option_c: q.option_c || q.options?.[2]?.val || '',
        option_d: q.option_d || q.options?.[3]?.val || '',
        correct_option: q.correct_option || 'A'
      })) : [{ question_text: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_option: 'A' }]
    };
    
    setNewStage(formattedStage);
    setIsEditing(true);
    setEditingId(stage.id);
    setShowCreateForm(true);
    window.scrollTo(0, 0);
  };

  const handleDeletePlayer = async (id) => {
    if (!window.confirm('Are you sure you want to delete this player\'s progress?')) return;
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

  const handleDeleteStage = async (id) => {
    if (!window.confirm('Are you sure you want to delete this stage? This cannot be undone.')) return;
    
    try {
      const res = await fetch(`http://localhost:8000/api/game/admin/stages/${id}/`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setMessage('Stage deleted successfully!');
        fetchData();
      } else {
        setMessage('Failed to delete stage.');
      }
    } catch (err) {
      setMessage('Error deleting stage.');
    }
  };

  return (
    <div className="admin-container">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <h2>Hunt Control</h2>
        </div>
        <nav className="sidebar-nav">
          <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>{'\uD83D\uDCCA'} Overview</button>
          <button className={activeTab === 'players' ? 'active' : ''} onClick={() => setActiveTab('players')}>{'\uD83D\uDC65'} Players</button>
          <button className={activeTab === 'stages' ? 'active' : ''} onClick={() => setActiveTab('stages')}>{'\uD83D\uDDFA\uFE0F'} Game Stages</button>
        </nav>
        <div className="sidebar-footer">
          <button className="theme-toggle-btn" onClick={() => setIsDarkMode(!isDarkMode)}>
            {isDarkMode ? '\u2600\uFE0F Light Mode' : '\uD83C\uDF19 Dark Mode'}
          </button>
          <button className="btn-logout-sidebar" onClick={() => { localStorage.removeItem('admin_token'); window.location.href = '/'; }} style={{ marginTop: '12px', padding: '12px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '0.5rem', cursor: 'pointer', width: '100%', fontSize: '1rem', fontWeight: '600', boxShadow: '0 4px 6px rgba(239,68,68,0.2)', transition: 'all 0.2s' }}>
            {'\uD83D\uDEAA'} Log Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="admin-main">
        <header className="main-header">
          <h1>{activeTab === 'overview' ? 'Control Center' : activeTab === 'players' ? 'Player Tracking' : 'Stage Management'}</h1>
        </header>

        {message && <div className="admin-message">{message}</div>}

        <div className="admin-content">
          
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="overview-grid">
              <div className="stat-card">
                <h3>Total Hunters</h3>
                <p className="stat-number">{progress.length}</p>
              </div>
              <div className="stat-card">
                <h3>Total Stages</h3>
                <p className="stat-number">{stages.length}</p>
              </div>
              <div className="stat-card">
                <h3>Winners</h3>
                <p className="stat-number">{progress.filter(p => p.completed_all).length}</p>
              </div>
            </div>
          )}

          {/* PLAYERS TAB */}
          {(activeTab === 'players' || activeTab === 'overview') && (
            <div className="admin-card">
              <h2>{activeTab === "overview" ? "🏆 Top Hunters (Leaderboard)" : "👥 Live Player Leaderboard"}</h2>
              <div className="table-responsive">
                <table>
                                    <thead>
                    <tr>
                      <th>Student Name</th>
                      <th>ID</th>
                      <th>Points</th>
                      <th>Current Stage</th>
                      <th>Status</th>
                      {activeTab === 'players' && <th>Actions</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {progress.length > 0 ? [...progress].sort((a,b)=>(b.points||0)-(a.points||0)).slice(0, activeTab === "overview" ? 5 : progress.length).map((p, idx) => (
                      <tr key={idx}>
                        <td>
                          {idx === 0 ? '\uD83E\uDD47 ' : idx === 1 ? '\uD83E\uDD48 ' : idx === 2 ? '\uD83E\uDD49 ' : ''}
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
                        <td>{p.completed_all ? "Winner" : "Hunting"}</td>
                          {activeTab === 'players' && (
                            <td>
                              <button onClick={() => handleDeletePlayer(p.id)} style={{backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '3px', cursor: 'pointer', fontSize: '11px'}}>Delete Progress</button>
                            </td>
                          )}
                      </tr>
                    )) : <tr><td colSpan="6" className="text-center">No students registered yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* STAGES TAB */}
          {activeTab === 'stages' && (
            <div className="admin-card">
              <div className="stages-header-actions">
                <h2>Game Quizzes & Stages ({stages.length})</h2>
                <div className="actions-right">
                  <button className="btn-secondary" onClick={() => {
                    setShowCreateForm(!showCreateForm);
                    if (!showCreateForm) {
                      setNewStage(initialStageState);
                      setIsEditing(false);
                      setEditingId(null);
                    }
                  }}>
                    {showCreateForm ? 'Cancel' : '+ Create Stage & Quizzes'}
                  </button>
                </div>
              </div>

              {/* MANUAL CREATION / EDIT FORM */}
              {showCreateForm && (
                <form className="create-stage-form" onSubmit={handleCreateStage} style={{backgroundColor: 'var(--content-bg)', padding: '20px', borderRadius: '8px', marginBottom: '20px', border: '1px solid var(--border-color)'}}>
                  <h3>{isEditing ? `Edit Stage ${newStage.stage_number}` : 'Create a New Stage & Quizzes'}</h3>
                  
                  <div className="form-row-admin">
                    <div className="form-group">
                      <label>Stage Number</label>
                      <input type="number" name="stage_number" value={newStage.stage_number} onChange={handleInputChange} required placeholder="e.g. 1" />
                    </div>
                    <div className="form-group">
                      <label>Location / Title</label>
                      <input type="text" name="title" value={newStage.title} onChange={handleInputChange} required placeholder="e.g. The Library" />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Information / Story</label>
                    <textarea name="information_text" value={newStage.information_text} onChange={handleInputChange} required placeholder="The story or clues they read here..." rows="3"></textarea>
                  </div>

                  <div className="form-group">
                    <label>Next Location Clue (Revealed upon completing all quizzes)</label>
                    <textarea name="next_location_clue" value={newStage.next_location_clue || ''} onChange={handleInputChange} required placeholder="Go to the cafeteria and look under the red table..." rows="2"></textarea>
                  </div>

                  <hr style={{margin: '20px 0'}} />
                  <h4>Quizzes for this Stage</h4>

                  {newStage.questions.map((q, index) => (
                    <div key={index} style={{border: '1px solid var(--border-color)', padding: '15px', marginBottom: '15px', borderRadius: '5px', backgroundColor: 'var(--card-bg)'}}>
                      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                        <h5>Question {index + 1}</h5>
                        {newStage.questions.length > 1 && (
                          <button type="button" onClick={() => removeQuestion(index)} style={{backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '3px', cursor: 'pointer'}}>Remove</button>
                        )}
                      </div>
                      <div className="form-group">
                        <label>Question Text</label>
                        <input type="text" value={q.question_text} onChange={(e) => handleQuestionChange(index, 'question_text', e.target.value)} required placeholder="e.g. In what year was it built?" />
                      </div>
                      <div className="form-row-admin">
                        <div className="form-group">
                          <label>Option A</label>
                          <input type="text" value={q.option_a} onChange={(e) => handleQuestionChange(index, 'option_a', e.target.value)} required />
                        </div>
                        <div className="form-group">
                          <label>Option B</label>
                          <input type="text" value={q.option_b} onChange={(e) => handleQuestionChange(index, 'option_b', e.target.value)} required />
                        </div>
                      </div>
                      <div className="form-row-admin">
                        <div className="form-group">
                          <label>Option C</label>
                          <input type="text" value={q.option_c} onChange={(e) => handleQuestionChange(index, 'option_c', e.target.value)} required />
                        </div>
                        <div className="form-group">
                          <label>Option D</label>
                          <input type="text" value={q.option_d} onChange={(e) => handleQuestionChange(index, 'option_d', e.target.value)} required />
                        </div>
                      </div>
                      <div className="form-group">
                        <label>Correct Option</label>
                        <select value={q.correct_option} onChange={(e) => handleQuestionChange(index, 'correct_option', e.target.value)} required style={{width: '100%', padding: '10px', backgroundColor: 'var(--card-bg)', color: 'var(--text-main)', border: '1px solid var(--border-color)'}}>
                          <option value="A">Option A</option>
                          <option value="B">Option B</option>
                          <option value="C">Option C</option>
                          <option value="D">Option D</option>
                        </select>
                      </div>
                    </div>
                  ))}

                  <button type="button" onClick={addQuestion} className="btn-secondary" style={{marginBottom: '20px'}}>+ Add Another Question</button>

                  <br/>
                  <button type="submit" className="btn-primary" style={{width: '100%', padding: '15px', fontSize: '1.1em'}}>
                    {isEditing ? 'Update Stage' : 'Save Stage & Quizzes'}
                  </button>
                </form>
              )}

              <div className="stages-grid">
                {stages.length > 0 ? stages.map((stage) => (
                  <div key={stage.id} className="stage-card" style={{position: 'relative'}}>
                    <div style={{position: 'absolute', top: '15px', right: '15px', display: 'flex', gap: '5px'}}>
                      <button onClick={() => handleEditStage(stage)} style={{backgroundColor: '#3b82f6', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', transition: 'all 0.2s', boxShadow: '0 2px 4px rgba(59,130,246,0.3)'}}>Edit</button>
                      <button onClick={() => handleDeleteStage(stage.id)} style={{backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '600', transition: 'all 0.2s', boxShadow: '0 2px 4px rgba(239,68,68,0.3)'}}>Delete</button>
                    </div>
                    <div className="stage-header" style={{paddingRight: '100px'}}>
                      <h3>Stage {stage.stage_number}</h3>
                      <span className="stage-title">{stage.title}</span>
                    </div>
                    <div className="stage-details">
                      <p><strong>Info:</strong> {stage.information_text}</p>
                      <p className="clue-box"><strong>Next Clue:</strong> {stage.next_location_clue || 'None'}</p>
                      <p><strong>Questions:</strong> {stage.questions ? stage.questions.length : 0}</p>
                    </div>
                  </div>
                )) : <p>No stages yet. Create one manually!</p>}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
