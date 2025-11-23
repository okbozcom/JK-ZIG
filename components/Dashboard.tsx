import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis } from 'recharts';
import { Activity, Phone, CheckCircle, Clock, TrendingUp, AlertCircle } from 'lucide-react';
import { DashboardStats, Lead, LeadStatus } from '../types';
import { analyzeDailyProductivity } from '../services/geminiService';

interface DashboardProps {
  leads: Lead[];
}

const COLORS = ['#6366f1', '#f59e0b', '#ef4444', '#10b981', '#8b5cf6', '#9ca3af'];

export const Dashboard: React.FC<DashboardProps> = ({ leads }) => {
  const [stats, setStats] = useState<DashboardStats>({
    totalDue: 12,
    pending: 5,
    completed: 7,
    productivityScore: 0,
    revenueForecast: 45000
  });
  const [aiAdvice, setAiAdvice] = useState<string>("Analyzing performance...");

  // Calculate real-time status distribution
  const statusData = [
    { name: 'New', value: leads.filter(l => l.status === LeadStatus.NEW).length },
    { name: 'Follow-Up', value: leads.filter(l => l.status === LeadStatus.FOLLOW_UP).length },
    { name: 'Hot', value: leads.filter(l => l.status === LeadStatus.HOT).length },
    { name: 'Proposal', value: leads.filter(l => l.status === LeadStatus.PROPOSAL).length },
    { name: 'Closed', value: leads.filter(l => l.status === LeadStatus.CLOSED).length },
  ];

  const funnelData = [
    { name: 'Leads', count: leads.length },
    { name: 'Contacted', count: leads.filter(l => l.status !== LeadStatus.NEW).length },
    { name: 'Qualified', count: leads.filter(l => l.priority === 'HOT' || l.priority === 'WARM').length },
    { name: 'Closed', count: leads.filter(l => l.status === LeadStatus.CLOSED).length },
  ];

  useEffect(() => {
    // Simulate fetching AI insight on mount
    const fetchInsight = async () => {
      const result = await analyzeDailyProductivity(stats.completed, stats.pending, 45);
      setStats(prev => ({ ...prev, productivityScore: result.score }));
      setAiAdvice(result.advice);
    };
    fetchInsight();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header with AI Insight */}
      <div className="bg-indigo-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 opacity-10 transform translate-x-10 -translate-y-10">
          <Activity size={140} />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2 text-indigo-200 uppercase text-xs font-bold tracking-wider">
            <Activity size={14} />
            JK ZIG AI Intelligence
          </div>
          <h2 className="text-3xl font-bold mb-2">Productivity Score: {stats.productivityScore}/100</h2>
          <p className="text-indigo-100 max-w-2xl text-lg">{aiAdvice}</p>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium">Calls Due Today</p>
            <h3 className="text-2xl font-bold text-gray-800">{stats.totalDue}</h3>
          </div>
          <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
            <Phone size={24} />
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium">Pending</p>
            <h3 className="text-2xl font-bold text-orange-600">{stats.pending}</h3>
          </div>
          <div className="bg-orange-50 p-3 rounded-lg text-orange-600">
            <Clock size={24} />
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium">Completed</p>
            <h3 className="text-2xl font-bold text-green-600">{stats.completed}</h3>
          </div>
          <div className="bg-green-50 p-3 rounded-lg text-green-600">
            <CheckCircle size={24} />
          </div>
        </div>
        <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm font-medium">Forecast Revenue</p>
            <h3 className="text-2xl font-bold text-gray-800">${stats.revenueForecast.toLocaleString()}</h3>
          </div>
          <div className="bg-purple-50 p-3 rounded-lg text-purple-600">
            <TrendingUp size={24} />
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lead Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Lead Status Breakdown</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-2">
            {statusData.map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-2 text-sm text-gray-600">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                {entry.name} ({entry.value})
              </div>
            ))}
          </div>
        </div>

        {/* Sales Funnel */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Conversion Funnel</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData} layout="vertical" margin={{ left: 20 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={80} tick={{fontSize: 12}} />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="count" fill="#6366f1" barSize={30} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Alerts Section */}
      <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-start gap-3">
        <AlertCircle className="text-red-500 mt-1" size={20} />
        <div>
          <h4 className="text-red-800 font-semibold">Immediate Attention Required</h4>
          <p className="text-red-600 text-sm">3 High-Priority leads have missed their follow-up window by 2 hours.</p>
        </div>
      </div>
    </div>
  );
};