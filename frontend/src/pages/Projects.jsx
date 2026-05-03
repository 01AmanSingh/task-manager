import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api';

export default function Projects() {
  const { isAdmin } = useAuth();
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });

  const loadProjects = () => API.get('/projects').then(res => setProjects(res.data));
  useEffect(() => { loadProjects(); }, []);

  const createProject = async (e) => {
    e.preventDefault();
    await API.post('/projects', form);
    setForm({ name: '', description: '' });
    setShowForm(false);
    loadProjects();
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Projects</h1>
        <div style={{ display: 'flex', gap: '8px' }}>
          <Link to="/dashboard" style={{ padding: '8px 16px', background: '#f3f4f6', border: '1px solid #ddd', borderRadius: '6px', textDecoration: 'none', color: '#333' }}>
            ← Dashboard
          </Link>
          {isAdmin && (
            <button onClick={() => setShowForm(!showForm)} style={{ padding: '8px 16px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
              + New Project
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <form onSubmit={createProject} style={{ background: 'white', padding: '1.5rem', borderRadius: '8px', border: '1px solid #eee', marginBottom: '1.5rem' }}>
          <h3>New Project</h3>
          <input placeholder="Project name" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
            style={{ width: '100%', padding: '10px', marginBottom: '8px', borderRadius: '6px', border: '1px solid #ddd', boxSizing: 'border-box' }} />
          <textarea placeholder="Description (optional)" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
            style={{ width: '100%', padding: '10px', marginBottom: '8px', borderRadius: '6px', border: '1px solid #ddd', boxSizing: 'border-box', minHeight: '80px' }} />
          <button type="submit" style={{ padding: '8px 20px', background: '#4f46e5', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            Create
          </button>
        </form>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
        {projects.map(p => (
          <Link key={p.id} to={`/projects/${p.id}`} style={{ textDecoration: 'none' }}>
            <div style={{ background: 'white', border: '1px solid #eee', borderRadius: '8px', padding: '1.5rem', cursor: 'pointer' }}>
              <h3 style={{ margin: '0 0 8px', color: '#1f2937' }}>{p.name}</h3>
              {p.description && <p style={{ color: '#6b7280', fontSize: '0.9rem', margin: '0 0 12px' }}>{p.description}</p>}
              <div style={{ fontSize: '0.85rem', color: '#9ca3af' }}>
                👤 {p.owner?.name} · {p._count?.tasks} tasks · {p.members?.length} members
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}