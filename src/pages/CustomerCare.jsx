import { useState } from 'react';
import { Phone, Mail, MessageSquare, Send, HelpCircle, ChevronDown, CheckCircle } from 'lucide-react';

const CustomerCare = () => {
    const [formData, setFormData] = useState({
        subject: '',
        message: '',
        priority: 'Normal'
    });
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [openFaq, setOpenFaq] = useState(null);

    const faqs = [
        {
            question: "How do I update my vehicle's current status?",
            answer: "Go to the Vehicle Registry, click 'Edit' on the specific vehicle, and select the new status from the dropdown menu."
        },
        {
            question: "Can I assign multiple drivers to a single trip?",
            answer: "Currently, our system supports one primary driver per trip for accountability and tracking purposes."
        },
        {
            question: "How do I export my maintenance logs?",
            answer: "In the Maintenance Logs section, you can use the 'Export' button to download a CSV report of all maintenance activities."
        }
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            setSubmitted(true);
            setFormData({ subject: '', message: '', priority: 'Normal' });
            setTimeout(() => setSubmitted(false), 5000);
        }, 1500);
    };

    return (
        <div className="max-w-6xl mx-auto space-y-8">
            <div className="flex flex-col space-y-2">
                <h1 className="text-3xl font-extrabold text-black uppercase tracking-widest">Customer Care</h1>
                <p className="text-slate-500 font-medium">How can we help you manage your fleet better today?</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Contact Cards */}
                <div className="space-y-6">
                    <div className="bg-black text-white p-8 rounded-lg shadow-xl">
                        <h2 className="text-sm font-bold uppercase tracking-[0.2em] mb-6 border-b border-white/20 pb-4">Direct Contact</h2>
                        <div className="space-y-6">
                            <div className="flex items-center space-x-4">
                                <div className="p-3 bg-white/10 rounded-full">
                                    <Phone className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase tracking-widest text-slate-400">Call Us 24/7</p>
                                    <p className="font-bold">+91 9384567834</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="p-3 bg-white/10 rounded-full">
                                    <Mail className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase tracking-widest text-slate-400">Email Support</p>
                                    <p className="font-bold">support@fleetdash.com</p>
                                </div>
                            </div>
                            <div className="flex items-center space-x-4">
                                <div className="p-3 bg-white/10 rounded-full">
                                    <MessageSquare className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-[10px] uppercase tracking-widest text-slate-400">Live Chat</p>
                                    <p className="font-bold">Available in Dashboard</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-8 rounded-lg border border-slate-900 shadow-sm">
                        <h2 className="text-sm font-bold uppercase tracking-widest mb-6 flex items-center">
                            <HelpCircle className="w-4 h-4 mr-2" /> Quick Help
                        </h2>
                        <div className="space-y-4">
                            {faqs.map((faq, idx) => (
                                <div key={idx} className="border-b border-slate-100 pb-4">
                                    <button
                                        className="flex justify-between items-center w-full text-left"
                                        onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                                    >
                                        <span className="text-sm font-bold text-slate-800">{faq.question}</span>
                                        <ChevronDown className={`w-4 h-4 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
                                    </button>
                                    {openFaq === idx && (
                                        <p className="mt-2 text-xs text-slate-500 leading-relaxed">{faq.answer}</p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column: Support Form */}
                <div className="lg:col-span-2">
                    <div className="bg-white p-8 rounded-lg border border-slate-900 shadow-sm h-full">
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-xl font-extrabold text-black uppercase tracking-widest">Submit Support Ticket</h2>
                            {submitted && (
                                <div className="flex items-center text-green-600 text-sm font-bold bg-green-50 px-4 py-2 rounded-lg border border-green-100">
                                    <CheckCircle className="w-4 h-4 mr-2" /> Ticket Sent!
                                </div>
                            )}
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-bold text-black uppercase tracking-widest mb-2">Subject</label>
                                    <input
                                        type="text"
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded focus:ring-2 focus:ring-black outline-none text-sm"
                                        placeholder="Brief summary of issue"
                                        value={formData.subject}
                                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-black uppercase tracking-widest mb-2">Priority</label>
                                    <select
                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded focus:ring-2 focus:ring-black outline-none text-sm appearance-none"
                                        value={formData.priority}
                                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                    >
                                        <option>Low</option>
                                        <option>Normal</option>
                                        <option>High</option>
                                        <option>Urgent</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-black uppercase tracking-widest mb-2">Detailed Description</label>
                                <textarea
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded focus:ring-2 focus:ring-black outline-none text-sm h-48 resize-none"
                                    placeholder="Explain your problem or question in detail..."
                                    value={formData.message}
                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full md:w-auto px-10 py-4 bg-black text-white font-extrabold uppercase tracking-widest rounded hover:bg-slate-800 transition-all flex items-center justify-center disabled:bg-slate-400"
                                >
                                    {loading ? 'Sending Request...' : (
                                        <>
                                            <Send className="w-5 h-5 mr-3" />
                                            Submit Support Ticket
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerCare;
