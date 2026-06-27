import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Plus, LayoutGrid, Folder, Calendar, CheckCircle, AlertCircle, X, ChevronRight } from 'lucide-react';

const Dashboard = () => {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const navigate = useNavigate();

  const fetchBoards = async () => {
    try {
      const response = await api.get('/boards');
      setBoards(response.data);
      setError('');
    } catch (err) {
      console.error('Failed to fetch boards:', err);
      setError('Could not retrieve boards. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoards();
  }, []);

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setCreating(true);
    try {
      const response = await api.post('/boards', {
        title: newTitle.trim(),
        description: newDescription.trim(),
      });
      setBoards([response.data, ...boards]);
      setShowModal(false);
      setNewTitle('');
      setNewDescription('');
      
      // Navigate to the newly created board directly!
      navigate(`/board/${response.data.id}`);
    } catch (err) {
      console.error('Failed to create board:', err);
      alert(err.response?.data?.error || 'Failed to create board.');
    } finally {
      setCreating(false);
    }
  };

  // Statistics calculation
  const totalBoards = boards.length;
  const totalTasks = boards.reduce((sum, b) => sum + (b._count?.tasks || 0), 0);

  if (loading) {
    return (
      <div style={{ padding: '2rem 0' }}>
        <div className="dashboard-header">
          <div className="skeleton" style={{ width: '250px', height: '40px', marginBottom: '1rem' }}></div>
          <div className="skeleton" style={{ width: '150px', height: '40px' }}></div>
        </div>
        <div className="stats-grid">
          <div className="skeleton glass-panel" style={{ height: '100px' }}></div>
          <div className="skeleton glass-panel" style={{ height: '100px' }}></div>
        </div>
        <div className="skeleton" style={{ width: '180px', height: '30px', margin: '2rem 0 1rem' }}></div>
        <div className="boards-grid">
          <div className="skeleton glass-panel" style={{ height: '180px' }}></div>
          <div className="skeleton glass-panel" style={{ height: '180px' }}></div>
          <div className="skeleton glass-panel" style={{ height: '180px' }}></div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
      {/* Header */}
      <div className="dashboard-header">
        <div>
          <h1 style={{ marginBottom: '0.25rem' }}>Your Workspace</h1>
          <p>Organize, plan, and estimate tasks efficiently</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={18} />
          <span>New Board</span>
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card glass-panel">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--accent-primary)' }}>
            <LayoutGrid size={24} />
          </div>
          <div>
            <div className="stat-val">{totalBoards}</div>
            <div className="stat-label">Active Boards</div>
          </div>
        </div>

        <div className="stat-card glass-panel">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(139, 92, 246, 0.1)', color: 'var(--accent-secondary)' }}>
            <Folder size={24} />
          </div>
          <div>
            <div className="stat-val">{totalTasks}</div>
            <div className="stat-label">Total Tasks</div>
          </div>
        </div>
      </div>

      {/* Boards Section */}
      <div className="boards-section-title">
        <h2 style={{ fontSize: '1.25rem' }}>Your Boards</h2>
        <span className="column-count">{totalBoards}</span>
      </div>

      {boards.length === 0 ? (
        <div className="board-empty-state glass-panel animate-slide-up">
          <LayoutGrid className="empty-state-icon" />
          <h3>No Boards Found</h3>
          <p style={{ marginTop: '0.5rem', marginBottom: '1.5rem' }}>
            Get started by creating a board. You can add task columns, manage statuses, and use our smart AI estimates.
          </p>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={18} />
            <span>Create First Board</span>
          </button>
        </div>
      ) : (
        <div className="boards-grid">
          {boards.map((board) => (
            <div 
              key={board.id} 
              className="board-card glass-panel animate-slide-up"
              onClick={() => navigate(`/board/${board.id}`)}
            >
              <div className="board-card-info">
                <h3>{board.title}</h3>
                <p>{board.description || 'No description provided.'}</p>
              </div>
              
              <div className="board-card-footer">
                <span>{board._count?.tasks || 0} tasks</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--accent-primary)' }}>
                  Open Board <ChevronRight size={14} />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Board Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Board</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateBoard}>
              <div className="form-group">
                <label className="form-label" htmlFor="boardTitle">Board Title *</label>
                <input
                  id="boardTitle"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Marketing Launch, Sprint Planning"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  maxLength={50}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="boardDesc">Description</label>
                <textarea
                  id="boardDesc"
                  className="form-textarea"
                  placeholder="Summarize the goal of this project board..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  maxLength={200}
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={creating}>
                  {creating ? <div className="spinner"></div> : 'Create Board'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
