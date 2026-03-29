import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Registration.css'; 

export default function Login() {
  const [formData, setFormData] = useState({
    student_id: '',
    password: '',
  });

  const [message, setMessage] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.body.className = isDarkMode ? 'dark-mode' : 'light-mode';
  }, [isDarkMode]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8000/api/accounts/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const data = await response.json();
        
        // If it's the Game Master (admin), take them to the control center!
        if (data.is_admin) {
          setMessage('Admin access granted! Redirecting to Control Center...');
          setTimeout(() => navigate('/admin-dashboard'), 1000);
        } else {
          localStorage.setItem('student_id', data.student.student_id);
          setMessage('Login successful! Welcome back, Hunter.');
          setTimeout(() => navigate('/dashboard'), 1000);
        }
      } else {
        const data = await response.json();
        setMessage('Error: ' + (data.error || 'Invalid credentials'));
      }
    } catch (error) {
      setMessage('Failed to connect to the server.');
    }
  };

  return (
    <div className="registration-container">
      
      <button 
        className="theme-toggle" 
        onClick={() => setIsDarkMode(!isDarkMode)}
        aria-label="Toggle Dark Mode"
      >
        {isDarkMode ? '☀️ Light' : '🌙 Dark'}
      </button>

      <div className="registration-card">
        <div className="brand-header">
          <h1>FindTreasure</h1>
          <p className="subtitle">Welcome Back, Hunter</p>
        </div>
        
        {message && <div className={`message ${message.includes('Error') || message.includes('Failed') ? 'error' : 'success'}`}>{message}</div>}
        
        <form onSubmit={handleSubmit} className="registration-form">
          <div className="form-group">
            <label>Student ID (or Admin Username)</label>
            <input type="text" name="student_id" placeholder="e.g. 202310500" value={formData.student_id} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required />
          </div>

          <button type="submit" className="submit-btn">Log In</button>
        </form>

        <div className="footer-text">
          <p>Don't have an account? <a href="/">Register here</a></p>
        </div>
      </div>
    </div>
  );
}
