import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ComplaintManagement = () => {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

    // Use local state or context for auth token
    // const token = localStorage.getItem('token'); 

    useEffect(() => {
        fetchComplaints();
    }, []);

    const fetchComplaints = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('http://localhost:5000/api/complaints', {
                headers: { 'x-auth-token': token }
            });
            setComplaints(response.data);
        } catch (error) {
            console.error('Error fetching complaints:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, newStatus) => {
        try {
            // Assuming we have a token for admin actions. For now simplified.
            const token = localStorage.getItem('token');
            await axios.put(`http://localhost:5000/api/complaints/${id}`,
                { status: newStatus },
                { headers: { 'x-auth-token': token } }
            );
            fetchComplaints(); // Refresh list
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update status');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Resolved': return 'green';
            case 'In Progress': return 'orange';
            default: return 'red';
        }
    };

    const uploadProof = async (id, file) => {
        try {
            setLoading(true);
            const formData = new FormData();
            formData.append('resolutionProof', file); // Assuming the backend expects 'resolutionProof'

            const token = localStorage.getItem('token');
            await axios.post(`http://localhost:5000/api/complaints/${id}/upload-proof`,
                formData,
                {
                    headers: {
                        'x-auth-token': token,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );
            fetchComplaints(); // Refresh list after upload
        } catch (error) {
            console.error('Error uploading proof:', error);
            alert('Failed to upload proof');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ padding: '20px' }}>
            <h2>Complaint Management</h2>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ backgroundColor: '#f2f2f2', textAlign: 'left' }}>
                        <th style={{ padding: '10px' }}>Category</th>
                        <th style={{ padding: '10px' }}>Description</th>
                        <th style={{ padding: '10px' }}>Status</th>
                        <th style={{ padding: '10px' }}>Date</th>
                        <th style={{ padding: '10px' }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {complaints.map(complaint => (
                        <tr key={complaint._id} style={{ borderBottom: '1px solid #ddd' }}>
                            <td style={{ padding: '10px' }}>{complaint.category}</td>
                            <td style={{ padding: '10px' }}>{complaint.description}</td>
                            <td style={{ padding: '10px', color: getStatusColor(complaint.status), fontWeight: 'bold' }}>
                                {complaint.status}
                            </td>
                            <td style={{ padding: '10px' }}>{new Date(complaint.createdAt).toLocaleDateString()}</td>
                            <td style={{ padding: '10px' }}>
                                <select
                                    value={complaint.status}
                                    onChange={(e) => updateStatus(complaint._id, e.target.value)}
                                    style={{ padding: '5px', marginBottom: '5px' }}
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Resolved">Resolved</option>
                                </select>

                                {complaint.status === 'Resolved' && !complaint.resolutionProofUrl && (
                                    <div style={{ marginTop: '5px' }}>
                                        <input
                                            type="file"
                                            id={`file-${complaint._id}`}
                                            style={{ display: 'none' }}
                                            onChange={(e) => uploadProof(complaint._id, e.target.files[0])}
                                        />
                                        <label htmlFor={`file-${complaint._id}`} style={{ cursor: 'pointer', color: 'blue', fontSize: '12px' }}>
                                            Upload Proof
                                        </label>
                                    </div>
                                )}
                                {complaint.resolutionProofUrl && (
                                    <a href={complaint.resolutionProofUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: '12px', color: 'green' }}>
                                        View Proof
                                    </a>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ComplaintManagement;
