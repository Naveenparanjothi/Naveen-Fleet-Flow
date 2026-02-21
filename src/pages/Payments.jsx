import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { CreditCard, Landmark, Plus, History, ChevronRight, CheckCircle, ShieldCheck, X, Save } from 'lucide-react';

const Payments = () => {
    const { user, setUser } = useAuth();
    const [activeTab, setActiveTab] = useState('methods');
    const [methods, setMethods] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const [editingMethod, setEditingMethod] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newMethod, setNewMethod] = useState({ type: 'Visa', last4: '', expiry: '', bank: '', upiId: '', default: false });

    useEffect(() => {
        if (user?.paymentOption) {
            try {
                const parsed = JSON.parse(user.paymentOption);
                setMethods(Array.isArray(parsed) ? parsed : []);
            } catch (e) {
                console.error("Failed to parse payment options", e);
                setMethods([]);
            }
        } else {
            // Default mock data if none exists
            setMethods([
                { id: 1, type: 'Visa', last4: '4242', expiry: '12/26', default: true },
                { id: 2, type: 'Mastercard', last4: '8888', expiry: '09/25', default: false },
            ]);
        }
    }, [user]);

    const persistMethods = async (updatedMethods) => {
        setLoading(true);
        setMessage('');
        try {
            const profileData = {
                name: user.name,
                imageUrl: user.imageUrl,
                phone: user.phone,
                address: user.address,
                paymentOption: JSON.stringify(updatedMethods)
            };
            const { data } = await api.put('/auth/profile', profileData);
            setUser(data);
            setMessage('Payment methods updated!');
            setTimeout(() => setMessage(''), 3000);
            return true;
        } catch (error) {
            console.error('Update failed', error);
            setMessage('Failed to save changes.');
            return false;
        } finally {
            setLoading(false);
        }
    };

    const [transactions] = useState([
        { id: 'TX-9901', date: '2026-02-18', amount: '₹450.00', status: 'Paid', desc: 'Fuel Surcharge - Trip #402' },
        { id: 'TX-9902', date: '2026-02-15', amount: '₹1,200.00', status: 'Paid', desc: 'Monthly Fleet Maintenance Fee' },
        { id: 'TX-9903', date: '2026-02-10', amount: '₹85.00', status: 'Processing', desc: 'Driver Toll Reimbursement' },
    ]);

    const handleEditClick = (method) => {
        setEditingMethod({ ...method });
        setIsEditModalOpen(true);
    };

    const handleUpdateMethod = async (e) => {
        e.preventDefault();
        const updatedMethods = methods.map(m => m.id === editingMethod.id ? editingMethod : m);
        const success = await persistMethods(updatedMethods);
        if (success) {
            setIsEditModalOpen(false);
            setEditingMethod(null);
        }
    };

    const handleDeleteMethod = async (id) => {
        if (window.confirm('Are you sure you want to remove this payment method?')) {
            const updatedMethods = methods.filter(m => m.id !== id);
            const success = await persistMethods(updatedMethods);
            if (success) {
                setIsEditModalOpen(false);
                setEditingMethod(null);
            }
        }
    };

    const handleAddMethod = async (e) => {
        e.preventDefault();
        const methodToAdd = { ...newMethod, id: Date.now() };
        const updatedMethods = [...methods, methodToAdd];
        // Ensure only one default
        if (methodToAdd.default) {
            updatedMethods.forEach(m => { if (m.id !== methodToAdd.id) m.default = false; });
        }
        const success = await persistMethods(updatedMethods);
        if (success) {
            setIsAddModalOpen(false);
            setNewMethod({ type: 'Visa', last4: '', expiry: '', bank: '', upiId: '', default: false });
        }
    };

    const StatusBadge = ({ status }) => (
        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
            }`}>
            {status}
        </span>
    );

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2">
                    <h1 className="text-3xl font-extrabold text-slate-950 uppercase tracking-widest italic">Payments & Billing</h1>
                    <div className="flex items-center gap-4">
                        <p className="text-slate-500 font-medium">Securely manage your fleet payment methods and billing history.</p>
                        {message && (
                            <span className="flex items-center text-green-600 bg-green-50 px-3 py-1 rounded-full text-[10px] font-bold border border-green-100 animate-in fade-in zoom-in-90 animate-out fade-out slide-out-to-top-2 fill-mode-both">
                                <CheckCircle className="w-3 h-3 mr-1" /> {message}
                            </span>
                        )}
                    </div>
                </div>
                <div className="flex bg-slate-100 p-1 rounded-lg">
                    <button
                        onClick={() => setActiveTab('methods')}
                        className={`px-6 py-2 rounded-md text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'methods' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-700 hover:text-black'}`}
                    >
                        Payment Methods
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`px-6 py-2 rounded-md text-xs font-bold uppercase tracking-widest transition-all ${activeTab === 'history' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-700 hover:text-black'}`}
                    >
                        History
                    </button>
                </div>
            </div>

            {activeTab === 'methods' ? (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {methods.map((method) => (
                            <div key={method.id} className="bg-white border-2 border-slate-900 p-6 rounded-2xl shadow-sm relative group hover:shadow-xl transition-all h-48 flex flex-col justify-between">
                                <div className="flex justify-between items-start">
                                    <div className="w-12 h-12 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-100">
                                        {method.type === 'Bank Account' ? <Landmark className="w-6 h-6 text-slate-900" /> : <CreditCard className="w-6 h-6 text-slate-900" />}
                                    </div>
                                    {method.default && (
                                        <span className="bg-slate-900 text-white text-[8px] font-black uppercase px-2 py-1 rounded italic tracking-widest">Default</span>
                                    )}
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                        {method.type === 'Bank Account' ? method.bank : (method.type === 'UPI' ? 'UPI ID' : method.type)}
                                    </p>
                                    <p className="text-xl font-black mt-1 text-slate-900">
                                        {method.type === 'UPI' ? method.upiId : `•••• ${method.last4}`}
                                    </p>
                                </div>
                                <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{method.expiry ? `Expires ${method.expiry}` : 'Verified Account'}</span>
                                    <button
                                        onClick={() => handleEditClick(method)}
                                        className="text-[10px] font-bold text-slate-900 uppercase border-b border-slate-900"
                                    >
                                        Edit
                                    </button>
                                </div>
                            </div>
                        ))}
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="bg-slate-50 border-2 border-dashed border-slate-200 p-6 rounded-2xl flex flex-col items-center justify-center space-y-3 hover:border-black hover:bg-slate-100 transition-all h-48 group"
                        >
                            <Plus className="w-8 h-8 text-slate-400 group-hover:text-black transition-colors" />
                            <span className="text-xs font-bold text-slate-400 group-hover:text-black uppercase tracking-widest">Add New Method</span>
                        </button>
                    </div>

                    <div className="bg-slate-900 text-white p-8 rounded-2xl flex items-center justify-between shadow-2xl">
                        <div className="flex items-center space-x-6">
                            <div className="w-14 h-14 bg-white/10 rounded-full flex items-center justify-center">
                                <ShieldCheck className="w-8 h-8 text-white" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold italic tracking-tight uppercase">Security & Encryption</h3>
                                <p className="text-xs text-slate-300 opacity-80 max-w-md mt-1 font-medium">
                                    Your payment information is stored using bank-level AES-256 encryption. We never store CVV codes on our servers.
                                </p>
                            </div>
                        </div>
                        <button className="hidden md:block px-6 py-3 border border-white/20 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-all">Review Protocols</button>
                    </div>
                </div>
            ) : (
                <div className="bg-white border-2 border-slate-900 rounded-2xl overflow-hidden shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b-2 border-slate-900">
                                <tr>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">Transaction ID</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">Date</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">Description</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">Amount</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">Status</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-[0.2em] text-slate-900">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {transactions.map((tx) => (
                                    <tr key={tx.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 font-mono text-xs font-bold">{tx.id}</td>
                                        <td className="px-6 py-4 text-xs font-medium text-slate-500">{tx.date}</td>
                                        <td className="px-6 py-4 text-xs font-bold text-black">{tx.desc}</td>
                                        <td className="px-6 py-4 text-xs font-black">{tx.amount}</td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={tx.status} />
                                        </td>
                                        <td className="px-6 py-4">
                                            <button className="p-2 hover:bg-slate-200 rounded-lg transition-colors">
                                                <ChevronRight className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Edit Modal */}
            {isEditModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl border-2 border-black shadow-2xl max-w-md w-full p-8 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-xl font-black uppercase italic tracking-tighter">Edit Payment Method</h3>
                            <button onClick={() => { setIsEditModalOpen(false); setEditingMethod(null); }} className="p-2 hover:bg-slate-100 rounded-full">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateMethod} className="space-y-6">
                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Set as Primary</span>
                                <button
                                    type="button"
                                    onClick={() => setEditingMethod({ ...editingMethod, default: !editingMethod.default })}
                                    className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors focus:outline-none ${editingMethod.default ? 'bg-black' : 'bg-slate-200'}`}
                                >
                                    <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${editingMethod.default ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>
                            {editingMethod.type === 'UPI' ? (
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">UPI ID</label>
                                    <input
                                        type="text"
                                        required
                                        value={editingMethod.upiId}
                                        onChange={e => setEditingMethod({ ...editingMethod, upiId: e.target.value })}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold focus:border-black outline-none transition-all"
                                    />
                                </div>
                            ) : editingMethod.type === 'Bank Account' ? (
                                <>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Bank Name</label>
                                        <input
                                            type="text"
                                            required
                                            value={editingMethod.bank}
                                            onChange={e => setEditingMethod({ ...editingMethod, bank: e.target.value })}
                                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold focus:border-black outline-none transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Account Number (Last 4)</label>
                                        <input
                                            type="text"
                                            required
                                            value={editingMethod.last4}
                                            onChange={e => setEditingMethod({ ...editingMethod, last4: e.target.value })}
                                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold focus:border-black outline-none transition-all"
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Card Number (Last 4)</label>
                                        <input
                                            type="text"
                                            required
                                            value={editingMethod.last4}
                                            onChange={e => setEditingMethod({ ...editingMethod, last4: e.target.value })}
                                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold focus:border-black outline-none transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Expiry Date</label>
                                        <input
                                            type="text"
                                            placeholder="MM/YY"
                                            required
                                            value={editingMethod.expiry}
                                            onChange={e => setEditingMethod({ ...editingMethod, expiry: e.target.value })}
                                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold focus:border-black outline-none transition-all"
                                        />
                                    </div>
                                </>
                            )}

                            <div className="pt-4 space-y-3">
                                <button
                                    type="submit"
                                    className="w-full bg-black text-white font-black uppercase tracking-widest py-4 rounded-xl hover:bg-slate-800 shadow-lg active:scale-95 transition-all"
                                >
                                    Save Changes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDeleteMethod(editingMethod.id)}
                                    className="w-full bg-white text-red-600 border-2 border-red-50 text-[10px] font-black uppercase tracking-widest py-3 rounded-xl hover:bg-red-50 transition-all"
                                >
                                    Remove Method
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Add Modal */}
            {isAddModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl border-2 border-black shadow-2xl max-w-md w-full p-8 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-xl font-black uppercase italic tracking-tighter">Add Payment Method</h3>
                            <button onClick={() => setIsAddModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleAddMethod} className="space-y-6">
                            <div className="space-y-2">
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Method Type</label>
                                <div className="grid grid-cols-2 gap-2">
                                    {['Visa', 'Mastercard', 'UPI', 'Bank Account'].map(type => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => setNewMethod({ ...newMethod, type })}
                                            className={`py-2 text-[10px] font-bold uppercase rounded-lg border-2 transition-all ${newMethod.type === type ? 'border-black bg-black text-white' : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'}`}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {newMethod.type === 'UPI' ? (
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">UPI ID</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="yourname@upi"
                                        value={newMethod.upiId}
                                        onChange={e => setNewMethod({ ...newMethod, upiId: e.target.value })}
                                        className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold focus:border-black outline-none transition-all"
                                    />
                                </div>
                            ) : newMethod.type === 'Bank Account' ? (
                                <>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Bank Name</label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="HDFC Bank, etc."
                                            value={newMethod.bank}
                                            onChange={e => setNewMethod({ ...newMethod, bank: e.target.value })}
                                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold focus:border-black outline-none transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Account Number (Last 4)</label>
                                        <input
                                            type="text"
                                            required
                                            maxLength="4"
                                            placeholder="XXXX"
                                            value={newMethod.last4}
                                            onChange={e => setNewMethod({ ...newMethod, last4: e.target.value })}
                                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold focus:border-black outline-none transition-all"
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Card Number (Last 4)</label>
                                        <input
                                            type="text"
                                            required
                                            maxLength="4"
                                            placeholder="XXXX"
                                            value={newMethod.last4}
                                            onChange={e => setNewMethod({ ...newMethod, last4: e.target.value })}
                                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold focus:border-black outline-none transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400">Expiry Date</label>
                                        <input
                                            type="text"
                                            placeholder="MM/YY"
                                            required
                                            value={newMethod.expiry}
                                            onChange={e => setNewMethod({ ...newMethod, expiry: e.target.value })}
                                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-3 font-bold focus:border-black outline-none transition-all"
                                        />
                                    </div>
                                </>
                            )}

                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Set as Primary</span>
                                <button
                                    type="button"
                                    onClick={() => setNewMethod({ ...newMethod, default: !newMethod.default })}
                                    className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors focus:outline-none ${newMethod.default ? 'bg-black' : 'bg-slate-200'}`}
                                >
                                    <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${newMethod.default ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </div>

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-black text-white font-black uppercase tracking-widest py-4 rounded-xl hover:bg-slate-800 shadow-lg active:scale-95 transition-all disabled:bg-slate-400"
                                >
                                    {loading ? 'Saving...' : 'Add Method'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Payments;
