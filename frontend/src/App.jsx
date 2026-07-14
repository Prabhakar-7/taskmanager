import React, { useEffect, useState } from 'react';
import { getTasks, createTask, updateTask, deleteTask } from './api';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await getTasks();
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      const newTask = {
        title,
        description,
        status: 'pending',
        due_date: dueDate || null,
      };

      const response = await createTask(newTask);
      setTasks([response.data, ...tasks]);
      setTitle('');
      setDescription('');
      setDueDate('');
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleToggleStatus = async (task) => {
    const updatedStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const response = await updateTask(task.id, {
        ...task,
        status: updatedStatus,
      });
      setTasks(tasks.map((t) => (t.id === task.id ? response.data : t)));
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleDeleteTask = async (id) => {
    try {
      await deleteTask(id);
      setTasks(tasks.filter((t) => t.id !== id));
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  };

  // Slices ISO dates (YYYY-MM-DDTHH:MM:SS) down to simple YYYY-MM-DD
  const formatDate = (dateString) => {
    if (!dateString) return null;
    return dateString.split('T')[0];
  };

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.heading}>Task Manager</h1>
        <p style={styles.subheading}>Keep track of your tasks easily</p>
      </header>

      {/* Input Form */}
      <form onSubmit={handleCreateTask} style={styles.form}>
        <input
          type="text"
          placeholder="Task title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          style={styles.input}
        />
        <textarea
          placeholder="Task description (optional)..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          style={{ ...styles.input, minHeight: '80px', resize: 'vertical' }}
        />
        <div style={styles.row}>
          <div style={{ flex: 1 }}>
            <label style={styles.label}>Due Date:</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              style={styles.input}
            />
          </div>
          <button type="submit" style={styles.addButton}>
            + Add Task
          </button>
        </div>
      </form>

      {/* Task List */}
      <div style={styles.listContainer}>
        {tasks.length === 0 ? (
          <p style={styles.emptyText}>No tasks created yet. Add one above!</p>
        ) : (
          tasks.map((task) => {
            const isCompleted = task.status === 'completed';
            return (
              <div
                key={task.id}
                style={{
                  ...styles.card,
                  borderLeft: isCompleted ? '5px solid #10B981' : '5px solid #F59E0B',
                }}
              >
                <div style={styles.cardContent}>
                  <div style={styles.titleRow}>
                    <h3
                      style={{
                        ...styles.cardTitle,
                        textDecoration: isCompleted ? 'line-through' : 'none',
                        color: isCompleted ? '#9CA3AF' : '#F3F4F6',
                      }}
                    >
                      {task.title}
                    </h3>
                    <span
                      style={{
                        ...styles.badge,
                        backgroundColor: isCompleted ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                        color: isCompleted ? '#10B981' : '#F59E0B',
                      }}
                    >
                      {task.status}
                    </span>
                  </div>

                  {task.description && <p style={styles.cardDesc}>{task.description}</p>}

                  <div style={styles.dateRow}>
                    {task.due_date && (
                      <span style={styles.dateText}>📅 Due: {formatDate(task.due_date)}</span>
                    )}
                    {task.created_at && (
                      <span style={styles.dateText}>🕒 Created: {formatDate(task.created_at)}</span>
                    )}
                  </div>
                </div>

                <div style={styles.actionButtons}>
                  <button
                    onClick={() => handleToggleStatus(task)}
                    style={{
                      ...styles.actionBtn,
                      backgroundColor: isCompleted ? '#3B82F6' : '#10B981',
                    }}
                  >
                    {isCompleted ? 'Mark Pending' : 'Mark Complete'}
                  </button>
                  <button
                    onClick={() => handleDeleteTask(task.id)}
                    style={{ ...styles.actionBtn, backgroundColor: '#EF4444' }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    maxWidth: '650px',
    margin: '40px auto',
    padding: '0 20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    color: '#F3F4F6',
  },
  header: {
    textAlign: 'center',
    marginBottom: '28px',
  },
  heading: {
    fontSize: '2.2rem',
    fontWeight: '700',
    margin: '0 0 6px 0',
    color: '#FFFFFF',
  },
  subheading: {
    color: '#9CA3AF',
    margin: 0,
    fontSize: '0.95rem',
  },
  form: {
    backgroundColor: '#1F2937',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
    marginBottom: '30px',
    border: '1px solid #374151',
  },
  input: {
    width: '100%',
    padding: '10px 14px',
    borderRadius: '8px',
    border: '1px solid #4B5563',
    backgroundColor: '#111827',
    color: '#F3F4F6',
    fontSize: '0.95rem',
    marginBottom: '12px',
    boxSizing: 'border-box',
    outline: 'none',
  },
  row: {
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-end',
  },
  label: {
    display: 'block',
    fontSize: '0.85rem',
    color: '#9CA3AF',
    marginBottom: '4px',
  },
  addButton: {
    padding: '11px 20px',
    backgroundColor: '#6366F1',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    cursor: 'pointer',
    fontSize: '0.95rem',
    marginBottom: '12px',
  },
  listContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  emptyText: {
    textAlign: 'center',
    color: '#9CA3AF',
    marginTop: '20px',
  },
  card: {
    backgroundColor: '#1F2937',
    borderRadius: '10px',
    padding: '16px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
    border: '1px solid #374151',
    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
  },
  cardContent: {
    flex: 1,
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '6px',
  },
  cardTitle: {
    margin: 0,
    fontSize: '1.1rem',
    fontWeight: '600',
  },
  badge: {
    fontSize: '0.75rem',
    padding: '2px 8px',
    borderRadius: '12px',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  cardDesc: {
    margin: '0 0 8px 0',
    color: '#D1D5DB',
    fontSize: '0.9rem',
  },
  dateRow: {
    display: 'flex',
    gap: '16px',
  },
  dateText: {
    fontSize: '0.8rem',
    color: '#9CA3AF',
  },
  actionButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  actionBtn: {
    padding: '6px 12px',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: '600',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
};

export default App;