import React, { useState } from 'react';
import axios from 'axios';
import './LoginPanel.css';

const LoginPanel = () => {
  const [isActive, setIsActive] = useState(false);

  // Login states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // Registration states
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [role, setRole] = useState('customer');
  const [registerError, setRegisterError] = useState('');

  // Panel toggles
  const handleRegisterPanel = () => setIsActive(true);
  const handleLoginPanel = () => setIsActive(false);

  // Login submit
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:8082/api/login', {
        email: loginEmail,
        password: loginPassword
      });

      const { token, role: userRole } = response.data;
      
      // 👇 CRITICAL FIX: Prepend 'Bearer ' before saving the token
      localStorage.setItem('token', `Bearer ${token}`);

      if (userRole === 'admin') {
        window.location.href = '/admin-dashboard';
      } else {
        window.location.href = '/';
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setLoginError(err.response.data.message);
      } else {
        setLoginError('Invalid email or password');
      }
    }
  };

  // Register submit
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post('http://localhost:8082/api/register', {
        name: registerName,
        email: registerEmail,
        password: registerPassword,
        role: role
      });

      const { token, role: userRole } = response.data;
      
      // 👇 CRITICAL FIX: Prepend 'Bearer ' before saving the token
      localStorage.setItem('token', `Bearer ${token}`);

      // Reset form & switch to login panel
      setRegisterName('');
      setRegisterEmail('');
      setRegisterPassword('');
      setRole('customer');
      setRegisterError('');
      setIsActive(false);

      alert('Registered successfully! You can now log in.');
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setRegisterError(err.response.data.message);
      } else {
        setRegisterError('Registration failed');
      }
    }
  };

  return (
    <div className="login-panel-wrapper">
      <div className={`container ${isActive ? 'active' : ''}`}>

        {/* Registration Panel */}
        <div className="form-container sign-up">
          <form onSubmit={handleRegisterSubmit}>
            <div className='logo'><span>e</span>Store</div>
            <h1>Create Account</h1>
            <input
              type="text"
              placeholder="Name"
              value={registerName}
              onChange={(e) => setRegisterName(e.target.value)}
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={registerEmail}
              onChange={(e) => setRegisterEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={registerPassword}
              onChange={(e) => setRegisterPassword(e.target.value)}
              required
            />
            {registerError && <p style={{ color: 'red' }}>{registerError}</p>}
            <button type="submit">Sign Up</button>

            {/* Role toggle */}
            <div className="role-toggle">
              <span className={`role-label ${role === 'customer' ? 'active' : ''}`}>Customer</span>
              <label className="switch">
                <input 
                  type="checkbox"
                  checked={role === 'admin'}
                  onChange={() => setRole(role === 'customer' ? 'admin' : 'customer')}
                />
                <span className="slider"></span>
              </label>
              <span className={`role-label ${role === 'admin' ? 'active' : ''}`}>Admin</span>
            </div>
          </form>
        </div>

        {/* Login Panel */}
        <div className="form-container sign-in">
          <form onSubmit={handleLoginSubmit}>
            <div className='logo'><span>e</span>Store</div>
            <h1>Log In</h1>
            <input
              type="email"
              placeholder="Email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              required
            />
            <a href="#">Forget Your Password?</a>
            {loginError && <p style={{ color: 'red' }}>{loginError}</p>}
            <button type="submit">Log In</button>
          </form>
        </div>

        {/* Toggle Panel */}
        <div className="toggle-container">
          <div className="toggle">
            <div className="toggle-panel toggle-left">
              <h1>Welcome Back!</h1>
              <p>Already have an Account?</p>
              <button className="hidden" onClick={handleLoginPanel}>Log In</button>
            </div>
            <div className="toggle-panel toggle-right">
              <h1>Hello, Welcome!</h1>
              <p>Don't have an Account?</p>
              <button className="hidden" onClick={handleRegisterPanel}>Register</button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPanel;