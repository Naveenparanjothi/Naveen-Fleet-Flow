import { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, CheckCircle, XCircle, Edit, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const DriverStatusPill = ({ status, onClick, canToggle }) => {
    const styles = {
        ON_DUTY: 'bg-green-100 text-green-800 border-green-200',
        OFF_DUTY: 'bg-slate-100 text-slate-800 border-slate-200',
        SUSPENDED: 'bg-red-100 text-red-800 border-red-200',
    };

    return (
        <span
            onClick={canToggle ? onClick : undefined}
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]} ${canToggle ? 'cursor-pointer hover:opacity-80' : ''}`}
        >
            {status.replace('_', ' ')}
        </span>
    );
};

const Drivers = () => {
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        name: '', licenseNumber: '', licenseCategory: 'CDL-A', expiryDate: ''
    });
    const [editingDriver, setEditingDriver] = useState(null);

    const fetchDrivers = async () => {
        try {
            const { data } = await api.get('/drivers');
            setDrivers(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDrivers();
    }, []);

    const handleStatusToggle = async (driver) => {
        const statusMap = {
            'ON_DUTY': 'OFF_DUTY',
            'OFF_DUTY': 'SUSPENDED',
            'SUSPENDED': 'ON_DUTY'
        };
        const nextStatus = statusMap[driver.status];

        try {
            await api.put(`/drivers/${driver.id}/status`, { status: nextStatus });
            setDrivers(prev => prev.map(d => d.id === driver.id ? { ...d, status: nextStatus } : d));
        } catch (error) {
            console.error('Failed to toggle status', error);
            alert('Failed to update status');
        }
    };

    const handleEdit = (driver) => {
        setEditingDriver(driver);
        setFormData({
            name: driver.name,
            licenseNumber: driver.licenseNumber,
            licenseCategory: driver.licenseCategory,
            expiryDate: new Date(driver.expiryDate).toISOString().split('T')[0]
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this driver from the roster?')) {
            try {
                await api.delete(`/drivers/${id}`);
                fetchDrivers();
            } catch (error) {
                alert('Error deleting driver');
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingDriver) {
                await api.put(`/drivers/${editingDriver.id}`, formData);
            } else {
                await api.post('/drivers', formData);
            }
            setShowModal(false);
            setEditingDriver(null);
            setFormData({ name: '', licenseNumber: '', licenseCategory: 'CDL-A', expiryDate: '' });
            fetchDrivers();
        } catch (error) {
            alert(error.response?.data?.message || 'Error saving driver');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800">Drivers Roster</h2>
                {['MANAGER', 'SAFETY_OFFICER'].includes(user?.role) && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center bg-slate-900 text-white px-4 py-2 rounded-md hover:bg-black transition"
                    >
                        <Plus className="w-5 h-5 mr-2" /> Add Driver
                    </button>
                )}
            </div>

            <div className="bg-white shadow rounded-lg overflow-hidden border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Driver Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">License Number</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">License Expiry</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-slate-700 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {loading ? (
                            <tr><td colSpan="6" className="px-6 py-4 text-center">Loading...</td></tr>
                        ) : drivers.map((d) => (
                            <tr key={d.id} className="hover:bg-slate-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{d.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 font-mono">{d.licenseNumber}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{d.licenseCategory}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                    {new Date(d.expiryDate).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <DriverStatusPill
                                        status={d.status}
                                        onClick={() => handleStatusToggle(d)}
                                        canToggle={['MANAGER', 'SAFETY_OFFICER'].includes(user?.role)}
                                    />
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => handleEdit(d)} className="text-slate-600 hover:text-black mr-4">
                                        <Edit className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleDelete(d.id)} className="text-red-600 hover:text-red-900">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 border border-slate-200">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight">
                                {editingDriver ? 'Edit Driver' : 'Add New Driver'}
                            </h3>
                            <button onClick={() => { setShowModal(false); setEditingDriver(null); }} className="text-slate-400 hover:text-black">
                                <XCircle className="w-6 h-6" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input type="text" placeholder="Full Name" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full border-slate-200 rounded-md shadow-sm focus:border-slate-500 focus:ring-slate-500 sm:text-sm p-2 bg-slate-50 border" />
                            <input type="text" placeholder="License Number" required value={formData.licenseNumber} onChange={e => setFormData({ ...formData, licenseNumber: e.target.value })} className="w-full border-slate-200 rounded-md shadow-sm focus:border-slate-500 focus:ring-slate-500 sm:text-sm p-2 bg-slate-50 border uppercase" />
                            <select value={formData.licenseCategory} onChange={e => setFormData({ ...formData, licenseCategory: e.target.value })} className="w-full border-slate-200 rounded-md shadow-sm focus:border-slate-500 focus:ring-slate-500 sm:text-sm p-2 bg-slate-50 border">
                                <option>CDL-A</option>
                                <option>CDL-B</option>
                                <option>Standard</option>
                            </select>
                            <input type="date" required value={formData.expiryDate} onChange={e => setFormData({ ...formData, expiryDate: e.target.value })} className="w-full border-slate-200 rounded-md shadow-sm focus:border-slate-500 focus:ring-slate-500 sm:text-sm p-2 bg-slate-50 border" />

                            <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                                <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-slate-900 text-base font-medium text-white hover:bg-black sm:col-start-2 sm:text-sm">
                                    Save Driver
                                </button>
                                <button type="button" onClick={() => setShowModal(false)} className="mt-3 w-full inline-flex justify-center rounded-md border border-slate-200 shadow-sm px-4 py-2 bg-white text-base font-medium text-slate-700 hover:bg-slate-50 sm:mt-0 sm:col-start-1 sm:text-sm">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Drivers;
