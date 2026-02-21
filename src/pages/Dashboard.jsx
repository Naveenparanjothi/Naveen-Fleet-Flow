import { useState, useEffect } from 'react';
import api from '../services/api';
import { Truck, AlertTriangle, Activity, Map } from 'lucide-react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    Filler
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    ArcElement,
    Filler
);

const DashboardCard = ({ title, value, icon, inverted }) => (
    <div className={`rounded-lg shadow border border-slate-200 p-6 flex items-center ${inverted ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}`}>
        <div className={`p-4 rounded-full mr-4 ${inverted ? 'bg-white text-slate-900' : 'bg-slate-900 text-white'}`}>
            {icon}
        </div>
        <div>
            <p className={`text-xs font-bold uppercase tracking-wider ${inverted ? 'text-slate-400' : 'text-slate-500'}`}>{title}</p>
            <p className={`text-3xl font-black italic tracking-tighter ${inverted ? 'text-white' : 'text-slate-900'}`}>{value}</p>
        </div>
    </div>
);

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/analytics/dashboard');
                setStats(data);
            } catch (error) {
                console.error('Failed to fetch stats', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-64 text-slate-500 font-medium">
            <Activity className="animate-spin mr-2" /> Loading Command Center...
        </div>
    );
    if (!stats) return <div className="p-4 text-red-500 bg-red-50 rounded border border-red-200">Failed to load system stats. Please check backend connection.</div>;

    const lineData = {
        labels: stats.monthlyTrips?.map(m => m.month) || [],
        datasets: [
            {
                data: stats.monthlyTrips?.map(m => m.count) || [],
                borderColor: '#020617',
                backgroundColor: 'rgba(2, 6, 23, 0.05)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#020617',
            },
            {
                label: 'On Trip',
                data: stats.monthlyOnTrip || [],
                borderColor: '#475569',
                backgroundColor: 'transparent',
                borderDash: [5, 5],
                tension: 0.4,
                pointBackgroundColor: '#475569',
            },
            {
                label: 'In Shop',
                data: stats.monthlyInShop || [],
                borderColor: '#94a3b8',
                backgroundColor: 'transparent',
                tension: 0.4,
                pointBackgroundColor: '#94a3b8',
            },
            {
                label: 'Available',
                data: stats.monthlyAvailable || [],
                borderColor: '#cbd5e1',
                backgroundColor: 'transparent',
                borderDash: [2, 2],
                tension: 0.4,
                pointBackgroundColor: '#cbd5e1',
            },
        ],
    };

    const doughnutData = {
        labels: stats.vehicleStatusDistribution?.labels || [],
        datasets: [
            {
                data: stats.vehicleStatusDistribution?.data || [],
                backgroundColor: ['#020617', '#475569', '#94a3b8', '#cbd5e1'],
                borderWidth: 1,
            },
        ],
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <DashboardCard
                    title="Active Fleet"
                    value={stats.activeFleet}
                    icon={<Truck className="w-8 h-8" />}
                    inverted={true}
                />
                <DashboardCard
                    title="Maintenance Alerts"
                    value={stats.inShop}
                    icon={<AlertTriangle className="w-8 h-8" />}
                    inverted={false}
                />
                <DashboardCard
                    title="Utilization Rate"
                    value="73%"
                    icon={<Activity className="w-8 h-8" />}
                    inverted={true}
                />
                <DashboardCard
                    title="Total Vehicles"
                    value={stats.totalVehicles}
                    icon={<Map className="w-8 h-8" />}
                    inverted={false}
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-lg shadow border border-slate-200 p-6">
                    <h2 className="text-lg font-extrabold text-slate-900 uppercase tracking-widest mb-6">Vehicle On Board</h2>
                    <div className="h-80">
                        <Line
                            data={lineData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: {
                                    legend: {
                                        display: true,
                                        position: 'top',
                                        align: 'end',
                                        labels: {
                                            usePointStyle: true,
                                            boxWidth: 6,
                                            font: { size: 10, weight: 'bold' }
                                        }
                                    }
                                },
                                scales: {
                                    y: { beginAtZero: true, grid: { color: '#f1f1f1' } },
                                    x: { grid: { display: false } }
                                }
                            }}
                        />
                    </div>
                </div>

                <div className="bg-white rounded-lg shadow border border-slate-200 p-6">
                    <h2 className="text-lg font-extrabold text-slate-900 uppercase tracking-widest mb-6">Fleet Distribution</h2>
                    <div className="h-80 flex items-center justify-center">
                        <Doughnut
                            data={doughnutData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                plugins: { legend: { position: 'bottom' } }
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
