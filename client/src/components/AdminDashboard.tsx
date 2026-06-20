import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  AreaChart, Area, PieChart, Pie, Cell
} from 'recharts';
import {
  Inbox, Loader2, Search, SlidersHorizontal, Trash2, CheckCircle2,
  Clock, Eye, MessageSquare, Sparkles, BrainCircuit, X, LogOut, LayoutDashboard
} from 'lucide-react';
import { ShieldAlert } from "lucide-react";
interface Submission {
  _id: string;
  name: string;
  email: string;
  category: string;
  message: string;
  status: 'Pending' | 'Reviewed' | 'Resolved';
  createdAt: string;
}

interface Metrics {
  total: number;
  pending: number;
  reviewed: number;
  resolved: number;
}

const COLORS = {
  Pending: '#F59E0B',   // Amber 500
  Reviewed: '#3B82F6',  // Blue 500
  Resolved: '#10B981',  // Emerald 500
};

const AdminDashboard: React.FC = () => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [metrics, setMetrics] = useState<Metrics>({ total: 0, pending: 0, reviewed: 0, resolved: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search and Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');

  // Selected Submission & Summary State
  const [selectedSub, setSelectedSub] = useState<Submission | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryText, setSummaryText] = useState('');

  const navigate = useNavigate();
  const token = localStorage.getItem('adminToken');

  // Verify auth token
  useEffect(() => {
    if (!token) {
      navigate('/admin/login');
    } else {
      fetchSubmissions();
    }
  }, [token, navigate]);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:5000/api/submissions', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        localStorage.removeItem('adminToken');
        navigate('/admin/login');
        return;
      }

      const resData = await response.json();
      if (response.ok) {
        setSubmissions(resData.data);
        setMetrics(resData.metrics);
      } else {
        setError(resData.message || 'Failed to fetch data');
      }
    } catch (err) {
      console.error(err);
      setError('Connection to backend server failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: 'Pending' | 'Reviewed' | 'Resolved') => {
    try {
      const response = await fetch(`http://localhost:5000/api/submissions/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        const updatedSub = await response.json();
        // Update local list
        setSubmissions(prev =>
          prev.map(sub => (sub._id === id ? { ...sub, status: newStatus } : sub))
        );
        // Refresh metrics
        fetchSubmissions();
        if (selectedSub && selectedSub._id === id) {
          setSelectedSub(prev => prev ? { ...prev, status: newStatus } : null);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this submission? This action is permanent.')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/submissions/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setSubmissions(prev => prev.filter(sub => sub._id !== id));
        setSelectedSub(null);
        setSummaryText('');
        fetchSubmissions();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateSummary = async (id: string) => {
    setSummaryLoading(true);
    setSummaryText('');
    try {
      const response = await fetch(`http://localhost:5000/api/submissions/${id}/summarize`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        setSummaryText(data.summary);
      } else {
        setSummaryText('⚠️ Unable to generate AI summary.');
      }
    } catch (err) {
      setSummaryText('⚠️ Summarizer service connection error.');
    } finally {
      setSummaryLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  // Filter Submissions locally for fast dashboard interactions
  const filteredSubmissions = useMemo(() => {
    return submissions.filter(sub => {
      const matchesSearch =
        sub.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.message.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = statusFilter === 'All' || sub.status === statusFilter;
      const matchesCategory = categoryFilter === 'All' || sub.category === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [submissions, searchTerm, statusFilter, categoryFilter]);

  // Compute Chart Data from active dataset
  const chartsData = useMemo(() => {
    // 1. Category Chart
    const cats: Record<string, number> = {
      'General Inquiry': 0,
      'Volunteer': 0,
      'Mentorship': 0,
      'Internship': 0,
      'Community Support': 0,
    };
    submissions.forEach(s => {
      if (cats[s.category] !== undefined) {
        cats[s.category]++;
      } else {
        cats[s.category] = (cats[s.category] || 0) + 1;
      }
    });
    const categoryChart = Object.keys(cats).map(key => ({
      name: key,
      submissions: cats[key],
    }));

    // 2. Status Chart
    const stats = { Pending: 0, Reviewed: 0, Resolved: 0 };
    submissions.forEach(s => {
      if (stats[s.status] !== undefined) {
        stats[s.status]++;
      }
    });
    const statusChart = Object.keys(stats).map(key => ({
      name: key,
      value: stats[key as keyof typeof stats],
    }));

    // 3. Date Trend (Last 7 dates)
    const dates: Record<string, number> = {};
    [...submissions].reverse().forEach(s => {
      const d = new Date(s.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dates[d] = (dates[d] || 0) + 1;
    });
    const trendChart = Object.keys(dates).slice(-7).map(key => ({
      date: key,
      submissions: dates[key],
    }));

    return { categoryChart, statusChart, trendChart };
  }, [submissions]);

  return (
    <div className="relative min-h-screen bg-[#0F172A] text-slate-100 flex flex-col pt-20 pb-12 select-none">
      
      {/* Background glow meshes */}
      <div className="bg-mesh mesh-purple opacity-10"></div>
      <div className="bg-mesh mesh-blue opacity-10"></div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 w-full relative z-10 flex-1 flex flex-col">
        
        {/* Header */}
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-6 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-600/10 border border-violet-500/20 text-violet-400 flex items-center justify-center">
              <LayoutDashboard size={20} />
            </div>
            <div className="text-left">
              <h1 className="text-2xl font-bold text-white tracking-tight">Admin Dashboard</h1>
              <p className="text-slate-400 text-xs mt-0.5">Control panel & Analytics insights</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="px-4 py-2 text-sm text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-850 rounded-lg transition-colors cursor-pointer"
            >
              View Website
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-4 py-2 text-sm text-rose-400 hover:text-white hover:bg-rose-900/10 border border-rose-500/20 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </header>

        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center min-h-[400px]">
            <Loader2 className="animate-spin text-violet-500" size={40} />
            <p className="text-slate-400 text-sm mt-4 font-semibold">Loading data modules...</p>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 rounded-3xl bg-slate-900/40 border border-slate-800 text-center max-w-lg mx-auto mt-20">
            <ShieldAlert className="text-rose-500 mb-4" size={48} />
            <h3 className="text-lg font-bold text-white mb-2">Authentication or Server Error</h3>
            <p className="text-slate-400 text-sm mb-6 leading-relaxed">{error}</p>
            <button
              onClick={fetchSubmissions}
              className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition-all"
            >
              Try Reconnecting
            </button>
          </div>
        ) : (
          <>
            {/* Stat metrics cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
              {/* Total Submissions */}
              <div className="bg-glass-card border border-slate-800/80 rounded-2xl p-5 flex items-center gap-4 text-left">
                <div className="w-12 h-12 rounded-xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
                  <Inbox size={22} />
                </div>
                <div>
                  <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">Total Messages</span>
                  <span className="text-2xl font-bold text-white font-mono">{metrics.total}</span>
                </div>
              </div>

              {/* Pending count */}
              <div className="bg-glass-card border border-slate-800/80 rounded-2xl p-5 flex items-center gap-4 text-left">
                <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                  <Clock size={22} />
                </div>
                <div>
                  <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">Pending</span>
                  <span className="text-2xl font-bold text-white font-mono">{metrics.pending}</span>
                </div>
              </div>

              {/* Reviewed count */}
              <div className="bg-glass-card border border-slate-800/80 rounded-2xl p-5 flex items-center gap-4 text-left">
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
                  <Eye size={22} />
                </div>
                <div>
                  <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">Reviewed</span>
                  <span className="text-2xl font-bold text-white font-mono">{metrics.reviewed}</span>
                </div>
              </div>

              {/* Resolved count */}
              <div className="bg-glass-card border border-slate-800/80 rounded-2xl p-5 flex items-center gap-4 text-left">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <CheckCircle2 size={22} />
                </div>
                <div>
                  <span className="text-slate-500 text-xs font-semibold uppercase tracking-wider block">Resolved</span>
                  <span className="text-2xl font-bold text-white font-mono">{metrics.resolved}</span>
                </div>
              </div>
            </div>

            {/* Charts analytics section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
              {/* Category distribution bar chart */}
              <div className="lg:col-span-6 bg-glass-card border border-slate-800/50 rounded-2xl p-5 text-left">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                  <MessageSquare size={16} className="text-violet-400" />
                  Messages by Category
                </h3>
                <div className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartsData.categoryChart} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} />
                      <YAxis stroke="#64748b" fontSize={10} tickLine={false} allowDecimals={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '10px' }}
                        labelStyle={{ color: '#fff', fontSize: '12px' }}
                      />
                      <Bar dataKey="submissions" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Submission Date Trend Chart */}
              <div className="lg:col-span-3 bg-glass-card border border-slate-800/50 rounded-2xl p-5 text-left">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                  <LayoutDashboard size={16} className="text-sky-400" />
                  Submission Trend
                </h3>
                <div className="h-[220px]">
                  {chartsData.trendChart.length === 0 ? (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">No trend data</div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartsData.trendChart} margin={{ top: 10, right: 5, left: -30, bottom: 0 }}>
                        <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={10} tickLine={false} allowDecimals={false} />
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '10px' }}
                          labelStyle={{ color: '#fff', fontSize: '12px' }}
                        />
                        <Area type="monotone" dataKey="submissions" stroke="#38bdf8" fill="rgba(56, 189, 248, 0.1)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              {/* Status Pie Chart */}
              <div className="lg:col-span-3 bg-glass-card border border-slate-800/50 rounded-2xl p-5 text-left">
                <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-pink-400" />
                  Status Distribution
                </h3>
                <div className="h-[220px] flex items-center justify-center relative">
                  {submissions.length === 0 ? (
                    <div className="text-xs text-slate-500">No status metrics</div>
                  ) : (
                    <>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={chartsData.statusChart}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={75}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {chartsData.statusChart.map((entry, index) => (
                              <Cell
                                key={`cell-${index}`}
                                fill={COLORS[entry.name as keyof typeof COLORS] || '#7c3aed'}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '10px' }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute flex flex-col items-center justify-center text-center pointer-events-none">
                        <span className="text-2xl font-bold text-white font-mono">{submissions.length}</span>
                        <span className="text-[10px] text-slate-500 uppercase font-semibold">Total</span>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Submissions List & Sidebar details section */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Left Side: Submission List */}
              <div className={`bg-glass-card border border-slate-800/80 rounded-2xl p-6 text-left flex flex-col gap-5 ${
                selectedSub ? 'lg:col-span-7' : 'lg:col-span-12'
              }`}>
                {/* Search / Filter header */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  {/* Search */}
                  <div className="relative w-full sm:w-80">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                    <input
                      type="text"
                      placeholder="Search name, email, or message..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-violet-500 transition-colors"
                    />
                  </div>

                  {/* Filters */}
                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <SlidersHorizontal size={14} className="text-slate-500 shrink-0" />
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-full sm:w-auto px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-violet-500 transition-colors cursor-pointer"
                      >
                        <option value="All">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="Reviewed">Reviewed</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    </div>

                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="w-full sm:w-auto px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-slate-300 text-xs focus:outline-none focus:border-violet-500 transition-colors cursor-pointer"
                    >
                      <option value="All">All Categories</option>
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Volunteer">Volunteer</option>
                      <option value="Mentorship">Mentorship</option>
                      <option value="Internship">Internship</option>
                      <option value="Community Support">Community Support</option>
                    </select>
                  </div>
                </div>

                {/* Submissions Table/List Container */}
                <div className="overflow-x-auto">
                  {filteredSubmissions.length === 0 ? (
                    <div className="py-16 text-center text-slate-500 border border-dashed border-slate-800 rounded-2xl flex flex-col items-center gap-3">
                      <Inbox size={32} className="opacity-50" />
                      <span className="text-sm font-semibold">No submissions found matching criteria.</span>
                    </div>
                  ) : (
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-800/80 text-xs text-slate-500 uppercase font-semibold">
                          <th className="pb-3 pr-4">Contact</th>
                          <th className="pb-3 px-4 hidden sm:table-cell">Category</th>
                          <th className="pb-3 px-4">Status</th>
                          <th className="pb-3 pl-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSubmissions.map((sub) => (
                          <tr
                            key={sub._id}
                            onClick={() => {
                              setSelectedSub(sub);
                              setSummaryText('');
                            }}
                            className={`border-b border-slate-850 hover:bg-slate-900/30 transition-colors cursor-pointer ${
                              selectedSub && selectedSub._id === sub._id ? 'bg-slate-900/60' : ''
                            }`}
                          >
                            <td className="py-4 pr-4">
                              <div className="font-bold text-white text-sm">{sub.name}</div>
                              <div className="text-slate-400 text-xs mt-0.5">{sub.email}</div>
                            </td>
                            <td className="py-4 px-4 hidden sm:table-cell">
                              <span className="text-slate-300 text-xs">{sub.category}</span>
                            </td>
                            <td className="py-4 px-4">
                              <span
                                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border"
                                style={{
                                  color: COLORS[sub.status],
                                  borderColor: `${COLORS[sub.status]}30`,
                                  backgroundColor: `${COLORS[sub.status]}10`,
                                }}
                              >
                                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS[sub.status] }}></span>
                                {sub.status}
                              </span>
                            </td>
                            <td className="py-4 pl-4 text-right" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => {
                                    setSelectedSub(sub);
                                    setSummaryText('');
                                  }}
                                  className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                                  title="View Message"
                                >
                                  <Eye size={15} />
                                </button>
                                <button
                                  onClick={() => handleDelete(sub._id)}
                                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 rounded-lg transition-colors cursor-pointer"
                                  title="Delete"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>

              {/* Right Side: Selected Submission Drawer Details */}
              <AnimatePresence>
                {selectedSub && (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="lg:col-span-5 bg-glass-card border border-slate-800/80 rounded-2xl p-6 text-left flex flex-col gap-6 relative"
                  >
                    {/* Close button */}
                    <button
                      onClick={() => setSelectedSub(null)}
                      className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 cursor-pointer"
                    >
                      <X size={16} />
                    </button>

                    {/* Metadata Header */}
                    <div>
                      <span className="text-[10px] font-semibold text-slate-500 uppercase bg-slate-900 border border-slate-800/80 px-2.5 py-1 rounded-full">
                        {selectedSub.category}
                      </span>
                      <h3 className="text-xl font-bold text-white mt-4">{selectedSub.name}</h3>
                      <p className="text-slate-400 text-xs mt-1">{selectedSub.email}</p>
                      <p className="text-slate-500 text-[10px] mt-1">
                        Received: {new Date(selectedSub.createdAt).toLocaleString()}
                      </p>
                    </div>

                    {/* Content Message */}
                    <div className="bg-slate-950/70 border border-slate-900 rounded-xl p-4 flex flex-col gap-2">
                      <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Message Content</span>
                      <p className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap">{selectedSub.message}</p>
                    </div>

                    {/* AI message summarizer panel */}
                    <div className="flex flex-col gap-3 border-t border-slate-850 pt-5">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                          <BrainCircuit size={16} className="text-pink-400 animate-pulse" />
                          AI Message Summary
                        </span>
                        
                        {!summaryText && !summaryLoading && (
                          <button
                            onClick={() => handleGenerateSummary(selectedSub._id)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-pink-600/10 hover:bg-pink-600/20 text-pink-400 hover:text-pink-300 border border-pink-500/20 transition-all text-xs font-semibold cursor-pointer"
                          >
                            <Sparkles size={12} />
                            Generate Summary
                          </button>
                        )}
                      </div>

                      {/* Display loading skeleton */}
                      {summaryLoading && (
                        <div className="bg-slate-950/40 border border-pink-900/10 rounded-xl p-4 flex flex-col gap-2.5 animate-pulse">
                          <div className="w-1/3 h-3 bg-pink-950/40 rounded"></div>
                          <div className="w-5/6 h-3 bg-pink-950/40 rounded"></div>
                          <div className="w-2/3 h-3 bg-pink-950/40 rounded"></div>
                        </div>
                      )}

                      {/* Display actual summary output */}
                      {summaryText && (
                        <div className="bg-slate-950/40 border border-pink-500/10 rounded-xl p-4 text-xs text-slate-300 leading-relaxed text-left flex flex-col gap-2 relative">
                          <button 
                            onClick={() => setSummaryText('')} 
                            className="absolute top-2 right-2 text-slate-600 hover:text-slate-400"
                            title="Clear"
                          >
                            <X size={12} />
                          </button>
                          <div
                            className="whitespace-pre-line"
                            dangerouslySetInnerHTML={{
                              __html: summaryText
                                .replace(/•/g, '<span class="text-pink-400 mr-1.5">•</span>')
                                .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>')
                            }}
                          ></div>
                        </div>
                      )}
                    </div>

                    {/* Quick controls status update */}
                    <div className="border-t border-slate-850 pt-5 flex flex-col gap-3">
                      <span className="text-slate-500 text-[10px] font-bold uppercase tracking-wider block">Manage Submission State</span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => handleUpdateStatus(selectedSub._id, 'Pending')}
                          className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            selectedSub.status === 'Pending'
                              ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                              : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-white'
                          }`}
                        >
                          Pending
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(selectedSub._id, 'Reviewed')}
                          className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            selectedSub.status === 'Reviewed'
                              ? 'bg-blue-500/15 border-blue-500 text-blue-300'
                              : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-white'
                          }`}
                        >
                          Reviewed
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(selectedSub._id, 'Resolved')}
                          className={`flex-1 px-3 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            selectedSub.status === 'Resolved'
                              ? 'bg-emerald-500/15 border-emerald-500 text-emerald-300'
                              : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-white'
                          }`}
                        >
                          Resolved
                        </button>
                      </div>

                      <button
                        onClick={() => handleDelete(selectedSub._id)}
                        className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 mt-2 rounded-xl border border-rose-500/20 text-rose-400 hover:bg-rose-950/15 hover:text-rose-300 transition-colors text-xs font-bold cursor-pointer"
                      >
                        <Trash2 size={13} />
                        Delete Record
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
