import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Truck, Users, Send, Wrench, Settings as SettingsIcon, LifeBuoy, Heart, Gift, CreditCard, LogOut } from 'lucide-react';

const DashboardLayout = () => {
    const { user, logout } = useAuth();
    const location = useLocation();

    if (!user) return <Navigate to="/login" />;

    let navigation = [
        { name: 'Command Center', href: '/', icon: LayoutDashboard },
        { name: 'Vehicle Registry', href: '/vehicles', icon: Truck },
        { name: 'Drivers', href: '/drivers', icon: Users },
        { name: 'System Settings', href: '/settings', icon: SettingsIcon },
    ];

    if (['MANAGER', 'DISPATCHER'].includes(user.role)) {
        navigation.push({ name: 'Trip Dispatch', href: '/dispatch', icon: Send });
        navigation.push({ name: 'Maintenance Logs', href: '/maintenance', icon: Wrench });
    }

    navigation.push({ name: 'Customer Care', href: '/customer-care', icon: LifeBuoy });
    navigation.push({ name: 'Feedback', href: '/feedback', icon: Heart });
    navigation.push({ name: 'Refer & Earn', href: '/refer-and-earn', icon: Gift });
    navigation.push({ name: 'Payments', href: '/payments', icon: CreditCard });

    // TODO: Add Financials Analytics route for Analyst & Manager

    return (
        <div className="flex h-screen bg-slate-50">
            {/* Sidebar */}
            <div className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
                <div className="flex items-center justify-center h-16 bg-black border-b border-white/10">
                    <Truck className="w-6 h-6 text-white mr-3" />
                    <span className="text-white font-bold text-lg tracking-widest uppercase">FleetDash</span>
                </div>

                <div className="flex-1 overflow-y-auto py-4">
                    <nav className="px-2 space-y-1">
                        {navigation.map((item) => {
                            const active = location.pathname === item.href;
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.name}
                                    to={item.href}
                                    className={`group flex items-center px-4 py-3 text-sm font-medium transition-all border-l-4 ${active
                                        ? 'bg-white/10 text-white border-white'
                                        : 'text-slate-400 hover:bg-white/5 hover:text-white border-transparent'
                                        }`}
                                >
                                    <Icon className={`mr-3 flex-shrink-0 h-5 w-5 ${active ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`} aria-hidden="true" />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="p-4 border-t border-slate-800">
                    <Link to="/profile" className="flex items-center mb-4 group cursor-pointer">
                        <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center text-black font-bold overflow-hidden border border-white/20">
                            {user.imageUrl ? (
                                <img
                                    src={user.imageUrl}
                                    alt="Avatar"
                                    className="w-full h-full object-cover"
                                    onError={(e) => { e.target.onerror = null; e.target.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.name); }}
                                />
                            ) : (
                                user.name?.charAt(0) || 'U'
                            )}
                        </div>
                        <div className="ml-3">
                            <p className="text-sm font-medium text-white group-hover:underline">{user.name}</p>
                            <p className="text-xs font-medium text-slate-400">{user.role}</p>
                        </div>
                    </Link>
                    <button
                        onClick={logout}
                        className="flex items-center w-full px-4 py-2 text-sm text-slate-400 hover:bg-white/10 hover:text-white rounded-md transition-colors"
                    >
                        <LogOut className="mr-3 h-5 w-5" />
                        Logout
                    </button>
                </div>
            </div>

            {/* Main content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="bg-white border-b border-slate-200 h-16 flex justify-between items-center px-6">
                    <h1 className="text-xl font-extrabold text-black uppercase tracking-wide">
                        {navigation.find(n => n.href === location.pathname)?.name || 'Dashboard'}
                    </h1>
                    <div className="flex items-center space-x-4">
                        <span className="px-3 py-1 bg-black text-white rounded-full text-xs font-bold tracking-widest">
                            {user.role} MODE
                        </span>
                        <Link to="/profile" className="w-8 h-8 rounded-full border border-slate-200 overflow-hidden bg-slate-100 flex items-center justify-center hover:opacity-80 transition-opacity">
                            {user.imageUrl ? (
                                <img
                                    src={user.imageUrl}
                                    alt="User"
                                    className="w-full h-full object-cover"
                                    onError={(e) => { e.target.onerror = null; e.target.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.name); }}
                                />
                            ) : (
                                <User className="w-4 h-4 text-slate-400" />
                            )}
                        </Link>
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto bg-slate-50 p-6">
                    <div className="max-w-7xl mx-auto">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
