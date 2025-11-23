import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { FileText, DollarSign, TrendingUp, Calendar, Download, Filter, User } from 'lucide-react';

const TABS = [
  { id: 'ATTENDANCE', label: 'Attendance Report', icon: Calendar },
  { id: 'PAYROLL', label: 'Payroll Report', icon: DollarSign },
  { id: 'PERFORMANCE', label: 'Performance Analytics', icon: TrendingUp },
];

// Mock Data
const ATTENDANCE_DATA = [
  { id: '1', name: 'Alice Johnson', dept: 'Sales', totalDays: 22, present: 20, late: 1, absent: 1, percentage: 91 },
  { id: '2', name: 'Bob Smith', dept: 'Sales', totalDays: 22, present: 22, late: 0, absent: 0, percentage: 100 },
  { id: '3', name: 'Charlie Brown', dept: 'Support', totalDays: 22, present: 18, late: 2, absent: 2, percentage: 81 },
  { id: '4', name: 'Diana Prince', dept: 'Marketing', totalDays: 22, present: 21, late: 1, absent: 0, percentage: 95 },
  { id: '5', name: 'Evan Wright', dept: 'Tech', totalDays: 22, present: 19, late: 0, absent: 3, percentage: 86 },
];

const PAYROLL_DATA = [
  { id: '1', name: 'Alice Johnson', role: 'Senior Agent', basic: 5000, bonus: 250, deduction: 50, net: 5200, status: 'PAID' },
  { id: '2', name: 'Bob Smith', role: 'Manager', basic: 8000, bonus: 1000, deduction: 0, net: 9000, status: 'PROCESSING' },
  { id: '3', name: 'Charlie Brown', role: 'Agent', basic: 4000, bonus: 100, deduction: 150, net: 3950, status: 'PAID' },
  { id: '4', name: 'Diana Prince', role: 'Lead', basic: 6000, bonus: 500, deduction: 0, net: 6500, status: 'PAID' },
  { id: '5', name: 'Evan Wright', role: 'Dev', basic: 7500, bonus: 0, deduction: 200, net: 7300, status: 'PENDING' },
];

const PERFORMANCE_DATA_WEEKLY = [
    { name: 'Week 1', calls: 120, sales: 8, revenue: 12000 },
    { name: 'Week 2', calls: 140, sales: 12, revenue: 18500 },
    { name: 'Week 3', calls: 110, sales: 10, revenue: 15000 },
    { name: 'Week 4', calls: 160, sales: 15, revenue: 24000 },
];

const LEAD_SOURCE_DATA = [
    { name: 'Google Ads', value: 45 },
    { name: 'Facebook', value: 25 },
    { name: 'Referral', value: 20 },
    { name: 'Walk-in', value: 10 },
];

const COLORS = ['#6366f1', '#f59e0b', '#10b981', '#ef4444'];

export const ReportsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'ATTENDANCE' | 'PAYROLL' | 'PERFORMANCE'>('ATTENDANCE');

  const handleDownload = (reportName: string) => {
      alert(`Downloading ${reportName}...`);
  };

  const renderAttendanceReport = () => (
    <div className="space-y-4">
        {/* Filters */}
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center gap-2">
                <div className="relative">
                    <Calendar className="absolute left-3 top-2.5 text-gray-400" size={16} />
                    <input type="month" className="pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-indigo-500" defaultValue="2024-03" />
                </div>
                <select className="px-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-indigo-500 bg-white">
                    <option>All Departments</option>
                    <option>Sales</option>
                    <option>Marketing</option>
                    <option>Support</option>
                </select>
            </div>
            <button 
                onClick={() => handleDownload('Attendance_Report_Mar_2024.csv')}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-sm font-bold hover:bg-indigo-100 transition-colors"
            >
                <Download size={16} /> Export CSV
            </button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Employee</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Department</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-center">Total Days</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-center">Present</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-center">Late/Half</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-center">Absent</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-center">Attendance %</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {ATTENDANCE_DATA.map(row => (
                        <tr key={row.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 font-medium text-gray-900">{row.name}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{row.dept}</td>
                            <td className="px-6 py-4 text-sm text-gray-600 text-center">{row.totalDays}</td>
                            <td className="px-6 py-4 text-sm text-green-600 font-bold text-center">{row.present}</td>
                            <td className="px-6 py-4 text-sm text-orange-500 font-bold text-center">{row.late}</td>
                            <td className="px-6 py-4 text-sm text-red-500 font-bold text-center">{row.absent}</td>
                            <td className="px-6 py-4 text-center">
                                <span className={`px-2 py-1 rounded-full text-xs font-bold ${row.percentage >= 90 ? 'bg-green-100 text-green-700' : row.percentage >= 80 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                                    {row.percentage}%
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
  );

  const renderPayrollReport = () => (
    <div className="space-y-4">
        <div className="bg-white p-4 rounded-xl border border-gray-200 flex flex-wrap gap-4 items-center justify-between">
            <div className="flex items-center gap-2">
                <div className="relative">
                    <Calendar className="absolute left-3 top-2.5 text-gray-400" size={16} />
                    <input type="month" className="pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:border-indigo-500" defaultValue="2024-03" />
                </div>
            </div>
            <div className="flex gap-2">
                <button className="px-4 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-50">
                    Generate Slips
                </button>
                <button 
                    onClick={() => handleDownload('Payroll_Mar_2024.csv')}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-sm font-bold hover:bg-indigo-100 transition-colors"
                >
                    <Download size={16} /> Export Report
                </button>
            </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Employee</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase">Role</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Basic Salary</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Bonus/Comm.</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Deductions</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-right">Net Payable</th>
                        <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase text-center">Status</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {PAYROLL_DATA.map(row => (
                        <tr key={row.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 font-medium text-gray-900">{row.name}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{row.role}</td>
                            <td className="px-6 py-4 text-sm text-gray-600 text-right">${row.basic.toLocaleString()}</td>
                            <td className="px-6 py-4 text-sm text-green-600 font-medium text-right">+${row.bonus.toLocaleString()}</td>
                            <td className="px-6 py-4 text-sm text-red-500 font-medium text-right">-${row.deduction.toLocaleString()}</td>
                            <td className="px-6 py-4 text-sm font-bold text-gray-900 text-right">${row.net.toLocaleString()}</td>
                            <td className="px-6 py-4 text-center">
                                <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                                    row.status === 'PAID' ? 'bg-green-100 text-green-700' : 
                                    row.status === 'PROCESSING' ? 'bg-blue-100 text-blue-700' : 
                                    'bg-yellow-100 text-yellow-700'
                                }`}>
                                    {row.status}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
  );

  const renderPerformanceAnalytics = () => (
    <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
             <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                <p className="text-gray-500 text-xs font-bold uppercase">Total Revenue (Month)</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">$69,500</h3>
                <span className="text-green-500 text-xs font-bold flex items-center gap-1 mt-2">
                    <TrendingUp size={12} /> +12% vs last month
                </span>
             </div>
             <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                <p className="text-gray-500 text-xs font-bold uppercase">Avg Conversion Rate</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">8.4%</h3>
                <span className="text-red-500 text-xs font-bold flex items-center gap-1 mt-2">
                    <TrendingUp size={12} className="rotate-180" /> -1.2% vs last month
                </span>
             </div>
             <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                <p className="text-gray-500 text-xs font-bold uppercase">Total Calls Made</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">530</h3>
                <span className="text-green-500 text-xs font-bold flex items-center gap-1 mt-2">
                    <TrendingUp size={12} /> +5% vs last month
                </span>
             </div>
             <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                <p className="text-gray-500 text-xs font-bold uppercase">Active Deals</p>
                <h3 className="text-2xl font-bold text-gray-900 mt-1">42</h3>
                <span className="text-gray-400 text-xs mt-2 block">Pipeline value: $150k</span>
             </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Weekly Performance */}
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="font-bold text-gray-800 mb-6">Weekly Revenue & Sales</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={PERFORMANCE_DATA_WEEKLY}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                            <XAxis dataKey="name" tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} />
                            <YAxis yAxisId="left" orientation="left" stroke="#6366f1" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                            <YAxis yAxisId="right" orientation="right" stroke="#10b981" tick={{fontSize: 12}} axisLine={false} tickLine={false} />
                            <Tooltip cursor={{fill: '#f9fafb'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'}} />
                            <Legend />
                            <Bar yAxisId="left" dataKey="revenue" name="Revenue ($)" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={30} />
                            <Bar yAxisId="right" dataKey="sales" name="Sales Count" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

             {/* Lead Sources */}
             <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                <h3 className="font-bold text-gray-800 mb-6">Lead Source Performance</h3>
                <div className="h-64 flex items-center justify-center">
                     <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={LEAD_SOURCE_DATA}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                fill="#8884d8"
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {LEAD_SOURCE_DATA.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend verticalAlign="bottom" height={36} iconType="circle" />
                        </PieChart>
                     </ResponsiveContainer>
                </div>
            </div>
        </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-gray-50 animate-fade-in">
      {/* Header */}
      <div className="bg-white border-b px-6 pt-4 pb-0 sticky top-0 z-10">
        <div className="flex justify-between items-start mb-4">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
                <p className="text-sm text-gray-500">Detailed insights into team performance and operations.</p>
            </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-8">
            {TABS.map(tab => (
                <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`pb-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
                        activeTab === tab.id 
                        ? 'border-indigo-600 text-indigo-600' 
                        : 'border-transparent text-gray-500 hover:text-gray-700'
                    }`}
                >
                    <tab.icon size={16} />
                    {tab.label}
                </button>
            ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'ATTENDANCE' && renderAttendanceReport()}
          {activeTab === 'PAYROLL' && renderPayrollReport()}
          {activeTab === 'PERFORMANCE' && renderPerformanceAnalytics()}
      </div>
    </div>
  );
};