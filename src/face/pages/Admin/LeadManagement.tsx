import { useState, useEffect } from 'react';
import { useUserStore } from '@memory/useUserStore';
import './AdminPages.css';

interface Lead {
    id: string;
    full_name: string;
    email: string;
    phone: string;
    current_english_level: string;
    learning_goals: string;
    availability: string;
    preferred_contact: string;
    source: string;
    status: 'new' | 'contacted' | 'enrolled' | 'lost';
    notes: string;
    assigned_to: string;
    created_at: string;
    updated_at: string;
}

interface Stats {
    total: number;
    new: number;
    contacted: number;
    enrolled: number;
    lost: number;
    conversionRate: string;
}

export const LeadManagement = () => {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [stats, setStats] = useState<Stats | null>(null);
    const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState<string>('');
    const [notes, setNotes] = useState('');
    const [convertPassword, setConvertPassword] = useState('');
    const { token } = useUserStore();

    const fetchLeads = async () => {
        try {
            const url = filter ? `http://localhost:3001/api/leads?status=${filter}` : 'http://localhost:3001/api/leads';
            const response = await fetch(url, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) throw new Error('Failed to fetch leads');

            const data = await response.json();
            setLeads(data.leads);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await fetch('http://localhost:3001/api/leads/stats/overview', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) throw new Error('Failed to fetch stats');

            const data = await response.json();
            setStats(data.stats);
        } catch (err: any) {
            console.error('Stats error:', err.message);
        }
    };

    useEffect(() => {
        fetchLeads();
        fetchStats();
    }, [filter]);

    const updateLeadStatus = async (leadId: string, newStatus: string) => {
        try {
            const response = await fetch(`http://localhost:3001/api/leads/${leadId}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (!response.ok) throw new Error('Failed to update lead');

            fetchLeads();
            fetchStats();
            if (selectedLead?.id === leadId) {
                const data = await response.json();
                setSelectedLead(data.lead);
            }
        } catch (err: any) {
            setError(err.message);
        }
    };

    const saveNotes = async () => {
        if (!selectedLead) return;

        try {
            const response = await fetch(`http://localhost:3001/api/leads/${selectedLead.id}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ notes })
            });

            if (!response.ok) throw new Error('Failed to save notes');

            const data = await response.json();
            setSelectedLead(data.lead);
            fetchLeads();
            alert('Notes saved successfully!');
        } catch (err: any) {
            setError(err.message);
        }
    };

    const convertToStudent = async () => {
        if (!selectedLead || !convertPassword) {
            alert('Please enter a password for the new account');
            return;
        }

        if (!confirm(`Convert ${selectedLead.full_name} to a student account?`)) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:3001/api/leads/${selectedLead.id}/convert`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ password: convertPassword })
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to convert lead');
            }

            const data = await response.json();
            alert(`Student account created! Username: ${data.user.username}`);
            setConvertPassword('');
            setSelectedLead(null);
            fetchLeads();
            fetchStats();
        } catch (err: any) {
            alert(err.message);
        }
    };

    const deleteLead = async (leadId: string) => {
        if (!confirm('Are you sure you want to delete this lead?')) return;

        try {
            const response = await fetch(`http://localhost:3001/api/leads/${leadId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) throw new Error('Failed to delete lead');

            setSelectedLead(null);
            fetchLeads();
            fetchStats();
        } catch (err: any) {
            setError(err.message);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'new': return '#3498db';
            case 'contacted': return '#f39c12';
            case 'enrolled': return '#27ae60';
            case 'lost': return '#95a5a6';
            default: return '#666';
        }
    };

    if (isLoading) return <div className="admin-page">Loading leads...</div>;

    return (
        <div className="admin-page">
            <div className="admin-header">
                <h1>Lead Management</h1>
                <p>Manage potential students and track conversion</p>
            </div>

            {error && <div className="error-message">{error}</div>}

            {/* Stats Dashboard */}
            {stats && (
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-value">{stats.total}</div>
                        <div className="stat-label">Total Leads</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-value">{stats.new}</div>
                        <div className="stat-label">New</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-value">{stats.contacted}</div>
                        <div className="stat-label">Contacted</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-value">{stats.enrolled}</div>
                        <div className="stat-label">Enrolled</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-value">{stats.conversionRate}%</div>
                        <div className="stat-label">Conversion Rate</div>
                    </div>
                </div>
            )}

            {/* Filter Buttons */}
            <div className="filter-buttons">
                <button
                    className={`filter-btn ${filter === '' ? 'active' : ''}`}
                    onClick={() => setFilter('')}
                >
                    All Leads
                </button>
                <button
                    className={`filter-btn ${filter === 'new' ? 'active' : ''}`}
                    onClick={() => setFilter('new')}
                >
                    New
                </button>
                <button
                    className={`filter-btn ${filter === 'contacted' ? 'active' : ''}`}
                    onClick={() => setFilter('contacted')}
                >
                    Contacted
                </button>
                <button
                    className={`filter-btn ${filter === 'enrolled' ? 'active' : ''}`}
                    onClick={() => setFilter('enrolled')}
                >
                    Enrolled
                </button>
                <button
                    className={`filter-btn ${filter === 'lost' ? 'active' : ''}`}
                    onClick={() => setFilter('lost')}
                >
                    Lost
                </button>
            </div>

            {/* Leads Grid */}
            <div className="leads-container">
                <div className="leads-list">
                    {leads.length === 0 ? (
                        <p style={{ textAlign: 'center', padding: '2rem', color: '#666' }}>
                            No leads found
                        </p>
                    ) : (
                        leads.map(lead => (
                            <div
                                key={lead.id}
                                className={`lead-card ${selectedLead?.id === lead.id ? 'selected' : ''}`}
                                onClick={() => {
                                    setSelectedLead(lead);
                                    setNotes(lead.notes || '');
                                }}
                            >
                                <div className="lead-card-header">
                                    <h3>{lead.full_name}</h3>
                                    <span
                                        className="status-badge"
                                        style={{ backgroundColor: getStatusColor(lead.status) }}
                                    >
                                        {lead.status}
                                    </span>
                                </div>
                                <p>{lead.email}</p>
                                {lead.phone && <p>{lead.phone}</p>}
                                <p style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.5rem' }}>
                                    {new Date(lead.created_at).toLocaleDateString()}
                                </p>
                            </div>
                        ))
                    )}
                </div>

                {/* Lead Details Panel */}
                {selectedLead && (
                    <div className="lead-details">
                        <div className="lead-details-header">
                            <h2>{selectedLead.full_name}</h2>
                            <button
                                className="close-btn"
                                onClick={() => setSelectedLead(null)}
                            >
                                ×
                            </button>
                        </div>

                        <div className="detail-section">
                            <h3>Contact Information</h3>
                            <p><strong>Email:</strong> {selectedLead.email}</p>
                            <p><strong>Phone:</strong> {selectedLead.phone || 'Not provided'}</p>
                            <p><strong>Preferred Contact:</strong> {selectedLead.preferred_contact}</p>
                        </div>

                        <div className="detail-section">
                            <h3>Learning Profile</h3>
                            <p><strong>English Level:</strong> {selectedLead.current_english_level || 'Not specified'}</p>
                            <p><strong>Learning Goals:</strong> {selectedLead.learning_goals || 'Not specified'}</p>
                            <p><strong>Availability:</strong> {selectedLead.availability || 'Not specified'}</p>
                        </div>

                        <div className="detail-section">
                            <h3>Status</h3>
                            <select
                                value={selectedLead.status}
                                onChange={(e) => updateLeadStatus(selectedLead.id, e.target.value)}
                                className="status-select"
                            >
                                <option value="new">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="enrolled">Enrolled</option>
                                <option value="lost">Lost</option>
                            </select>
                        </div>

                        <div className="detail-section">
                            <h3>Notes</h3>
                            <textarea
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Add notes about this lead..."
                                rows={6}
                                style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
                            />
                            <button onClick={saveNotes} className="face-btn face-btn--primary" style={{ marginTop: '0.5rem' }}>
                                Save Notes
                            </button>
                        </div>

                        {selectedLead.status !== 'enrolled' && (
                            <div className="detail-section">
                                <h3>Convert to Student</h3>
                                <input
                                    type="password"
                                    value={convertPassword}
                                    onChange={(e) => setConvertPassword(e.target.value)}
                                    placeholder="Set initial password"
                                    style={{ width: '100%', padding: '0.5rem', marginBottom: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
                                />
                                <button onClick={convertToStudent} className="face-btn face-btn--primary">
                                    Create Student Account
                                </button>
                            </div>
                        )}

                        <div className="detail-section">
                            <button
                                onClick={() => deleteLead(selectedLead.id)}
                                className="face-btn"
                                style={{ backgroundColor: '#e74c3c', color: 'white', width: '100%' }}
                            >
                                Delete Lead
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
