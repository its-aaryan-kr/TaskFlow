import React, { useState, useEffect } from 'react';
import api from '../api';
import { X, Sparkles, AlertCircle, Check, Info } from 'lucide-react';

const TaskModal = ({ isOpen, onClose, task, boardId, onSave }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('todo');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [estimatedEffort, setEstimatedEffort] = useState('');
  const [aiReasoning, setAiReasoning] = useState('');
  
  // AI Suggestions State
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [suggestion, setSuggestion] = useState(null);

  // Initialize fields when task changes (for editing) or when opening for creation
  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setStatus(task.status || 'todo');
      setPriority(task.priority || 'medium');
      setAiReasoning(task.aiReasoning || '');
      setEstimatedEffort(task.estimatedEffort || '');
      
      if (task.dueDate) {
        // Convert ISO string date to YYYY-MM-DD for input
        const dateObj = new Date(task.dueDate);
        const yyyy = dateObj.getFullYear();
        const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
        const dd = String(dateObj.getDate()).padStart(2, '0');
        setDueDate(`${yyyy}-${mm}-${dd}`);
      } else {
        setDueDate('');
      }
    } else {
      // Clear fields for new task creation
      setTitle('');
      setDescription('');
      setStatus('todo');
      setPriority('medium');
      setDueDate('');
      setEstimatedEffort('');
      setAiReasoning('');
    }
    // Clear suggestions when opening/closing
    setSuggestion(null);
    setAiError('');
  }, [task, isOpen]);

  if (!isOpen) return null;

  const handleSuggest = async () => {
    if (!title.trim()) {
      setAiError('Please enter a task title before requesting an AI estimate.');
      return;
    }

    setAiLoading(true);
    setAiError('');
    setSuggestion(null);

    try {
      const response = await api.post('/ai/suggest-estimate', {
        title: title.trim(),
        description: description.trim(),
      });

      const data = response.data;
      
      // Calculate date from suggested days
      const date = new Date();
      date.setDate(date.getDate() + (data.suggestedDays || 0));
      const yyyy = date.getFullYear();
      const mm = String(date.getMonth() + 1).padStart(2, '0');
      const dd = String(date.getDate()).padStart(2, '0');
      const formattedDate = `${yyyy}-${mm}-${dd}`;

      setSuggestion({
        estimatedEffort: data.estimatedEffort,
        dueDate: formattedDate,
        reasoning: data.reasoning,
        isFallback: data.isFallback,
      });
    } catch (err) {
      console.error('AI suggestion failed:', err);
      setAiError('Could not retrieve estimate from AI server.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleApplySuggestion = () => {
    if (!suggestion) return;
    setEstimatedEffort(suggestion.estimatedEffort);
    setDueDate(suggestion.dueDate);
    setAiReasoning(suggestion.reasoning);
    setSuggestion(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const taskData = {
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      estimatedEffort: estimatedEffort.trim() || null,
      aiReasoning: aiReasoning.trim() || null,
    };

    onSave(taskData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{task ? 'Edit Task' : 'Create Task'}</h2>
          <button className="btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="form-group">
            <label className="form-label" htmlFor="taskTitle">Task Title *</label>
            <input
              id="taskTitle"
              type="text"
              className="form-input"
              placeholder="e.g. Design user database schema"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="taskDesc">Description</label>
            <textarea
              id="taskDesc"
              className="form-textarea"
              placeholder="Provide a detailed description of the task..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* AI suggestion panel */}
          <div className="ai-section">
            <div className="ai-header">
              <div className="ai-title">
                <Sparkles size={16} />
                <span>AI Assist: Smart Due-Date & Effort Estimate</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', gap: '0.25rem' }}
                onClick={handleSuggest}
                disabled={aiLoading}
              >
                {aiLoading ? <div className="spinner spinner-dark" style={{ width: '12px', height: '12px' }}></div> : 'Suggest estimate'}
              </button>
            </div>

            {aiError && (
              <div className="alert-error" style={{ margin: '0.5rem 0 0', padding: '0.5rem' }}>
                <AlertCircle size={14} style={{ marginRight: '0.25rem', verticalAlign: 'middle' }} />
                <span>{aiError}</span>
              </div>
            )}

            {suggestion && (
              <div className="ai-suggestion-box animate-fade-in">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Suggested Estimates
                  </span>
                  <span className="ai-badge-header">
                    {suggestion.isFallback ? 'Local Heuristic' : 'Gemini AI'}
                  </span>
                </div>
                <div className="ai-suggestion-grid">
                  <div className="ai-suggestion-item">
                    <div className="ai-suggestion-label">Effort Estimate</div>
                    <div className="ai-suggestion-val">{suggestion.estimatedEffort}</div>
                  </div>
                  <div className="ai-suggestion-item">
                    <div className="ai-suggestion-label">Recommended Due Date</div>
                    <div className="ai-suggestion-val">{suggestion.dueDate}</div>
                  </div>
                </div>
                <div className="ai-reasoning">
                  <div className="ai-suggestion-label">Reasoning</div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', fontStyle: 'italic' }}>
                    "{suggestion.reasoning}"
                  </p>
                </div>
                <div className="ai-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                    onClick={() => setSuggestion(null)}
                  >
                    Dismiss
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', gap: '0.25rem' }}
                    onClick={handleApplySuggestion}
                  >
                    <Check size={12} />
                    <span>Apply suggestion</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Grid fields: Status, Priority */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="taskStatus">Status</label>
              <select
                id="taskStatus"
                className="form-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="taskPriority">Priority</label>
              <select
                id="taskPriority"
                className="form-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          {/* Grid fields: Due Date, Estimated Effort */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.5rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="taskDueDate">Due Date</label>
              <input
                id="taskDueDate"
                type="date"
                className="form-input"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="taskEffort">Estimated Effort</label>
              <input
                id="taskEffort"
                type="text"
                className="form-input"
                placeholder="e.g. S, M, L or 4h, 2d"
                value={estimatedEffort}
                onChange={(e) => setEstimatedEffort(e.target.value)}
              />
            </div>
          </div>

          {/* AI Reasoning display (if task was populated from an AI suggestion previously) */}
          {aiReasoning && (
            <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', gap: '0.35rem', background: 'var(--bg-tertiary)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}>
              <Info size={14} style={{ flexShrink: 0, marginTop: '0.125rem', color: 'var(--accent-primary)' }} />
              <div>
                <span style={{ fontWeight: 600 }}>AI Estimation Context:</span> {aiReasoning}
              </div>
            </div>
          )}

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {task ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
