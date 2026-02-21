import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { User, Mail, Phone, MapPin, CreditCard, Save, Camera, CheckCircle } from 'lucide-react';

const Profile = () => {
    const { user, setUser } = useAuth();
    const [formData, setFormData] = useState({
        name: user?.name || '',
        imageUrl: user?.imageUrl || '',
        phone: user?.phone || '',
        address: user?.address || '',
        paymentOption: user?.paymentOption || '',
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (user) {
            setFormData({
                name: user.name || '',
                imageUrl: user.imageUrl || '',
                phone: user.phone || '',
                address: user.address || '',
                paymentOption: user.paymentOption || '',
            });
        }
    }, [user]);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const uploadData = new FormData();
        uploadData.append('profile-photo', file);

        setLoading(true);
        setMessage('');
        try {
            const { data } = await api.post('/auth/upload-photo', uploadData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setFormData({ ...formData, imageUrl: data.imageUrl });
            setMessage('Photo uploaded successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error('Upload failed', error);
            setMessage('Failed to upload photo.');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        try {
            const { data } = await api.put('/auth/profile', formData);
            setUser(data);
            setMessage('Profile updated successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error('Update failed', error);
            setMessage('Failed to update profile.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-3xl font-extrabold text-slate-900 uppercase tracking-widest">User Profile</h1>
                {message && (
                    <div className="flex items-center text-green-600 bg-green-50 px-4 py-2 rounded-lg border border-green-200">
                        <CheckCircle className="w-5 h-5 mr-2" />
                        {message}
                    </div>
                )}
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Avatar Section */}
                <div className="md:col-span-1 space-y-4">
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 flex flex-col items-center">
                        <div className="relative w-full">
                            <div className="w-32 h-32 mx-auto rounded-full bg-slate-50 flex items-center justify-center overflow-hidden border-2 border-slate-900">
                                {formData.imageUrl ? (
                                    <img
                                        src={formData.imageUrl}
                                        alt="Profile Preview"
                                        className="w-full h-full object-cover"
                                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }}
                                    />
                                ) : null}
                                <User className={`w-16 h-16 text-slate-400 ${formData.imageUrl ? 'hidden' : 'block'}`} />
                            </div>
                            <div className="mt-6 space-y-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-black uppercase tracking-widest text-center mb-2">Profile Photo</label>
                                    <input
                                        type="file"
                                        id="photo-upload"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleFileChange}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => document.getElementById('photo-upload').click()}
                                        className="w-full py-2 bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest rounded hover:bg-black transition-all flex items-center justify-center"
                                    >
                                        <Camera className="w-3 h-3 mr-2" />
                                        Upload from THIS PC
                                    </button>
                                </div>

                                <div className="relative">
                                    <p className="text-[9px] font-bold text-slate-400 text-center uppercase tracking-tighter mb-2">Or Use Image URL</p>
                                    <input
                                        type="text"
                                        className="w-full pl-4 pr-4 py-2 bg-slate-50 border border-slate-200 rounded focus:ring-1 focus:ring-slate-500 outline-none text-xs font-medium transition-all"
                                        value={formData.imageUrl}
                                        onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                                        placeholder="Paste image link here..."
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="mt-6 text-center">
                            <h3 className="text-xl font-bold text-black">{user?.name}</h3>
                            <p className="text-slate-500 font-medium uppercase tracking-wider text-xs">{user?.role}</p>
                        </div>
                    </div>

                    <div className="bg-slate-900 text-white p-6 rounded-lg shadow-md border border-black">
                        <h4 className="font-bold uppercase tracking-widest text-xs border-b border-white/20 pb-2 mb-4 text-slate-100">Account Stats</h4>
                        <div className="space-y-3">
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400">Account ID</span>
                                <span className="font-mono">#{user?._id || user?.id}</span>
                            </div>
                            <div className="flex justify-between text-xs">
                                <span className="text-slate-400">Active Since</span>
                                <span>Feb 2026</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Details Section */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white p-8 rounded-lg shadow-sm border border-slate-200 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">Display Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-900" />
                                    <input
                                        type="text"
                                        className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-slate-500 outline-none transition-all text-sm font-medium text-slate-900"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-black uppercase tracking-widest mb-2">Email Address</label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        type="email"
                                        className="w-full pl-10 pr-4 py-3 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 text-sm font-medium cursor-not-allowed"
                                        value={user?.email}
                                        disabled
                                    />
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-black uppercase tracking-widest mb-2">Mobile Number</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition-all text-sm font-medium"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    placeholder="+1 (555) 000-0000"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-black uppercase tracking-widest mb-2">Office Address / Residential</label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-4 w-4 h-4 text-slate-400" />
                                <textarea
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition-all text-sm font-medium h-24 resize-none"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    placeholder="Full street address..."
                                />
                            </div>
                        </div>

                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full md:w-auto px-8 py-3 bg-slate-900 text-white font-extrabold uppercase tracking-widest rounded hover:bg-black transition-all flex items-center justify-center disabled:bg-slate-400"
                            >
                                {loading ? 'Saving Changes...' : (
                                    <>
                                        <Save className="w-5 h-5 mr-3" />
                                        Save Profile Details
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default Profile;
