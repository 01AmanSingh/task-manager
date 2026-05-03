import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';

const STATUS_COLORS = { TODO: '#6b7280', IN_PROGRESS: '#f59e0b', DONE: '#10b981' };
const PRIORITY_COLORS = { LOW: '#10b981', MEDIUM: '#f59e0b', HIGH: '#ef4444' };

export default function ProjectDetail() {
  const { id } = useParams();
  const { isAdmin, user } = useAuth();
  const [project, setProject] = useState(null);
  const [users, setUsers] = useState([]);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assigneeId: '', dueDate: '', priority: 'MEDIUM' });

  const load = () => {
    API.get(`/projects/${id}`).then(res => setProject(res.data));
    API.get('/users').then(res => setUsers(res.data));
  };
  useEffect(load, [id]);

  const createTask = async (e) => {
    e.preventDefault();
    await API.post('/tasks', { ...taskForm, projectId: id });
    setTaskForm({ title: '', description: '', assigneeId: '', dueDate: '', priority: 'MEDIUM' });
    setShowTaskForm(false);
    load();
  };

  const updateStatus = async (taskId, status) => {
    await API.patch(`/tasks/${taskId}`, { status });
    load();
  };

  const deleteTask = async (taskId) => {
    if (confirm('Delete this task?')) {
      await API.delete(`/tasks/${taskId}`);
      load();
    }
  };

  if (!project) return <div style={{ padding: '2rem' }}>Loading...</div>;

  const inputStyle = { width: '100%', padding: '10px', marginBottom: '8px', borderRadius: '6px', border: '1px solid #ddd', boxSizing: 'border-box' };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <Link to="/projects" style={{ color: '#4f46e5', textDecoration: 'none' }}>← Projects</Link>
          <h1 style={{ margin: '4px 0 0' }}>{project.name}</h1>
          {project.description && <p style={{ color: '#6b7280', margin: '4px 0 0' }}>{project.description}</p>}
        </div>
        <button onClick={() => setShowTaskForm(!showTaskForm)} style={{ padding: '8px 16px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', height: 'fit-content' }}>
          + New Task
        </button>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <span style={{ background: '#f3f4f6', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem' }}>
          👤 Owner: {project.owner?.name}
        </span>
        {project.members.map(m => (
          <span key={m.id} style={{ background: '#ede9fe', padding: '4px 12px', borderRadius: '20px', fontSize: '0.85rem' }}>
            {m.user.name} ({m.role})
          </span>
        ))}
      </div>

      {showTaskForm && (
        <form onSubmit={createTask} style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', border: '1px solid #eee', marginBottom: '1.5rem' }}>
          <h3>New Task</h3>
          <input placeholder="Task title" required value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} style={inputStyle} />
          <textarea placeholder="Description" value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} style={{ ...inputStyle, minHeight: '60px' }} />
          <select value={taskForm.assigneeId} onChange={e => setTaskForm({ ...taskForm, assigneeId: e.target.value })} style={inputStyle}>
            <option value="">Unassigned</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          <select value={taskForm.priority} onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })} style={inputStyle}>
            <option value="LOW">Low Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="HIGH">High Priority</option>
          </select>
          <input type="date" value={taskForm.dueDate} onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })} style={inputStyle} />
          <button type="submit" style={{ padding: '8px 20px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            Create Task
          </button>
        </form>
      )}

      <div>
        {project.tasks?.length === 0 ? (
          <p style={{ color: '#6b7280' }}>No tasks yet. Create one above!</p>
        ) : (
          project.tasks?.map(task => (
            <div key={task.id} style={{ background: 'white', border: '1px solid #eee', borderRadius: '8px', padding: '1rem', marginBottom: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <strong>{task.title}</strong>
                  {task.description && <p style={{ color: '#6b7280', fontSize: '0.85rem', margin: '4px 0' }}>{task.description}</p>}
                  <div style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '4px' }}>
                    {task.assignee ? `Assigned to: ${task.assignee.name}` : 'Unassigned'}
                    {task.dueDate && ` · Due: ${new Date(task.dueDate).toLocaleDateString()}`}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexShrink: 0 }}>
                  <span style={{ background: PRIORITY_COLORS[task.priority] + '20', color: PRIORITY_COLORS[task.priority], padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem' }}>
                    {task.priority}
                  </span>
                  <select value={task.status} onChange={e => updateStatus(task.id, e.target.value)}
                    style={{ padding: '4px 8px', borderRadius: '6px', border: '1px solid #ddd', background: STATUS_COLORS[task.status] + '20', color: STATUS_COLORS[task.status], fontSize: '0.8rem', cursor: 'pointer' }}>
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="DONE">Done</option>
                  </select>
                  {(isAdmin || task.creatorId === user?.id) && (
                    <button onClick={() => deleteTask(task.id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1.1rem' }}>×</button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}