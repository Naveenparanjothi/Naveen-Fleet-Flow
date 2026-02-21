import { useState } from 'react';
import { Settings as SettingsIcon, Globe, Bell, Shield, Database, Save, CheckCircle } from 'lucide-react';

const Settings = () => {
    const [settings, setSettings] = useState({
        orgName: 'FleetDash Logistics',
        currency: 'INR',
        distanceUnit: 'kilometers',
        notifications: {
            email: true,
            push: false,
            sms: true,
        },
        security: {
            twoFactor: false,
            sessionTimeout: '30',
        },
        autoBackup: true,
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleToggle = (category, field) => {
        if (category) {
            setSettings({
                ...settings,
                [category]: {
                    ...settings[category],
                    [field]: !settings[category][field],
                },
            });
        } else {
            setSettings({ ...settings, [field]: !settings[field] });
        }
    };

    const handleSave = () => {
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            setMessage('Settings saved successfully!');
            setTimeout(() => setMessage(''), 3000);
        }, 1000);
    };

    const SectionHeader = ({ icon: Icon, title }) => (
        <div className="flex items-center space-x-3 mb-6 pb-2 border-b border-slate-200">
            <Icon className="w-5 h-5 text-slate-900" />
            <h2 className="text-sm font-extrabold text-slate-900 uppercase tracking-widest">{title}</h2>
        </div>
    );

    const Toggle = ({ enabled, onClick, label }) => (
        <div className="flex items-center justify-between py-3">
            <span className="text-sm font-medium text-slate-700">{label}</span>
            <button
                onClick={onClick}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${enabled ? 'bg-slate-900' : 'bg-slate-200'}`}
            >
                <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${enabled ? 'translate-x-6' : 'translate-x-1'}`}
                />
            </button>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-extrabold text-slate-900 uppercase tracking-widest">System Settings</h1>
                {message && (
                    <div className="flex items-center text-green-600 bg-green-50 px-4 py-2 rounded-lg border border-green-200">
                        <CheckCircle className="w-5 h-5 mr-2" />
                        {message}
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* General Settings */}
                <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-200 space-y-6">
                    <SectionHeader icon={Globe} title="General Preferences" />

                    <div className="space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">Organization Name</label>
                            <input
                                type="text"
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-500 outline-none transition-all text-sm font-medium text-slate-900"
                                value={settings.orgName}
                                onChange={(e) => setSettings({ ...settings, orgName: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">Currency</label>
                                <select
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-500 outline-none transition-all text-sm font-medium appearance-none text-slate-900"
                                    value={settings.currency}
                                    onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                                >
                                    <option value="USD">USD ($)</option>
                                    <option value="EUR">EUR (€)</option>
                                    <option value="GBP">GBP (£)</option>
                                    <option value="INR">INR (₹)</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-black uppercase tracking-widest mb-2">Distance Unit</label>
                                <select
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-black outline-none transition-all text-sm font-medium appearance-none"
                                    value={settings.distanceUnit}
                                    onChange={(e) => setSettings({ ...settings, distanceUnit: e.target.value })}
                                >
                                    <option value="kilometers">Kilometers (km)</option>
                                    <option value="miles">Miles (mi)</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Notifications */}
                <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-200">
                    <SectionHeader icon={Bell} title="System Notifications" />
                    <div className="divide-y divide-slate-100">
                        <Toggle
                            label="Email Notifications"
                            enabled={settings.notifications.email}
                            onClick={() => handleToggle('notifications', 'email')}
                        />
                        <Toggle
                            label="Push Notifications"
                            enabled={settings.notifications.push}
                            onClick={() => handleToggle('notifications', 'push')}
                        />
                        <Toggle
                            label="SMS Alerts (Critical Only)"
                            enabled={settings.notifications.sms}
                            onClick={() => handleToggle('notifications', 'sms')}
                        />
                    </div>
                </div>

                {/* Security */}
                <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-200">
                    <SectionHeader icon={Shield} title="Security & Access" />
                    <div className="space-y-4">
                        <Toggle
                            label="Two-Factor Authentication"
                            enabled={settings.security.twoFactor}
                            onClick={() => handleToggle('security', 'twoFactor')}
                        />
                        <div>
                            <label className="block text-xs font-bold text-black uppercase tracking-widest mb-2">Session Timeout (minutes)</label>
                            <input
                                type="number"
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-black outline-none transition-all text-sm font-medium"
                                value={settings.security.sessionTimeout}
                                onChange={(e) => setSettings({ ...settings, security: { ...settings.security, sessionTimeout: e.target.value } })}
                            />
                        </div>
                    </div>
                </div>

                {/* Data Management */}
                <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-200">
                    <SectionHeader icon={Database} title="Data Management" />
                    <div className="space-y-6">
                        <Toggle
                            label="Automatic Daily Backups"
                            enabled={settings.autoBackup}
                            onClick={() => handleToggle(null, 'autoBackup')}
                        />
                        <div className="pt-2">
                            <button className="text-xs font-bold text-slate-900 uppercase tracking-widest border border-slate-900 px-4 py-2 rounded hover:bg-slate-900 hover:text-white transition-all">
                                Export System Data (CSV)
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="pt-4 flex justify-end">
                <button
                    onClick={handleSave}
                    disabled={loading}
                    className="px-10 py-4 bg-slate-900 text-white font-extrabold uppercase tracking-widest rounded hover:bg-black transition-all flex items-center shadow-lg disabled:bg-slate-400"
                >
                    {loading ? 'Saving...' : (
                        <>
                            <Save className="w-5 h-5 mr-3" />
                            Update System Configuration
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default Settings;
