import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';

export default function Dashboard() {
  const { user, logout, isAdmin } = useAuth();
  const [myTasks, setMyTasks] = useState({ tasks: [], stats: {} });
  const [projects, setProjects] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    API.get('/tasks/my').then(res => setMyTasks(res.data));
    API.get('/projects').then(res => setProjects(res.data));
  }, []);

  const statCard = (label, value, color) => (
    <div style={{ background: 'white', padding: '1rem', borderRadius: '8px', border: '1px solid #eee', textAlign: 'center' }}>
      <div style={{ fontSize: '2rem', fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '4px' }}>{label}</div>
    </div>
  );

  const statusColor = { TODO: '#6b7280', IN_PROGRESS: '#f59e0b', DONE: '#10b981' };
  const priorityColor = { LOW: '#10b981', MEDIUM: '#f59e0b', HIGH: '#ef4444' };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ margin: 0 }}>Welcome, {user?.name} 👋</h1>
          <span style={{ background: isAdmin ? '#4f46e5' : '#10b981', color: 'white', padding: '2px 10px', borderRadius: '20px', fontSize: '0.8rem' }}>
            {user?.role}
          </span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Link to="/projects" style={{ padding: '8px 16px', background: '#4f46e5', color: 'white', borderRadius: '6px', textDecoration: 'none' }}>
            Projects
          </Link>
          <button onClick={() => { logout(); navigate('/login'); }} style={{ padding: '8px 16px', background: '#f3f4f6', border: '1px solid #e5e7eb', borderRadius: '6px', cursor: 'pointer' }}>
            Logout
          </button>
        </div>
      </div>

      <h2>My Task Summary</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '2rem' }}>
        {statCard('Total Tasks', myTasks.stats.total || 0, '#4f46e5')}
        {statCard('To Do', myTasks.stats.todo || 0, '#6b7280')}
        {statCard('In Progress', myTasks.stats.inProgress || 0, '#f59e0b')}
        {statCard('Overdue', myTasks.stats.overdue || 0, '#ef4444')}
      </div>

      <h2>My Tasks</h2>
      {myTasks.tasks.length === 0 ? (
        <p style={{ color: '#666' }}>No tasks assigned to you yet.</p>
      ) : (
        myTasks.tasks.map(task => (
          <div key={task.id} style={{ background: 'white', border: '1px solid #eee', borderRadius: '8px', padding: '1rem', marginBottom: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong>{task.title}</strong>
              <span style={{ marginLeft: '8px', fontSize: '0.8rem', color: '#666' }}>📁 {task.project?.name}</span>
              {task.dueDate && (
                <span style={{ marginLeft: '8px', fontSize: '0.8rem', color: new Date(task.dueDate) < new Date() ? '#ef4444' : '#666' }}>
                  📅 {new Date(task.dueDate).toLocaleDateString()}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span style={{ background: priorityColor[task.priority] + '20', color: priorityColor[task.priority], padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem' }}>
                {task.priority}
              </span>
              <span style={{ background: statusColor[task.status] + '20', color: statusColor[task.status], padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem' }}>
                {task.status.replace('_', ' ')}
              </span>
            </div>
          </div>
        ))
      )}

      <h2 style={{ marginTop: '2rem' }}>My Projects</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '12px' }}>
        {projects.map(p => (
          <Link key={p.id} to={`/projects/${p.id}`} style={{ textDecoration: 'none' }}>
            <div style={{ background: 'white', border: '1px solid #eee', borderRadius: '8px', padding: '1rem', cursor: 'pointer' }}>
              <h3 style={{ margin: '0 0 4px', color: '#1f2937' }}>{p.name}</h3>
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#6b7280' }}>{p._count?.tasks} tasks · {p.members?.length} members</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}