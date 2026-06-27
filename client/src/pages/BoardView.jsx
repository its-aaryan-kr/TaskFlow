import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import TaskModal from '../components/TaskModal';
import { ArrowLeft, Edit3, Trash2, Plus, Search, Calendar, Sparkles, Clock, AlertTriangle, ChevronDown } from 'lucide-react';

const BoardView = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [board, setBoard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search and Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('none'); // 'none', 'dueDateAsc', 'priorityHigh'

  // Drag and Drop dragover column tracking
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [activeOverColumn, setActiveOverColumn] = useState(null);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [defaultStatus, setDefaultStatus] = useState('todo');

  const fetchData = async () => {
    try {
      const [boardRes, tasksRes] = await Promise.all([
        api.get(`/boards/${id}`),
        api.get(`/boards/${id}/tasks`),
      ]);
      setBoard(boardRes.data);
      setTasks(tasksRes.data);
      setError('');
    } catch (err) {
      console.error('Failed to load board details:', err);
      setError('Could not retrieve board details. It may have been deleted or you do not have permission.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  // Rename board action
  const handleRenameBoard = async () => {
    const newTitle = prompt('Enter a new title for this board:', board.title);
    if (!newTitle || !newTitle.trim() || newTitle.trim() === board.title) return;

    try {
      const response = await api.put(`/boards/${id}`, {
        title: newTitle.trim(),
        description: board.description,
      });
      setBoard(response.data);
    } catch (err) {
      console.error('Failed to rename board:', err);
      alert(err.response?.data?.error || 'Failed to rename board.');
    }
  };

  // Delete board action
  const handleDeleteBoard = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete the board "${board.title}"? This will permanently delete all tasks associated with it.`
    );
    if (!confirmed) return;

    try {
      await api.delete(`/boards/${id}`);
      navigate('/');
    } catch (err) {
      console.error('Failed to delete board:', err);
      alert(err.response?.data?.error || 'Failed to delete board.');
    }
  };

  // Task actions: Create or Edit submit
  const handleSaveTask = async (taskData) => {
    try {
      if (selectedTask) {
        // Edit flow
        const response = await api.put(`/tasks/${selectedTask.id}`, taskData);
        setTasks(tasks.map((t) => (t.id === selectedTask.id ? response.data : t)));
      } else {
        // Create flow
        const response = await api.post(`/boards/${id}/tasks`, taskData);
        setTasks([...tasks, response.data]);
      }
      setIsModalOpen(false);
      setSelectedTask(null);
    } catch (err) {
      console.error('Failed to save task:', err);
      alert(err.response?.data?.error || 'Failed to save task.');
    }
  };

  // Delete Task action
  const handleDeleteTask = async (e, taskId, taskTitle) => {
    e.stopPropagation();
    const confirmed = window.confirm(`Delete the task "${taskTitle}"?`);
    if (!confirmed) return;

    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter((t) => t.id !== taskId));
    } catch (err) {
      console.error('Failed to delete task:', err);
      alert(err.response?.data?.error || 'Failed to delete task.');
    }
  };

  // Open modal for task creation
  const openCreateModal = (statusCol = 'todo') => {
    setSelectedTask(null);
    setDefaultStatus(statusCol);
    setIsModalOpen(true);
  };

  // Open modal for task editing
  const openEditModal = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  // Native HTML5 Drag and Drop Handlers
  const handleDragStart = (e, taskId) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
    e.currentTarget.classList.add('dragging');
  };

  const handleDragEnd = (e) => {
    e.currentTarget.classList.remove('dragging');
    setDraggedTaskId(null);
    setActiveOverColumn(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // Required to allow dropping
  };

  const handleDragEnter = (e, columnStatus) => {
    e.preventDefault();
    setActiveOverColumn(columnStatus);
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    setActiveOverColumn(null);

    if (!taskId) return;

    // Find the task in state
    const taskToMove = tasks.find((t) => t.id === taskId);
    if (!taskToMove || taskToMove.status === targetStatus) return;

    // Optimistic UI update: immediately change state for snappy responsiveness
    const originalTasks = [...tasks];
    setTasks(tasks.map((t) => (t.id === taskId ? { ...t, status: targetStatus } : t)));

    try {
      await api.put(`/tasks/${taskId}`, { status: targetStatus });
    } catch (err) {
      console.error('Failed to update task status via drag-and-drop:', err);
      // Revert if API call fails
      setTasks(originalTasks);
      alert('Network issue: Failed to update task position on server.');
    }
  };

  // Date Check: returns true if task is overdue (dueDate in past, and status is not 'done')
  const isOverdue = (task) => {
    if (!task.dueDate || task.status === 'done') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const taskDate = new Date(task.dueDate);
    taskDate.setHours(0, 0, 0, 0);
    return taskDate < today;
  };

  // Format date helper (e.g. Jun 24)
  const formatTaskDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Filter & Search Logic
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;

    return matchesSearch && matchesPriority;
  });

  // Sort Logic
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortBy === 'dueDateAsc') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    }
    if (sortBy === 'priorityHigh') {
      const priorityWeights = { high: 3, medium: 2, low: 1 };
      return priorityWeights[b.priority] - priorityWeights[a.priority];
    }
    return 0; // Default: database order (creation order)
  });

  // Divide tasks into column groups
  const tasksByStatus = {
    todo: sortedTasks.filter((t) => t.status === 'todo'),
    in_progress: sortedTasks.filter((t) => t.status === 'in_progress'),
    done: sortedTasks.filter((t) => t.status === 'done'),
  };

  if (loading) {
    return (
      <div style={{ padding: '1rem 0' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <div className="skeleton" style={{ width: '40px', height: '40px', borderRadius: '50%' }}></div>
          <div className="skeleton" style={{ width: '300px', height: '40px' }}></div>
        </div>
        <div className="board-view-header">
          <div className="skeleton" style={{ width: '100%', height: '50px', borderRadius: '8px' }}></div>
        </div>
        <div className="kanban-grid" style={{ marginTop: '2rem' }}>
          <div className="skeleton glass-panel" style={{ height: '450px' }}></div>
          <div className="skeleton glass-panel" style={{ height: '450px' }}></div>
          <div className="skeleton glass-panel" style={{ height: '450px' }}></div>
        </div>
      </div>
    );
  }

  if (error || !board) {
    return (
      <div style={{ textAlign: 'center', padding: '5rem 1rem' }}>
        <AlertCircle size={48} color="var(--color-danger)" style={{ marginBottom: '1.5rem' }} />
        <h2>Error Loading Workspace</h2>
        <p style={{ marginTop: '0.5rem', marginBottom: '2rem' }}>{error || 'This workspace does not exist or has been deleted.'}</p>
        <Link to="/" className="btn btn-primary" style={{ textDecoration: 'none' }}>
          <ArrowLeft size={16} />
          <span>Return to Dashboard</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
      {/* Board Header Section */}
      <div className="board-view-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Link to="/" className="btn-icon" title="Back to Dashboard">
            <ArrowLeft size={20} />
          </Link>
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Back to Dashboard</span>
        </div>

        <div className="board-title-row">
          <div>
            <h1 style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem' }}>
              {board.title}
            </h1>
            {board.description && (
              <p style={{ fontSize: '0.95rem', marginTop: '0.25rem' }}>{board.description}</p>
            )}
          </div>
          
          <div className="board-actions">
            <button className="btn btn-secondary" onClick={handleRenameBoard} title="Rename Board">
              <Edit3 size={16} />
              <span>Rename</span>
            </button>
            <button className="btn btn-danger" onClick={handleDeleteBoard} title="Delete Board">
              <Trash2 size={16} />
              <span>Delete Board</span>
            </button>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="filter-bar glass-panel" style={{ padding: '0.75rem 1.25rem', borderRadius: 'var(--radius-md)' }}>
          <div className="search-input-wrapper">
            <Search className="search-icon" />
            <input
              type="text"
              className="form-input search-input"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', flex: 1, justifyContent: 'flex-end' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Priority:</span>
              <select
                className="form-select filter-select"
                style={{ padding: '0.5rem 1.5rem 0.5rem 0.75rem', fontSize: '0.85rem' }}
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
              >
                <option value="all">All Priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Sort By:</span>
              <select
                className="form-select filter-select"
                style={{ padding: '0.5rem 1.5rem 0.5rem 0.75rem', fontSize: '0.85rem' }}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="none">Default</option>
                <option value="dueDateAsc">Due Date (Soonest)</option>
                <option value="priorityHigh">Priority (Highest)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Kanban Board Grid */}
      <div className="kanban-grid">
        {/* TO DO Column */}
        <div 
          className={`kanban-column glass-panel ${activeOverColumn === 'todo' ? 'drag-over' : ''}`}
          onDragOver={handleDragOver}
          onDragEnter={(e) => handleDragEnter(e, 'todo')}
          onDrop={(e) => handleDrop(e, 'todo')}
        >
          <div className="column-header">
            <div className="column-title-box">
              <span className="column-dot column-dot-todo"></span>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>To Do</h3>
              <span className="column-count">{tasksByStatus.todo.length}</span>
            </div>
            <button className="btn-icon" onClick={() => openCreateModal('todo')} title="Add Task">
              <Plus size={18} />
            </button>
          </div>

          <div className="column-tasks">
            {tasksByStatus.todo.map((task) => (
              <TaskCard 
                key={task.id} 
                task={task} 
                onEdit={openEditModal} 
                onDelete={handleDeleteTask} 
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                isOverdue={isOverdue(task)}
                formatDate={formatTaskDate}
              />
            ))}
            {tasksByStatus.todo.length === 0 && (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-secondary)', fontSize: '0.85rem', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                No tasks to do
              </div>
            )}
          </div>
        </div>

        {/* IN PROGRESS Column */}
        <div 
          className={`kanban-column glass-panel ${activeOverColumn === 'in_progress' ? 'drag-over' : ''}`}
          onDragOver={handleDragOver}
          onDragEnter={(e) => handleDragEnter(e, 'in_progress')}
          onDrop={(e) => handleDrop(e, 'in_progress')}
        >
          <div className="column-header">
            <div className="column-title-box">
              <span className="column-dot column-dot-progress"></span>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>In Progress</h3>
              <span className="column-count">{tasksByStatus.in_progress.length}</span>
            </div>
            <button className="btn-icon" onClick={() => openCreateModal('in_progress')} title="Add Task">
              <Plus size={18} />
            </button>
          </div>

          <div className="column-tasks">
            {tasksByStatus.in_progress.map((task) => (
              <TaskCard 
                key={task.id} 
                task={task} 
                onEdit={openEditModal} 
                onDelete={handleDeleteTask} 
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                isOverdue={isOverdue(task)}
                formatDate={formatTaskDate}
              />
            ))}
            {tasksByStatus.in_progress.length === 0 && (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-secondary)', fontSize: '0.85rem', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                No active tasks
              </div>
            )}
          </div>
        </div>

        {/* DONE Column */}
        <div 
          className={`kanban-column glass-panel ${activeOverColumn === 'done' ? 'drag-over' : ''}`}
          onDragOver={handleDragOver}
          onDragEnter={(e) => handleDragEnter(e, 'done')}
          onDrop={(e) => handleDrop(e, 'done')}
        >
          <div className="column-header">
            <div className="column-title-box">
              <span className="column-dot column-dot-done"></span>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Done</h3>
              <span className="column-count">{tasksByStatus.done.length}</span>
            </div>
            <button className="btn-icon" onClick={() => openCreateModal('done')} title="Add Task">
              <Plus size={18} />
            </button>
          </div>

          <div className="column-tasks">
            {tasksByStatus.done.map((task) => (
              <TaskCard 
                key={task.id} 
                task={task} 
                onEdit={openEditModal} 
                onDelete={handleDeleteTask} 
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
                isOverdue={isOverdue(task)}
                formatDate={formatTaskDate}
              />
            ))}
            {tasksByStatus.done.length === 0 && (
              <div style={{ textAlign: 'center', padding: '2rem 1rem', color: 'var(--text-secondary)', fontSize: '0.85rem', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-md)' }}>
                No completed tasks
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task Creation / Editing Modal */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
        boardId={id}
        onSave={handleSaveTask}
      />
    </div>
  );
};

// Nested Presentational Component for Kanban Task Cards
const TaskCard = ({ task, onEdit, onDelete, onDragStart, onDragEnd, isOverdue, formatDate }) => {
  return (
    <div 
      className={`task-card glass-panel animate-slide-up ${isOverdue ? 'overdue' : ''}`}
      draggable="true"
      onDragStart={(e) => onDragStart(e, task.id)}
      onDragEnd={onDragEnd}
      onClick={() => onEdit(task)}
    >
      <div className="task-header">
        <h4 className="task-title">{task.title}</h4>
        
        <div style={{ display: 'flex', gap: '0.25rem', opacity: 0.8 }} onClick={(e) => e.stopPropagation()}>
          <button 
            className="btn-icon" 
            style={{ padding: '0.25rem', borderRadius: '4px' }} 
            onClick={() => onEdit(task)}
            title="Edit Task"
          >
            <Edit3 size={12} />
          </button>
          <button 
            className="btn-icon" 
            style={{ padding: '0.25rem', borderRadius: '4px' }} 
            onClick={(e) => onDelete(e, task.id, task.title)}
            title="Delete Task"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      {/* Badge indicators (Priority, Effort, Due Date) */}
      <div className="task-details">
        <span className={`badge badge-${task.priority}`}>
          {task.priority}
        </span>

        {task.estimatedEffort && (
          <span className="task-detail-item" title="Effort Estimate">
            <Clock size={12} />
            <span>{task.estimatedEffort}</span>
          </span>
        )}

        {task.dueDate && (
          <span className={isOverdue ? "overdue-pulse" : "task-detail-item"} title={isOverdue ? "Overdue Task!" : "Due Date"}>
            {isOverdue ? <AlertTriangle size={12} /> : <Calendar size={12} />}
            <span>{formatDate(task.dueDate)}</span>
          </span>
        )}

        {task.aiReasoning && (
          <span 
            className="task-detail-item" 
            style={{ color: 'var(--accent-primary)' }} 
            title={`Suggested by AI: "${task.aiReasoning}"`}
          >
            <Sparkles size={12} />
            <span>AI Suggested</span>
          </span>
        )}
      </div>
    </div>
  );
};

export default BoardView;
