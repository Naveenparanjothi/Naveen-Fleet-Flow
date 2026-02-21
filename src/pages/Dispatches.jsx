import { useState, useEffect } from 'react';
import api from '../services/api';
import { Send, CheckCircle, Package, Truck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const TripStatusPill = ({ status }) => {
    const styles = {
        DRAFT: 'bg-slate-100 text-slate-800 border-slate-200',
        DISPATCHED: 'bg-slate-900 text-white border-slate-900',
        COMPLETED: 'bg-green-100 text-green-800 border-green-200',
        CANCELLED: 'bg-red-100 text-red-800 border-red-200',
    };

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}>
            {status}
        </span>
    );
};

const Dispatches = () => {
    const [trips, setTrips] = useState([]);
    const [vehicles, setVehicles] = useState([]);
    const [drivers, setDrivers] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        vehicleId: '', driverId: '', cargoWeight: ''
    });
    const [error, setError] = useState('');

    const fetchData = async () => {
        try {
            setLoading(true);
            const [tripsRes, vehiclesRes, driversRes] = await Promise.all([
                api.get('/trips'),
                api.get('/vehicles'),
                api.get('/drivers')
            ]);
            setTrips(tripsRes.data);
            setVehicles(vehiclesRes.data.filter(v => v.status === 'AVAILABLE'));
            setDrivers(driversRes.data.filter(d => d.status === 'ON_DUTY'));
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleDispatch = async (e) => {
        e.preventDefault();
        setError('');
        try {
            await api.post('/trips', formData);
            setFormData({ vehicleId: '', driverId: '', cargoWeight: '' });
            fetchData(); // Refresh all lists since vehicles/drivers status changed
        } catch (error) {
            setError(error.response?.data?.message || 'Dispatch failed');
        }
    };

    const updateStatus = async (tripId, status) => {
        try {
            await api.put(`/trips/${tripId}/status`, { status });
            fetchData();
        } catch (error) {
            alert('Failed to update trip status');
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Dispatch Form Section - 1 column */}
            <div className="lg:col-span-1">
                <div className="bg-white shadow rounded-lg px-4 py-5 sm:p-6 border border-slate-200">
                    <h3 className="text-lg leading-6 font-bold text-slate-900 mb-4 flex items-center uppercase tracking-tight">
                        <Send className="w-5 h-5 mr-2 text-slate-900" /> New Dispatch
                    </h3>

                    <form onSubmit={handleDispatch} className="space-y-4">
                        {error && (
                            <div className="bg-red-50 text-red-700 p-3 text-sm rounded border border-red-200">
                                {error}
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-1 flex items-center">
                                <Truck className="inline w-3 h-3 mr-1" /> Available Vehicle
                            </label>
                            <select required value={formData.vehicleId} onChange={e => setFormData({ ...formData, vehicleId: e.target.value })} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-200 focus:outline-none focus:ring-slate-500 focus:border-slate-500 sm:text-sm rounded-md border bg-slate-50">
                                <option value="" disabled>Select a vehicle</option>
                                {vehicles.map(v => (
                                    <option key={v.id} value={v.id}>{v.name} ({v.maxCapacity}kg)</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-1 flex items-center">
                                <User className="inline w-3 h-3 mr-1" /> On-Duty Driver
                            </label>
                            <select required value={formData.driverId} onChange={e => setFormData({ ...formData, driverId: e.target.value })} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-slate-200 focus:outline-none focus:ring-slate-500 focus:border-slate-500 sm:text-sm rounded-md border bg-slate-50">
                                <option value="" disabled>Select a driver</option>
                                {drivers.map(d => (
                                    <option key={d.id} value={d.id}>{d.name} ({d.licenseCategory})</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-1 flex items-center">
                                <Package className="inline w-3 h-3 mr-1" /> Cargo Weight (kg)
                            </label>
                            <input type="number" required value={formData.cargoWeight} onChange={e => setFormData({ ...formData, cargoWeight: e.target.value })} className="mt-1 focus:ring-slate-500 focus:border-slate-500 block w-full shadow-sm sm:text-sm border-slate-200 rounded-md py-2 px-3 border bg-slate-50" />
                        </div>

                        <button type="submit" className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-bold uppercase tracking-widest text-white bg-slate-900 hover:bg-black focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 transition">
                            Dispatch Trip
                        </button>
                    </form>
                </div>
            </div>

            {/* Active Trips Section - 2 columns */}
            <div className="lg:col-span-2">
                <div className="bg-white shadow rounded-lg overflow-hidden border border-slate-200 flex flex-col h-full">
                    <div className="px-4 py-5 border-b border-slate-200 sm:px-6">
                        <h3 className="text-lg leading-6 font-extrabold text-slate-900 uppercase tracking-widest">Active & Recent Trips</h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50">
                        {loading ? (
                            <p>Loading trips...</p>
                        ) : trips.length === 0 ? (
                            <p className="text-slate-500 text-center py-8">No trips found.</p>
                        ) : (
                            <div className="space-y-4">
                                {trips.map(trip => (
                                    <div key={trip.id} className="bg-white border text-left border-slate-200 rounded-lg p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between hover:border-slate-900 transition-colors cursor-default">
                                        <div className="mb-4 sm:mb-0">
                                            <div className="flex items-center space-x-2 text-sm text-slate-500 mb-1 font-medium">
                                                <span className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded text-slate-900">TRP-{trip.id.toString().padStart(4, '0')}</span>
                                                <span>•</span>
                                                <span>{new Date(trip.createdAt).toLocaleString()}</span>
                                                <span>•</span>
                                                <TripStatusPill status={trip.status} />
                                            </div>
                                            <p className="font-semibold text-slate-800">
                                                {trip.vehicle?.name} <span className="text-slate-400 font-normal">driven by</span> {trip.driver?.name}
                                            </p>
                                            <p className="text-xs text-slate-500 mt-1">Cargo: {trip.cargoWeight} kg</p>
                                        </div>

                                        {trip.status === 'DISPATCHED' && (
                                            <div className="flex space-x-2 shrink-0">
                                                <button onClick={() => updateStatus(trip.id, 'COMPLETED')} className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded shadow-sm text-white bg-green-600 hover:bg-green-700">
                                                    <CheckCircle className="w-4 h-4 mr-1" /> Complete
                                                </button>
                                                <button onClick={() => updateStatus(trip.id, 'CANCELLED')} className="inline-flex items-center px-3 py-1.5 border border-slate-300 text-xs font-medium rounded shadow-sm text-slate-700 bg-white hover:bg-slate-50">
                                                    Cancel
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dispatches;
