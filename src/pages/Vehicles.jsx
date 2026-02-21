import { useState, useEffect } from 'react';
import api from '../services/api';
import { Plus, CheckCircle, AlertCircle, Wrench, XCircle, Edit, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const StatusPill = ({ status, onClick, isClickable }) => {
    const styles = {
        AVAILABLE: 'bg-green-100 text-green-800 border-green-200',
        ON_TRIP: 'bg-blue-100 text-blue-800 border-blue-200',
        IN_SHOP: 'bg-orange-100 text-orange-800 border-orange-200',
        RETIRED: 'bg-red-100 text-red-800 border-red-200',
    };

    const icons = {
        AVAILABLE: <CheckCircle className="w-4 h-4 mr-1" />,
        ON_TRIP: <AlertCircle className="w-4 h-4 mr-1" />,
        IN_SHOP: <Wrench className="w-4 h-4 mr-1" />,
        RETIRED: <XCircle className="w-4 h-4 mr-1" />,
    };

    return (
        <span
            onClick={onClick}
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]} ${isClickable ? 'cursor-pointer hover:opacity-80 transition' : ''}`}
        >
            {icons[status]}
            {status.replace('_', ' ')}
        </span>
    );
};

const Vehicles = () => {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const { user } = useAuth();

    // Form state
    const [formData, setFormData] = useState({
        name: '', licensePlate: '', vehicleType: 'Truck', maxCapacity: '', odometer: '', acquisitionCost: ''
    });
    const [editingVehicle, setEditingVehicle] = useState(null);

    const fetchVehicles = async () => {
        try {
            const { data } = await api.get('/vehicles');
            setVehicles(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVehicles();
    }, []);

    const handleEdit = (vehicle) => {
        setEditingVehicle(vehicle);
        setFormData({
            name: vehicle.name,
            licensePlate: vehicle.licensePlate,
            vehicleType: vehicle.vehicleType,
            maxCapacity: vehicle.maxCapacity,
            odometer: vehicle.odometer,
            acquisitionCost: vehicle.acquisitionCost
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to remove this vehicle from the registry?')) {
            try {
                await api.delete(`/vehicles/${id}`);
                fetchVehicles();
            } catch (error) {
                alert('Error deleting vehicle');
            }
        }
    };

    const handleStatusToggle = async (vehicle) => {
        if (!['MANAGER', 'DISPATCHER'].includes(user?.role)) return;

        const statusCycle = ['AVAILABLE', 'ON_TRIP', 'IN_SHOP', 'RETIRED'];
        const currentIndex = statusCycle.indexOf(vehicle.status);
        const nextStatus = statusCycle[(currentIndex + 1) % statusCycle.length];

        try {
            await api.put(`/vehicles/${vehicle.id}/status`, { status: nextStatus });
            fetchVehicles();
        } catch (error) {
            alert('Error updating status');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingVehicle) {
                await api.put(`/vehicles/${editingVehicle.id}`, formData);
            } else {
                await api.post('/vehicles', formData);
            }
            setShowModal(false);
            setEditingVehicle(null);
            setFormData({ name: '', licensePlate: '', vehicleType: 'Truck', maxCapacity: '', odometer: '', acquisitionCost: '' });
            fetchVehicles();
        } catch (error) {
            alert(error.response?.data?.message || 'Error saving vehicle');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800">Vehicle Registry</h2>
                {['MANAGER', 'DISPATCHER'].includes(user?.role) && (
                    <button
                        onClick={() => setShowModal(true)}
                        className="flex items-center bg-slate-900 text-white px-4 py-2 rounded-md hover:bg-black transition"
                    >
                        <Plus className="w-5 h-5 mr-2" /> Add Vehicle
                    </button>
                )}
            </div>

            <div className="bg-white shadow rounded-lg overflow-hidden border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Vehicle</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">License Plate</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Capacity (kg)</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-700 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-slate-700 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                        {loading ? (
                            <tr><td colSpan="6" className="px-6 py-4 text-center">Loading...</td></tr>
                        ) : vehicles.map((v) => (
                            <tr key={v.id} className="hover:bg-slate-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{v.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 font-mono">{v.licensePlate}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{v.vehicleType}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{v.maxCapacity}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                    <StatusPill
                                        status={v.status}
                                        onClick={() => handleStatusToggle(v)}
                                        isClickable={['MANAGER', 'DISPATCHER'].includes(user?.role)}
                                    />
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => handleEdit(v)} className="text-slate-600 hover:text-black mr-4">
                                        <Edit className="w-4 h-4" />
                                    </button>
                                    <button onClick={() => handleDelete(v.id)} className="text-red-600 hover:text-red-900">
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal would normally be a separate component */}
            {showModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 border border-slate-200">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-slate-800 uppercase tracking-tight">
                                {editingVehicle ? 'Edit Vehicle' : 'Add New Vehicle'}
                            </h3>
                            <button onClick={() => { setShowModal(false); setEditingVehicle(null); }} className="text-slate-400 hover:text-black">
                                <XCircle className="w-6 h-6" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input type="text" placeholder="Make/Model (e.g. Ford Transit)" required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full border-slate-200 rounded-md shadow-sm focus:border-slate-500 focus:ring-slate-500 sm:text-sm p-2 bg-slate-50 border" />
                            <input type="text" placeholder="License Plate" required value={formData.licensePlate} onChange={e => setFormData({ ...formData, licensePlate: e.target.value })} className="w-full border-slate-200 rounded-md shadow-sm focus:border-slate-500 focus:ring-slate-500 sm:text-sm p-2 bg-slate-50 border uppercase" />
                            <select value={formData.vehicleType} onChange={e => setFormData({ ...formData, vehicleType: e.target.value })} className="w-full border-slate-200 rounded-md shadow-sm focus:border-slate-500 focus:ring-slate-500 sm:text-sm p-2 bg-slate-50 border">
                                <option>Truck</option>
                                <option>Van</option>
                                <option>Bike</option>
                            </select>
                            <input type="number" placeholder="Max Capacity (kg)" required value={formData.maxCapacity} onChange={e => setFormData({ ...formData, maxCapacity: e.target.value })} className="w-full border-slate-200 rounded-md shadow-sm focus:border-slate-500 focus:ring-slate-500 sm:text-sm p-2 bg-slate-50 border" />
                            <input type="number" placeholder="Current Odometer (km)" required value={formData.odometer} onChange={e => setFormData({ ...formData, odometer: e.target.value })} className="w-full border-slate-200 rounded-md shadow-sm focus:border-slate-500 focus:ring-slate-500 sm:text-sm p-2 bg-slate-50 border" />
                            <input type="number" placeholder="Acquisition Cost (₹)" required value={formData.acquisitionCost} onChange={e => setFormData({ ...formData, acquisitionCost: e.target.value })} className="w-full border-slate-200 rounded-md shadow-sm focus:border-slate-500 focus:ring-slate-500 sm:text-sm p-2 bg-slate-50 border" />

                            <div className="mt-5 sm:mt-6 sm:grid sm:grid-cols-2 sm:gap-3 sm:grid-flow-row-dense">
                                <button type="submit" className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-slate-900 text-base font-medium text-white hover:bg-black sm:col-start-2 sm:text-sm">
                                    Save Vehicle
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

export default Vehicles;
