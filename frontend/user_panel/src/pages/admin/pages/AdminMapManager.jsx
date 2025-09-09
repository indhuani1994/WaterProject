import React, { useState, useEffect } from 'react';
import axios from 'axios';

const AdminMapManager = () => {
  const [maps, setMaps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [formData, setFormData] = useState({ route: '', from: '', to: '', km: '' });
  const [editingMapId, setEditingMapId] = useState(null);

  const token = localStorage.getItem('token');

  // Fetch all maps
  const fetchMaps = async () => {
    try {
      const res = await axios.get('http://localhost:4000/api/maps', { headers: { token } });
      setMaps(res.data.maps);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchMaps();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Open modal for create
  const openCreateModal = () => {
    setFormData({ route: '', from: '', to: '', km: '' });
    setEditingMapId(null);
    setMessage('');
    setModalOpen(true);
  };

  // Open modal for edit
  const openEditModal = (map) => {
    setFormData({ route: map.route, from: map.from, to: map.to, km: map.km });
    setEditingMapId(map._id);
    setMessage('');
    setModalOpen(true);
  };

  // Submit form (create or update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      if (editingMapId) {
        // Update map
        await axios.put(`http://localhost:4000/api/map/${editingMapId}`, formData, {
          headers: { token }
        });
        setMessage('Map updated successfully');
      } else {
        // Create new map
        await axios.post('http://localhost:4000/api/map', formData, { headers: { token } });
        setMessage('Map created successfully');
      }
      setModalOpen(false);
      fetchMaps();
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || 'Error saving map');
    }
    setLoading(false);
  };

  // Delete map
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this route?')) return;
    try {
      await axios.delete(`http://localhost:4000/api/map/${id}`, { headers: { token } });
      fetchMaps();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Error deleting route');
    }
  };

  // Internal styles
  const styles = {
    container: { maxWidth: '1000px', margin: '40px auto', fontFamily: 'Arial, sans-serif' },
    header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
    title: { fontSize: '2rem', fontWeight: 'bold', color: '#2c3e50' },
    createBtn: { padding: '10px 20px', background: '#27ae60', color: '#fff', border: 'none', borderRadius: '5px', cursor: 'pointer' },
    table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem' },
    th: { textAlign: 'left', padding: '12px', background: '#2980b9', color: '#fff', borderBottom: '2px solid #ddd' },
    td: { padding: '12px', borderBottom: '1px solid #ddd' },
    trHover: { background: '#f9f9f9', transition: 'all 0.2s' },
    actionBtn: { padding: '6px 12px', marginRight: '8px', borderRadius: '5px', border: 'none', cursor: 'pointer', fontWeight: 'bold' },
    editBtn: { background: '#f39c12', color: '#fff' },
    deleteBtn: { background: '#c0392b', color: '#fff' },
    modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center' },
    modalContent: { background: '#fff', padding: '30px', borderRadius: '10px', width: '400px', position: 'relative' },
    modalTitle: { fontSize: '1.5rem', marginBottom: '20px', color: '#2c3e50' },
    input: { width: '100%', padding: '10px', borderRadius: '5px', border: '1px solid #ccc', marginBottom: '15px', fontSize: '1rem' },
    submitBtn: { width: '100%', padding: '12px', background: '#27ae60', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' },
    closeBtn: { position: 'absolute', top: '10px', right: '15px', background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>Map Routes</h1>
        <button style={styles.createBtn} onClick={openCreateModal}>Create Map</button>
      </div>

      <table style={styles.table}>
        <thead>
          <tr>
            <th style={styles.th}>Route</th>
            <th style={styles.th}>From</th>
            <th style={styles.th}>To</th>
            <th style={styles.th}>Distance (KM)</th>
            <th style={styles.th}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {maps.map((map) => (
            <tr key={map._id} style={styles.trHover}>
              <td style={styles.td}>{map.route}</td>
              <td style={styles.td}>{map.from}</td>
              <td style={styles.td}>{map.to}</td>
              <td style={styles.td}>{map.km}</td>
              <td style={styles.td}>
                <button style={{ ...styles.actionBtn, ...styles.editBtn }} onClick={() => openEditModal(map)}>Edit</button>
                <button style={{ ...styles.actionBtn, ...styles.deleteBtn }} onClick={() => handleDelete(map._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal */}
      {modalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <button style={styles.closeBtn} onClick={() => setModalOpen(false)}>×</button>
            <h2 style={styles.modalTitle}>{editingMapId ? 'Edit Map' : 'Create Map'}</h2>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                name="route"
                placeholder="Route Name / Code"
                value={formData.route}
                onChange={handleChange}
                style={styles.input}
                required
              />
              <input
                type="text"
                name="from"
                placeholder="From"
                value={formData.from}
                onChange={handleChange}
                style={styles.input}
                required
              />
              <input
                type="text"
                name="to"
                placeholder="To"
                value={formData.to}
                onChange={handleChange}
                style={styles.input}
                required
              />
              <input
                type="number"
                name="km"
                placeholder="Distance (KM)"
                value={formData.km}
                onChange={handleChange}
                style={styles.input}
                required
              />
              <button type="submit" style={styles.submitBtn} disabled={loading}>
                {loading ? 'Saving...' : editingMapId ? 'Update Map' : 'Create Map'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMapManager;
