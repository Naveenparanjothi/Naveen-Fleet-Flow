import { useState } from 'react';
import { Gift, Copy, Share2, Users, Trophy, Zap, CheckCircle } from 'lucide-react';

const ReferAndEarn = () => {
    const [referralCode] = useState('FLEET-' + Math.random().toString(36).substring(2, 9).toUpperCase());
    const referralLink = `${window.location.origin}/register?ref=${referralCode}`;
    const [copied, setCopied] = useState(false);
    const [referrals] = useState([
        { id: 1, name: 'John Doe', status: 'Completed', reward: '₹50' },
        { id: 2, name: 'Jane Smith', status: 'Pending', reward: '-' },
        { id: 3, name: 'Robert Fleet', status: 'Completed', reward: '₹50' },
    ]);

    const handleCopy = () => {
        navigator.clipboard.writeText(referralLink);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleShare = async () => {
        const shareData = {
            title: 'Join FleetDash',
            text: `Scale your fleet operations with FleetDash! Use my link to get a ₹50 credit.`,
            url: referralLink
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                handleCopy();
                alert('Referral link copied to clipboard! Share it with your network.');
            }
        } catch (err) {
            console.error('Error sharing:', err);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-10">
            <div className="flex flex-col space-y-2 text-center">
                <div className="w-16 h-16 bg-slate-900 text-white rounded-full flex items-center justify-center mx-auto mb-4 border-2 border-slate-200">
                    <Gift className="w-8 h-8" />
                </div>
                <h1 className="text-4xl font-extrabold text-slate-900 uppercase tracking-tighter italic">Refer & Earn</h1>
                <p className="text-slate-500 font-medium max-w-2xl mx-auto">
                    Help your network scale their fleet operations and get rewarded for every successful onboard.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Referral Stats */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-2xl relative overflow-hidden group border border-black">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform">
                            <Zap className="w-24 h-24" />
                        </div>
                        <h2 className="text-xs font-bold uppercase tracking-[0.3em] mb-10 opacity-70">Earnings Dashboard</h2>
                        <div className="space-y-8 relative z-10">
                            <div>
                                <p className="text-4xl font-black italic text-white">₹100.00</p>
                                <p className="text-[10px] uppercase tracking-widest text-slate-400 mt-2">Total Rewards Earned</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/10">
                                <div>
                                    <p className="text-xl font-bold">03</p>
                                    <p className="text-[8px] uppercase tracking-widest text-slate-500">Referrals</p>
                                </div>
                                <div>
                                    <p className="text-xl font-bold">01</p>
                                    <p className="text-[8px] uppercase tracking-widest text-slate-500">Pending</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                        <h3 className="text-xs font-bold uppercase tracking-widest mb-6 flex items-center">
                            <Trophy className="w-4 h-4 mr-2 text-yellow-500" /> Recent Progress
                        </h3>
                        <div className="space-y-4">
                            {referrals.map((ref) => (
                                <div key={ref.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 transition-colors">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-xs font-bold">
                                            {ref.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-black">{ref.name}</p>
                                            <p className="text-[10px] text-slate-400">{ref.status}</p>
                                        </div>
                                    </div>
                                    <p className="text-xs font-black">{ref.reward}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-10">
                    <div className="bg-white p-10 rounded-2xl border-2 border-dashed border-slate-200 text-center space-y-8">
                        <div className="space-y-2">
                            <h2 className="text-2xl font-black uppercase italic tracking-tighter text-slate-900">Your Referral Code</h2>
                            <p className="text-sm text-slate-500">Give ₹50, Get ₹50. Everyone wins.</p>
                        </div>

                        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                            <div className="flex-1 w-full bg-slate-50 border border-slate-200 rounded-xl px-6 py-4 flex items-center justify-between">
                                <span className="font-mono font-bold text-sm tracking-tight text-slate-900 truncate mr-4">{referralLink}</span>
                                <button
                                    onClick={handleCopy}
                                    className="p-2 hover:bg-slate-200 rounded-lg transition-colors text-slate-500 hover:text-black flex-shrink-0"
                                >
                                    {copied ? <CheckCircle className="w-5 h-5 text-green-600" /> : <Copy className="w-5 h-5" />}
                                </button>
                            </div>
                            <button
                                onClick={handleShare}
                                className="w-full md:w-auto px-10 py-4 bg-slate-900 text-white font-extrabold uppercase tracking-widest rounded-xl hover:bg-black transition-all flex items-center justify-center shadow-lg active:scale-95"
                            >
                                <Share2 className="w-5 h-5 mr-3" />
                                Share Now
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="p-8 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                            <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center">
                                <Users className="w-5 h-5" />
                            </div>
                            <h4 className="font-bold text-slate-900 uppercase tracking-widest text-sm">Spread the word</h4>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Invite fleet owners and managers to join FleetDash using your unique link or code.
                            </p>
                        </div>
                        <div className="p-8 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                            <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center">
                                <Zap className="w-5 h-5" />
                            </div>
                            <h4 className="font-bold text-slate-900 uppercase tracking-widest text-sm">Collect Rewards</h4>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Get credited with rewards as soon as your referral completes their first fleet onboard.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReferAndEarn;
