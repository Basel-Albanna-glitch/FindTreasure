import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrowserMultiFormatReader } from '@zxing/library';
import './StudentDashboard.css';

export default function StudentDashboard() {
  const [stageData, setStageData] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [answers, setAnswers] = useState({});
  const [message, setMessage] = useState('');
  const [clueMode, setClueMode] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  
  // QR Scanner States
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const videoRef = useRef(null);
  const codeReader = useRef(new BrowserMultiFormatReader());

  const navigate = useNavigate();

  useEffect(() => {
    document.body.className = isDarkMode ? 'dark-mode' : 'light-mode';
    fetchStage();
    fetchLeaderboard();
  }, [isDarkMode]);

  const fetchLeaderboard = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/game/leaderboard/');
      const data = await res.json();
      setLeaderboard(data);
    } catch (err) {
      console.error('Failed to load leaderboard');
    }
  };

  const fetchStage = async () => {
    const studentId = localStorage.getItem('student_id');
    if (!studentId) {
      navigate('/login');
      return;
    }

    try {
      const res = await fetch(`http://localhost:8000/api/game/play/${studentId}/`);
      const data = await res.json();
      
      setStageData(data);
      if (data.status === 'playing') {
        setAnswers({});
        setMessage('');
        setIsUnlocked(true); // Automatically unlocked now
      } else if (data.status === 'error') {
        setMessage('No stages available. Ask the Game Master to add some!');
      }
    } catch (err) {
      setMessage('Failed to load stage.');
    }
  };

  // Start QR Camera
  const startScanner = async () => {
    setIsScanning(true);
    try {
      const videoInputDevices = await codeReader.current.listVideoInputDevices();
      const selectedDeviceId = videoInputDevices[0]?.deviceId;
      
      if (!selectedDeviceId) {
        setMessage('No camera found!');
        setIsScanning(false);
        return;
      }

      codeReader.current.decodeFromVideoDevice(selectedDeviceId, videoRef.current, (result, err) => {
        if (result) {
          const scannedText = result.getText();
          if (scannedText === stageData.qr_secret) {
            // Unlocked!
            stopScanner();
            setIsUnlocked(true);
            setMessage('');
          } else {
            setMessage('❌ Invalid QR Code for this stage!');
          }
        }
      });
    } catch (err) {
      setMessage('Failed to start camera.');
      setIsScanning(false);
    }
  };

  const stopScanner = () => {
    codeReader.current.reset();
    setIsScanning(false);
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    const studentId = localStorage.getItem('student_id');

    try {
      const res = await fetch(`http://localhost:8000/api/game/play/${studentId}/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();

      if (data.correct) {
        setClueMode({
          message: data.message,
          clue: data.clue,
          pointsAwarded: data.points_awarded
        });
        setStageData(prev => ({...prev, points: data.total_points}));
        fetchLeaderboard();
      } else {
        setMessage('❌ ' + data.message);
      }
    } catch (err) {
      setMessage('Failed to submit answer.');
    }
  };

  const nextStageBtn = () => {
    setClueMode(null);
    fetchStage();
  };

  const handleLogout = () => {
    localStorage.removeItem('student_id');
    navigate('/login');
  };

  if (!stageData) {
    return <div className="loading-screen">Loading your hunt...</div>;
  }

  const currentStageNumber = stageData.status === 'won' ? 999 : stageData.stage_number || 0;

  return (
    <div className="student-layout">
      
      {/* SIDEBAR */}
      <aside className="student-sidebar">
        
        {/* Profile Card */}
        <div className="profile-card">
          <div className="profile-icon">👤</div>
          <h3>{stageData.student_name}</h3>
          <p className="student-id">ID: {stageData.student_id}</p>
          <div className="points-badge">
            ⭐ {stageData.points} Points
          </div>
        </div>

        {/* Stages Map */}
        <div className="sidebar-section">
          <h4>🗺️ Your Game Map</h4>
          <ul className="stages-list">
            {stageData.all_stages?.map(s => {
              const isPassed = s.number < currentStageNumber;
              const isCurrent = s.number === currentStageNumber;
              const isLocked = s.number > currentStageNumber;

              return (
                <li key={s.number} className={`stage-item ${isPassed ? 'passed' : isCurrent ? 'current' : 'locked'}`}>
                  <span className="stage-icon">
                    {isPassed ? '✅' : isCurrent ? '📍' : '🔒'}
                  </span>
                  <div className="stage-info">
                    <span className="s-number">Stage {s.number}</span>
                    <span className="s-title">{isLocked ? '???' : s.title}</span> 
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Leaderboard */}
        <div className="sidebar-section">
          <h4>🏆 Leaderboard</h4>
          <ul className="leaderboard-list">
            {leaderboard.map((player, idx) => (
              <li key={idx} className={player.student_name === stageData.student_name ? 'highlight-me' : ''}>
                <span className="rank">#{idx + 1}</span>
                <span className="name">{player.student_name}</span>
                <span className="score">{player.points} pts</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Sidebar Footer */}
        <div className="sidebar-footer">
          <button className="theme-toggle-sidebar" onClick={() => setIsDarkMode(!isDarkMode)}>
            {isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
          </button>
          <button className="btn-logout-sidebar" onClick={handleLogout}>
            🚪 Log Out
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="student-main">
        <div className="student-header-bar">
          <h2>FindTreasure</h2>
        </div>

        <div className="play-area">
          {stageData.status === 'won' && !clueMode ? (
            <div className="win-screen">
              <div className="win-card">
                <h1>🏆 YOU WON! 🏆</h1>
                <p>Congratulations, Hunter! You have successfully solved every riddle and found the final treasure.</p>
                <h2>Total Score: {stageData.points} ⭐</h2>
              </div>
            </div>
          ) : !clueMode ? (
            <div className="stage-play-card">
              <div className="stage-banner">
                <span className="stage-badge">STAGE {stageData.stage_number}</span>
                <h1>{stageData.title}</h1>
              </div>

              {/* QR SCAN BLOCKER */}
              {!isUnlocked ? (
                <div className="qr-lock-screen">
                  <h3>🔒 Stage Locked</h3>
                  <p>You must find the physical location of Stage {stageData.stage_number} and scan its QR code to reveal the story and quiz.</p>
                  
                  {isScanning ? (
                    <div className="scanner-container">
                      <video ref={videoRef} className="qr-video"></video>
                      <button className="btn-secondary" onClick={stopScanner}>Cancel Scan</button>
                    </div>
                  ) : (
                    <button className="btn-primary" onClick={startScanner}>📷 Scan Location QR Code</button>
                  )}
                  {message && <div className="error-message">{message}</div>}
                </div>
              ) : (
                <>
                  <div className="info-box">
                    <h3>📖 The Lore</h3>
                    <p>{stageData.information_text}</p>
                  </div>

                  <div className="quiz-box">
                  <h3>The Challenge</h3>
                  <form onSubmit={handleSubmitAnswer} className="answer-form">
                    {stageData.questions && stageData.questions.map((q, i) => (
                      <div key={q.id} className="question-block" style={{marginBottom: '20px', textAlign: 'left'}}>
                        <p className="question-text"><strong>Q{i+1}:</strong> {q.text}</p>
                        <div className="options-list" style={{display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px'}}>
                          {q.options.map(opt => (
                            <label key={opt.key} style={{cursor: 'pointer', padding: '8px', backgroundColor: 'var(--bg-card)', borderRadius: '5px', border: '1px solid var(--border-color)'}}>
                              <input
                                type="radio"
                                name={`q_${q.id}`}
                                value={opt.key}
                                checked={answers[q.id] === opt.key}
                                onChange={(e) => setAnswers({...answers, [q.id]: e.target.value})}
                                required
                                style={{marginRight: '10px'}}
                              />
                              <strong>{opt.key}:</strong> {opt.val}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                    <button type="submit" className="submit-answer-btn">Unlock Clue</button>
                  </form>
                  {message && <div className="error-message">{message}</div>}
                </div>
              </>
              )}
            </div>
          ) : (
            <div className="clue-reveal-card">
              <h1>🔓 Clue Unlocked!</h1>
              <p className="success-text">{clueMode.message}</p>
              
              <div className="secret-scroll">
                <p><strong>Your Next Destination:</strong></p>
                <h3>{clueMode.clue}</h3>
              </div>

              <button className="next-stage-btn" onClick={nextStageBtn}>
                I have arrived at the next location 🏃‍♂️
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}


