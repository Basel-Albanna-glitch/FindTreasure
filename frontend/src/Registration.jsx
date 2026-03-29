import { useState, useEffect } from 'react';
import './Registration.css';

export default function Registration() {
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    student_id: '',
    email: '',
    password: '',
  });

  const [message, setMessage] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Toggle theme
  useEffect(() => {
    document.body.className = isDarkMode ? 'dark-mode' : 'light-mode';
  }, [isDarkMode]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:8000/api/accounts/register/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setMessage('Registration successful! Prepare for the hunt.');
        setFormData({ first_name: '', last_name: '', student_id: '', email: '', password: '' });
      } else {
        const data = await response.json();
        setMessage('Error: ' + JSON.stringify(data));
      }
    } catch (error) {
      setMessage('Failed to connect to the server.');
    }
  };

  return (
    <div className="registration-container">
      
      {/* Theme Toggle Button */}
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
          <p className="subtitle">University Scavenger Hunt</p>
        </div>
        
        {message && <div className={`message ${message.includes('Error') || message.includes('Failed') ? 'error' : 'success'}`}>{message}</div>}
        
        <form onSubmit={handleSubmit} className="registration-form">
          <div className="form-row">
            <div className="form-group">
              <label>First Name</label>
              <input type="text" name="first_name" placeholder="John" value={formData.first_name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input type="text" name="last_name" placeholder="Doe" value={formData.last_name} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label>Student ID</label>
            <input type="text" name="student_id" placeholder="e.g. 202310500" value={formData.student_id} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>University Email</label>
            <input type="email" name="email" placeholder="student@university.edu" value={formData.email} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input type="password" name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required />
          </div>

          <button type="submit" className="submit-btn">Join the Game</button>
        </form>

        <div className="footer-text">
          <p>Already registered? <a href="/login">Log in here</a></p>
        </div>
      </div>
    </div>
  );
}
