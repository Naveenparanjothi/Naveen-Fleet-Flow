import { useState, useEffect } from 'react';
import api from '../services/api';
import { Wrench, Droplet, CheckCircle } from 'lucide-react';

const Maintenance = () => {
    const [vehicles, setVehicles] = useState([]);
    const [mtLogs, setMtLogs] = useState([]);
    const [fuelLogs, setFuelLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    // Forms
    const [mtForm, setMtForm] = useState({ vehicleId: '', serviceType: '', cost: '' });
    const [fuelForm, setFuelForm] = useState({ vehicleId: '', liters: '', cost: '' });

    const fetchData = async () => {
        try {
            setLoading(true);
            const [vRes, mtRes, fRes] = await Promise.all([
                api.get('/vehicles'),
                api.get('/logs/maintenance'),
                api.get('/logs/fuel'),
            ]);
            setVehicles(vRes.data); // All vehicles can need maintenance/fuel
            setMtLogs(mtRes.data);
            setFuelLogs(fRes.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleMtSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/logs/maintenance', mtForm);
            setMtForm({ vehicleId: '', serviceType: '', cost: '' });
            fetchData(); // Refresh Data (Vehicle is now IN_SHOP)
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to add maintenance log');
        }
    };

    const handleFuelSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/logs/fuel', fuelForm);
            setFuelForm({ vehicleId: '', liters: '', cost: '' });
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to add fuel log');
        }
    };

    const markAvailable = async (vehicleId) => {
        try {
            await api.put(`/vehicles/${vehicleId}/status`, { status: 'AVAILABLE' });
            fetchData();
        } catch (err) {
            alert('Failed to update vehicle status');
        }
    };


    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {/* Maintenance Section */}
            <div className="space-y-6">
                <div className="bg-white shadow rounded-lg p-6 border border-slate-200 text-left">
                    <h3 className="text-lg leading-6 font-bold text-slate-900 mb-4 flex items-center uppercase tracking-tight">
                        <Wrench className="w-5 h-5 mr-2 text-slate-900" /> Log Maintenance
                    </h3>
                    <p className="text-xs text-slate-500 mb-4">Logging maintenance automatically sets the vehicle status to IN SHOP.</p>
                    <form onSubmit={handleMtSubmit} className="space-y-4">
                        <select required value={mtForm.vehicleId} onChange={e => setMtForm({ ...mtForm, vehicleId: e.target.value })} className="mt-1 block w-full pl-3 pr-10 py-2 border border-slate-200 rounded-md bg-slate-50 focus:ring-slate-500">
                            <option value="" disabled>Select vehicle</option>
                            {vehicles.map(v => <option key={v.id} value={v.id}>{v.name} ({v.status})</option>)}
                        </select>
                        <input type="text" placeholder="Service Type (e.g. Oil Change, Brake Repair)" required value={mtForm.serviceType} onChange={e => setMtForm({ ...mtForm, serviceType: e.target.value })} className="block w-full border-slate-200 rounded-md p-2 border bg-slate-50 focus:ring-slate-500" />
                        <input type="number" placeholder="Cost (₹)" required value={mtForm.cost} onChange={e => setMtForm({ ...mtForm, cost: e.target.value })} className="block w-full border-slate-200 rounded-md p-2 border bg-slate-50 focus:ring-slate-500" />
                        <button type="submit" className="w-full bg-slate-900 text-white rounded-md py-2 font-bold uppercase tracking-widest hover:bg-black transition shadow-sm">Submit Maintenance</button>
                    </form>
                </div>

                <div className="bg-white shadow rounded-lg p-6 border border-slate-200 h-96 overflow-y-auto">
                    <h4 className="font-extrabold text-slate-900 mb-4 uppercase text-xs tracking-widest border-b border-slate-100 pb-2">Recent Maintenance Logs</h4>
                    <ul className="space-y-3">
                        {mtLogs.map(log => {
                            const v = vehicles.find(veh => veh.id === log.vehicleId);
                            return (
                                <li key={log.id} className="text-sm bg-slate-50 p-3 rounded border border-slate-100 flex justify-between items-center group hover:border-slate-300 transition-colors">
                                    <div>
                                        <p className="font-bold text-slate-900 uppercase tracking-tight text-[10px] mb-1">{log.vehicle?.name}</p>
                                        <p className="text-slate-700 font-medium">{log.serviceType} - ₹{log.cost}</p>
                                        <p className="text-[10px] text-slate-400 font-mono mt-1">{new Date(log.date).toLocaleDateString()}</p>
                                    </div>
                                    {v?.status === 'IN_SHOP' && (
                                        <button onClick={() => markAvailable(v.id)} title="Mark Available" className="text-green-600 hover:text-green-800 opacity-0 group-hover:opacity-100 transition">
                                            <CheckCircle className="w-5 h-5" />
                                        </button>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>

            {/* Fuel Section */}
            <div className="space-y-6">
                <div className="bg-white shadow rounded-lg p-6 border border-slate-200 text-left">
                    <h3 className="text-lg leading-6 font-bold text-slate-900 mb-4 flex items-center uppercase tracking-tight">
                        <Droplet className="w-5 h-5 mr-2 text-slate-900" /> Log Fuel Expense
                    </h3>
                    <form onSubmit={handleFuelSubmit} className="space-y-4">
                        <select required value={fuelForm.vehicleId} onChange={e => setFuelForm({ ...fuelForm, vehicleId: e.target.value })} className="mt-1 block w-full pl-3 pr-10 py-2 border border-slate-200 rounded-md bg-slate-50">
                            <option value="" disabled>Select vehicle</option>
                            {vehicles.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}
                        </select>
                        <div className="grid grid-cols-2 gap-4">
                            <input type="number" placeholder="Liters" required value={fuelForm.liters} onChange={e => setFuelForm({ ...fuelForm, liters: e.target.value })} className="block w-full border-slate-200 rounded-md p-2 border bg-slate-50" />
                            <input type="number" placeholder="Cost (₹)" required value={fuelForm.cost} onChange={e => setFuelForm({ ...fuelForm, cost: e.target.value })} className="block w-full border-slate-200 rounded-md p-2 border bg-slate-50" />
                        </div>
                        <button type="submit" className="w-full bg-slate-900 text-white rounded-md py-2 font-bold uppercase tracking-widest hover:bg-black transition shadow-sm">Submit Fuel Log</button>
                    </form>
                </div>

                <div className="bg-white shadow rounded-lg p-6 border border-slate-200 h-96 overflow-y-auto">
                    <h4 className="font-extrabold text-slate-900 mb-4 uppercase text-xs tracking-widest border-b border-slate-100 pb-2">Recent Fuel Logs</h4>
                    <ul className="space-y-3">
                        {fuelLogs.map(log => (
                            <li key={log.id} className="text-sm bg-slate-50 p-3 rounded border flex justify-between items-center text-left border-slate-100 hover:border-slate-300 transition-colors cursor-default">
                                <div>
                                    <p className="font-bold text-slate-900 uppercase tracking-tight text-[10px] mb-1">{log.vehicle?.name}</p>
                                    <p className="text-slate-700 font-medium">{log.liters}L for ₹{log.cost}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] text-slate-400 font-mono italic">{new Date(log.date).toLocaleDateString()}</p>
                                    <p className="text-xs font-bold text-slate-600">₹{(log.cost / (log.liters || 1)).toFixed(2)} / L</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default Maintenance;
