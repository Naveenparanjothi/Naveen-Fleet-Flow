import { useState } from 'react';
import { Star, MessageSquare, Send, CheckCircle, ThumbsUp } from 'lucide-react';

const Feedback = () => {
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);
    const [comment, setComment] = useState('');
    const [category, setCategory] = useState('General');
    const [submitted, setSubmitted] = useState(false);
    const [loading, setLoading] = useState(false);

    const categories = ['General', 'User Interface', 'Performance', 'Features', 'Bug Report'];

    const handleSubmit = (e) => {
        e.preventDefault();
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            setLoading(false);
            setSubmitted(true);
            setRating(0);
            setComment('');
            setCategory('General');
            setTimeout(() => setSubmitted(false), 5000);
        }, 1500);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex flex-col space-y-2">
                <h1 className="text-3xl font-extrabold text-black uppercase tracking-widest">Share Your Feedback</h1>
                <p className="text-slate-500 font-medium">Your insights help us steer FleetDash in the right direction.</p>
            </div>

            {submitted ? (
                <div className="bg-white border border-slate-900 p-12 rounded-lg text-center space-y-6 shadow-xl animate-in fade-in zoom-in duration-300">
                    <div className="w-20 h-20 bg-black text-white rounded-full flex items-center justify-center mx-auto">
                        <ThumbsUp className="w-10 h-10" />
                    </div>
                    <h2 className="text-2xl font-extrabold text-black uppercase tracking-widest">Thank You!</h2>
                    <p className="text-slate-600 max-w-md mx-auto">
                        We've received your feedback. Our team reviews every submission to improve your experience.
                    </p>
                    <button
                        onClick={() => setSubmitted(false)}
                        className="text-xs font-bold text-black uppercase tracking-widest border-b-2 border-black pb-1 hover:text-slate-600 hover:border-slate-600 transition-colors"
                    >
                        Submit Another Response
                    </button>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="bg-white border border-slate-900 rounded-lg overflow-hidden shadow-sm">
                    <div className="p-8 space-y-10">
                        {/* Rating Section */}
                        <div className="text-center space-y-4">
                            <h3 className="text-sm font-bold text-black uppercase tracking-widest">How would you rate your experience?</h3>
                            <div className="flex justify-center space-x-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setRating(star)}
                                        onMouseEnter={() => setHover(star)}
                                        onMouseLeave={() => setHover(0)}
                                        className="transition-all transform hover:scale-110 focus:outline-none"
                                    >
                                        <Star
                                            className={`w-12 h-12 ${(hover || rating) >= star
                                                    ? 'fill-black text-black'
                                                    : 'text-slate-200'
                                                }`}
                                        />
                                    </button>
                                ))}
                            </div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                                {rating > 0 ? `Selected: ${rating}/5 Stars` : 'Click a star to rate'}
                            </p>
                        </div>

                        {/* Details Section */}
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-xs font-bold text-black uppercase tracking-widest mb-3">Feedback Category</label>
                                    <div className="flex flex-wrap gap-2">
                                        {categories.map((cat) => (
                                            <button
                                                key={cat}
                                                type="button"
                                                onClick={() => setCategory(cat)}
                                                className={`px-4 py-2 rounded text-xs font-bold uppercase tracking-widest transition-all border ${category === cat
                                                        ? 'bg-black text-white border-black'
                                                        : 'bg-white text-slate-400 border-slate-200 hover:border-black hover:text-black'
                                                    }`}
                                            >
                                                {cat}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-black uppercase tracking-widest mb-3">Your Comments</label>
                                <div className="relative">
                                    <MessageSquare className="absolute left-4 top-4 w-4 h-4 text-slate-400" />
                                    <textarea
                                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-black outline-none text-sm h-40 resize-none transition-all"
                                        placeholder="What's on your mind? Tell us what you love or what we can fix..."
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-50 p-6 flex flex-col md:flex-row items-center justify-between border-t border-slate-100 gap-4">
                        <p className="text-[10px] text-slate-400 uppercase tracking-widest font-medium">
                            Your feedback is anonymous unless you're logged in.
                        </p>
                        <button
                            type="submit"
                            disabled={loading || rating === 0}
                            className="w-full md:w-auto px-12 py-4 bg-black text-white font-extrabold uppercase tracking-widest rounded hover:bg-slate-800 transition-all flex items-center justify-center disabled:bg-slate-200 disabled:text-slate-400"
                        >
                            {loading ? 'Processing...' : (
                                <>
                                    <Send className="w-5 h-5 mr-3" />
                                    Send Feedback
                                </>
                            )}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default Feedback;
