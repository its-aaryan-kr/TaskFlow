import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Sun, Moon, LogOut, CheckSquare } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogoClick = () => {
    navigate('/');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  return (
    <nav className="navbar glass-panel">
      <div className="nav-brand" onClick={handleLogoClick}>
        <CheckSquare size={24} color="var(--accent-primary)" />
        <span>TaskFlow</span>
      </div>

      <div className="nav-actions">
        {/* Theme Toggle Button */}
        <button 
          className="btn-icon" 
          onClick={toggleTheme} 
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
        >
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* User Info & Logout */}
        {user && (
          <>
            <div className="nav-user">
              <div className="user-avatar" title={user.name}>
                {getInitials(user.name)}
              </div>
              <span style={{ fontWeight: 500 }}>{user.name}</span>
            </div>
            
            <button 
              className="btn btn-secondary" 
              onClick={handleLogout}
              style={{ padding: '0.5rem 0.875rem', gap: '0.25rem' }}
              title="Log Out"
            >
              <LogOut size={16} />
              <span style={{ fontSize: '0.85rem' }}>Logout</span>
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
