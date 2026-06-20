import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, User, HelpCircle, MessageSquare, Send, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';

interface FormState {
  name: string;
  email: string;
  category: string;
  message: string;
}

interface ToastMessage {
  id: string;
  type: 'success' | 'error';
  text: string;
}

const ContactSection: React.FC = () => {
  const [formData, setFormData] = useState<FormState>({
    name: '',
    email: '',
    category: 'General Inquiry',
    message: '',
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formErrors, setFormErrors] = useState<Partial<FormState>>({});

  const showToast = (type: 'success' | 'error', text: string) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, type, text }]);
    
    // Auto remove after 4s
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    
    // Clear field-specific error as user types
    if (formErrors[name as keyof FormState]) {
      setFormErrors({ ...formErrors, [name]: '' });
    }
  };

  const validateForm = (): boolean => {
    const errors: Partial<FormState> = {};
    const emailRegex = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;

    if (!formData.name.trim()) {
      errors.name = 'Full Name is required';
    } else if (formData.name.trim().length < 3) {
      errors.name = 'Name must be at least 3 characters';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email Address is required';
    } else if (!emailRegex.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!formData.message.trim()) {
      errors.message = 'Message content is required';
    } else if (formData.message.trim().length < 10) {
      errors.message = 'Message must be at least 10 characters';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      showToast('error', 'Please correct the errors in the form.');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/submissions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const resData = await response.json();

      if (response.ok) {
        setSubmitted(true);
        showToast('success', 'Form submitted successfully!');
        setFormData({ name: '', email: '', category: 'General Inquiry', message: '' });
      } else {
        showToast('error', resData.message || 'Submission failed. Please try again.');
      }
    } catch (error) {
      console.error('Submission connection error:', error);
      showToast(
        'error',
        'Backend server offline. Please verify that the API is running on localhost:5000.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="py-24 relative overflow-hidden bg-slate-950/40 border-t border-slate-900">
      
      {/* Decorative Blur Mesh */}
      <div className="bg-mesh mesh-pink opacity-10"></div>

      {/* Floating custom notifications */}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 pointer-events-none max-w-sm w-full px-4">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 50, scale: 0.9 }}
              className={`p-4 rounded-xl shadow-2xl flex items-start gap-3 border pointer-events-auto ${
                toast.type === 'success'
                  ? 'bg-slate-900/90 border-emerald-500/30 text-emerald-400'
                  : 'bg-slate-900/90 border-rose-500/30 text-rose-400'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle size={18} className="mt-0.5 shrink-0" />
              ) : (
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
              )}
              <div className="text-sm font-medium text-slate-200 leading-snug">
                {toast.text}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left info column */}
          <div className="lg:col-span-5 text-left flex flex-col items-start">
            <h2 className="text-sm font-semibold text-violet-500 uppercase tracking-widest mb-3">
              Get In Touch
            </h2>
            <h3 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-6">
              Let's Connect & Build Together
            </h3>
            <p className="text-slate-400 leading-relaxed mb-8">
              Have questions about volunteering, corporate partnerships, or accessing internships? Fill out the contact form. Our administrative team reviews submissions daily and will route you to the correct department.
            </p>

            <div className="flex flex-col gap-4 w-full">
              <div className="flex items-center gap-4 bg-slate-900/50 border border-slate-900 rounded-xl p-4 w-full">
                <div className="w-10 h-10 rounded-lg bg-violet-600/10 flex items-center justify-center text-violet-400 border border-violet-500/10">
                  <Mail size={18} />
                </div>
                <div>
                  <h4 className="text-slate-500 text-xs font-semibold uppercase tracking-wider">Email Us</h4>
                  <p className="text-slate-300 text-sm font-medium">contact@sheconnect.org</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right form card column */}
          <div className="lg:col-span-7 flex justify-center w-full">
            <div className="w-full max-w-xl bg-glass border border-slate-800/80 rounded-3xl p-8 relative overflow-hidden">
              <AnimatePresence mode="wait">
                {!submitted ? (
                  <motion.form
                    key="form"
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-5 text-left"
                    noValidate
                  >
                    {/* Name */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-slate-300 text-xs font-semibold flex items-center gap-1.5">
                        <User size={14} className="text-violet-400" />
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Sarah Jenkins"
                        className={`w-full px-4 py-3 rounded-xl bg-slate-950/80 border text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:border-violet-500 transition-colors ${
                          formErrors.name ? 'border-rose-500/50' : 'border-slate-800'
                        }`}
                      />
                      {formErrors.name && (
                        <span className="text-xs text-rose-400 flex items-center gap-1 mt-0.5">
                          <AlertCircle size={12} /> {formErrors.name}
                        </span>
                      )}
                    </div>

                    {/* Email */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-slate-300 text-xs font-semibold flex items-center gap-1.5">
                        <Mail size={14} className="text-violet-400" />
                        Email Address
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="sarah@example.com"
                        className={`w-full px-4 py-3 rounded-xl bg-slate-950/80 border text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:border-violet-500 transition-colors ${
                          formErrors.email ? 'border-rose-500/50' : 'border-slate-800'
                        }`}
                      />
                      {formErrors.email && (
                        <span className="text-xs text-rose-400 flex items-center gap-1 mt-0.5">
                          <AlertCircle size={12} /> {formErrors.email}
                        </span>
                      )}
                    </div>

                    {/* Category */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-slate-300 text-xs font-semibold flex items-center gap-1.5">
                        <HelpCircle size={14} className="text-violet-400" />
                        Inquiry Category
                      </label>
                      <div className="relative">
                        <select
                          name="category"
                          value={formData.category}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-violet-500 transition-colors appearance-none cursor-pointer"
                        >
                          <option value="General Inquiry">General Inquiry</option>
                          <option value="Volunteer">Volunteer Opportunities</option>
                          <option value="Mentorship">Mentorship Programs</option>
                          <option value="Internship">Internship Access</option>
                          <option value="Community Support">Community Support</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                          </svg>
                        </div>
                      </div>
                    </div>

                    {/* Message */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-slate-300 text-xs font-semibold flex items-center gap-1.5">
                        <MessageSquare size={14} className="text-violet-400" />
                        Message
                      </label>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        placeholder="Write your message here..."
                        rows={4}
                        className={`w-full px-4 py-3 rounded-xl bg-slate-950/80 border text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:border-violet-500 transition-colors ${
                          formErrors.message ? 'border-rose-500/50' : 'border-slate-800'
                        }`}
                      />
                      {formErrors.message && (
                        <span className="text-xs text-rose-400 flex items-center gap-1 mt-0.5">
                          <AlertCircle size={12} /> {formErrors.message}
                        </span>
                      )}
                    </div>

                    {/* Submit Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 mt-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 text-white font-bold text-sm tracking-wide shadow-lg shadow-violet-950/30 transition-all hover:scale-[1.01] disabled:opacity-75 disabled:scale-100 cursor-pointer border border-violet-500/30"
                    >
                      {loading ? (
                        <>
                          <RefreshCw size={16} className="animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Send size={16} />
                          Send Message
                        </>
                      )}
                    </button>
                  </motion.form>
                ) : (
                  /* Success State Panel */
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                    className="flex flex-col items-center justify-center py-12 px-4 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: [0, 1.2, 1] }}
                      transition={{ duration: 0.5, delay: 0.1 }}
                      className="w-20 h-20 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-6"
                    >
                      <CheckCircle size={40} />
                    </motion.div>

                    <h4 className="text-2xl font-bold text-white mb-4">
                      🎉 Form Submitted Successfully! We will get back to you shortly.
                    </h4>
                    
                    <p className="text-slate-400 text-sm max-w-sm mb-8 leading-relaxed">
                      Thank you for connecting with She Can Foundation. Our administration team has logged your submission and sent it to the relevant department.
                    </p>

                    <button
                      onClick={() => setSubmitted(false)}
                      className="px-6 py-2.5 rounded-xl border border-slate-800 hover:bg-slate-900 text-slate-300 hover:text-white transition-all text-xs font-semibold cursor-pointer"
                    >
                      Submit Another Message
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default ContactSection;
