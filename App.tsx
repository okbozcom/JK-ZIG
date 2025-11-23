

import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { LayoutDashboard, Users, Settings, Menu, Bell, Plus, X, MapPin, Briefcase, LogOut, FileText } from 'lucide-react';

import { Dashboard } from './components/Dashboard';
import { LeadList } from './components/LeadList';
import { LeadDetail } from './components/LeadDetail';
import { AddLeadModal } from './components/AddLeadModal';
import { SettingsView } from './components/SettingsView';
import { AttendanceView } from './components/AttendanceView';
import { EmployeeView } from './components/EmployeeView';
import { ReportsView } from './components/ReportsView';
import { Lead, LeadStatus, LeadSource, ViewMode, CallLog, Branch } from './types';

// Mock Data
const MOCK_LEADS: Lead[] = [
  {
    id: '1',
    name: 'John Doe',
    jobTitle: 'CTO',
    city: 'New York',
    billValue: 15000,
    franchiseFee: 5000,
    adFee: 2000,
    totalValue: 22000,
    phone: '+1234567890',
    email: 'john@tech.com',
    source: LeadSource.GOOGLE,
    status: LeadStatus.FOLLOW_UP,
    priority: 'HOT',
    nextFollowUp: new Date().toISOString(),
    notes: 'Interested in the Enterprise plan. Needs approval from CEO.',
    assignedTo: 'Agent A'
  },
  {
    id: '2',
    name: 'Sarah Smith',
    jobTitle: 'Marketing Director',
    city: 'Austin',
    billValue: 8000,
    franchiseFee: 2000,
    adFee: 1000,
    totalValue: 11000,
    phone: '+1987654321',
    email: 'sarah@creative.com',
    source: LeadSource.REFERRAL,
    status: LeadStatus.NEW,
    priority: 'WARM',
    notes: 'Referral from Mike. Looking for CRM integration.',
    assignedTo: 'Agent A'
  },
  {
    id: '3',
    name: 'Michael Brown',
    jobTitle: 'Broker',
    city: 'Chicago',
    billValue: 30000,
    franchiseFee: 10000,
    adFee: 5000,
    totalValue: 45000,
    phone: '+1122334455',
    email: 'mike@realty.com',
    source: LeadSource.FACEBOOK,
    status: LeadStatus.PROPOSAL,
    priority: 'HOT',
    nextFollowUp: new Date(Date.now() - 86400000).toISOString(), // Yesterday
    notes: 'Sent proposal. Follow up on pricing negotiation.',
    assignedTo: 'Agent B'
  }
];

const MOCK_CALL_LOGS: CallLog[] = [
  {
    id: 'c1',
    leadId: '1',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
    durationSeconds: 125,
    outcome: 'CONNECTED',
    summary: 'Discussed enterprise pricing tiers'
  },
  {
    id: 'c2',
    leadId: '1',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(), // 26 hours ago
    durationSeconds: 0,
    outcome: 'MISSED'
  },
  {
    id: 'c3',
    leadId: '3',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
    durationSeconds: 340,
    outcome: 'CONNECTED',
    summary: 'Proposal walkthrough'
  },
  {
    id: 'c4',
    leadId: '2',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 mins ago
    durationSeconds: 45,
    outcome: 'VOICEMAIL',
    summary: 'Left msg regarding intro'
  }
];

const INITIAL_BRANCHES: Branch[] = [
  { id: '1', name: 'Corporate HQ', city: 'New York', zone: 'North-East' },
  { id: '2', name: 'Tech Innovation Hub', city: 'San Francisco', zone: 'West Coast' },
  { id: '3', name: 'Southern Operations', city: 'Austin', zone: 'South-Central' },
];

interface CurrentUser {
    name: string;
    role: string;
    email: string;
}

const LoginScreen = ({ onLogin }: { onLogin: () => void }) => {
    const [email, setEmail] = useState('john@jkzig.com');
    const [password, setPassword] = useState('password');

    return (
        <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-sans animate-fade-in">
            <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-gray-100">
            <div className="text-center mb-8">
                <div className="w-16 h-16 bg-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-200 transform -rotate-6">
                    <svg viewBox="0 0 24 24" className="w-10 h-10 text-white" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="4 12 8 18 14 6 20 12"></polyline>
                    </svg>
                </div>
                <h1 className="text-2xl font-bold text-gray-900">Welcome Back</h1>
                <p className="text-gray-500 mt-1">Sign in to JK ZIG Lead Management</p>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); onLogin(); }} className="space-y-5">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Email Address</label>
                    <input 
                        type="email" 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-gray-50 focus:bg-white" 
                        required
                    />
                </div>
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1.5">Password</label>
                    <input 
                        type="password" 
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all bg-gray-50 focus:bg-white" 
                        required
                    />
                </div>
                <button className="w-full bg-indigo-900 text-white py-3.5 rounded-xl font-bold hover:bg-indigo-800 transition-transform active:scale-[0.98] shadow-md">
                    Sign In
                </button>
                <div className="text-center mt-4">
                    <a href="#" className="text-sm text-indigo-600 font-semibold hover:underline">Forgot Password?</a>
                </div>
            </form>
            </div>
        </div>
    );
};

const App: React.FC = () => {
  const [user, setUser] = useState<CurrentUser | null>({
      name: 'John Doe',
      role: 'Sales Manager',
      email: 'john@jkzig.com'
  });

  const [currentView, setCurrentView] = useState<ViewMode>('DASHBOARD');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [leads, setLeads] = useState<Lead[]>(MOCK_LEADS);
  const [branches, setBranches] = useState<Branch[]>(INITIAL_BRANCHES);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isAddModalOpen, setAddModalOpen] = useState(false);

  const handleLogin = () => {
      setUser({
          name: 'John Doe',
          role: 'Sales Manager',
          email: 'john@jkzig.com'
      });
  };

  const handleLogout = () => {
      setUser(null);
  };

  const handleLeadSelect = (lead: Lead) => {
    setSelectedLead(lead);
  };

  const handleLeadUpdate = (id: string, status: LeadStatus) => {
    setLeads(leads.map(l => l.id === id ? { ...l, status } : l));
    setSelectedLead(null); // Close detail view
  };

  const handleAddLead = (leadData: Partial<Lead>) => {
    const newLead: Lead = {
      id: Date.now().toString(),
      status: LeadStatus.NEW,
      assignedTo: user?.name || 'Me',
      nextFollowUp: new Date().toISOString(),
      name: leadData.name || 'Unknown',
      jobTitle: leadData.jobTitle || 'Unknown',
      city: leadData.city || '',
      phone: leadData.phone || '',
      email: leadData.email || '',
      billValue: leadData.billValue || 0,
      franchiseFee: leadData.franchiseFee || 0,
      adFee: leadData.adFee || 0,
      totalValue: leadData.totalValue || 0,
      source: leadData.source || LeadSource.WALKIN,
      priority: leadData.priority || 'WARM',
      notes: leadData.notes || ''
    };
    setLeads([newLead, ...leads]);
    setAddModalOpen(false);
    // Optionally switch to leads view to see it
    setCurrentView('LEADS');
  };

  const handleImportLeads = (importedLeads: Lead[]) => {
      setLeads(prev => [...importedLeads, ...prev]);
  };

  const handleAddBranch = (branch: Omit<Branch, 'id'>) => {
    const newBranch: Branch = {
      ...branch,
      id: Date.now().toString()
    };
    setBranches([...branches, newBranch]);
  };

  const handleDeleteBranch = (id: string) => {
    if (confirm('Are you sure you want to delete this branch location?')) {
      setBranches(branches.filter(b => b.id !== id));
    }
  };

  const renderContent = () => {
    if (selectedLead) {
      const callLogs = MOCK_CALL_LOGS.filter(log => log.leadId === selectedLead.id);
      return (
        <LeadDetail 
          lead={selectedLead} 
          callLogs={callLogs}
          onBack={() => setSelectedLead(null)}
          onUpdateStatus={handleLeadUpdate}
        />
      );
    }

    switch (currentView) {
      case 'DASHBOARD':
        return <Dashboard leads={leads} />;
      case 'LEADS':
        return <LeadList leads={leads} onSelectLead={handleLeadSelect} onImportLeads={handleImportLeads} />;
      case 'ATTENDANCE':
        return <AttendanceView userName={user?.name || 'Employee'} />;
      case 'EMPLOYEES':
        return <EmployeeView branches={branches} />;
      case 'REPORTS':
        return <ReportsView />;
      case 'SETTINGS':
        return (
          <SettingsView 
            branches={branches} 
            onAddBranch={handleAddBranch} 
            onDeleteBranch={handleDeleteBranch} 
          />
        );
      default:
        return <Dashboard leads={leads} />;
    }
  };

  if (!user) {
      return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden font-sans">
      <AddLeadModal 
        isOpen={isAddModalOpen} 
        onClose={() => setAddModalOpen(false)} 
        onSave={handleAddLead} 
      />

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 bg-indigo-900 text-white transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
             <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-lg">
                 <svg viewBox="0 0 24 24" className="w-6 h-6 text-indigo-900" fill="none" stroke="currentColor" strokeWidth="3">
                     <polyline points="4 12 8 18 14 6 20 12"></polyline>
                 </svg>
             </div>
             <h1 className="text-xl font-bold tracking-tight">JK ZIG</h1>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-indigo-300">
             <X size={24} />
          </button>
        </div>

        <nav className="mt-6 px-4 space-y-2">
          <button 
            onClick={() => { setCurrentView('DASHBOARD'); setSelectedLead(null); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'DASHBOARD' && !selectedLead ? 'bg-indigo-700 shadow-lg' : 'text-indigo-200 hover:bg-indigo-800'}`}
          >
            <LayoutDashboard size={20} />
            <span className="font-medium">Dashboard</span>
          </button>
          
          <button 
            onClick={() => { setCurrentView('LEADS'); setSelectedLead(null); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'LEADS' || selectedLead ? 'bg-indigo-700 shadow-lg' : 'text-indigo-200 hover:bg-indigo-800'}`}
          >
            <Users size={20} />
            <span className="font-medium">Leads</span>
          </button>

          <button 
            onClick={() => { setCurrentView('ATTENDANCE'); setSelectedLead(null); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'ATTENDANCE' ? 'bg-indigo-700 shadow-lg' : 'text-indigo-200 hover:bg-indigo-800'}`}
          >
            <MapPin size={20} />
            <span className="font-medium">Attendance</span>
          </button>

          <button 
            onClick={() => { setCurrentView('EMPLOYEES'); setSelectedLead(null); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'EMPLOYEES' ? 'bg-indigo-700 shadow-lg' : 'text-indigo-200 hover:bg-indigo-800'}`}
          >
            <Briefcase size={20} />
            <span className="font-medium">Employees</span>
          </button>

          <button 
            onClick={() => { setCurrentView('REPORTS'); setSelectedLead(null); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'REPORTS' ? 'bg-indigo-700 shadow-lg' : 'text-indigo-200 hover:bg-indigo-800'}`}
          >
            <FileText size={20} />
            <span className="font-medium">Reports</span>
          </button>

          <button 
            onClick={() => { setCurrentView('SETTINGS'); setSelectedLead(null); setSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${currentView === 'SETTINGS' ? 'bg-indigo-700 shadow-lg' : 'text-indigo-200 hover:bg-indigo-800'}`}
          >
            <Settings size={20} />
            <span className="font-medium">Settings</span>
          </button>
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-6">
             <div className="bg-indigo-800 rounded-xl p-4 flex items-center justify-between gap-2 shadow-lg border border-indigo-700">
                 <div className="flex items-center gap-3 overflow-hidden">
                     <div className="w-10 h-10 rounded-full bg-indigo-500 flex-shrink-0 flex items-center justify-center font-bold text-white shadow-inner">
                         {user.name.charAt(0)}
                     </div>
                     <div className="min-w-0">
                         <p className="text-sm font-bold truncate">{user.name}</p>
                         <p className="text-xs text-indigo-300 truncate">{user.role}</p>
                     </div>
                 </div>
                 <button 
                    onClick={handleLogout}
                    className="p-2 text-indigo-300 hover:text-white hover:bg-indigo-700 rounded-lg transition-colors" 
                    title="Log Out"
                 >
                    <LogOut size={18} />
                 </button>
             </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-4 lg:px-8 flex-shrink-0 z-30">
           <div className="flex items-center gap-4">
               <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                   <Menu size={24} />
               </button>
               <h2 className="text-xl font-bold text-gray-800 hidden md:block">
                   {selectedLead ? 'Lead Details' : currentView.charAt(0) + currentView.slice(1).toLowerCase()}
               </h2>
           </div>

           <div className="flex items-center gap-4">
               <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full">
                   <Bell size={20} />
                   <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
               </button>
               {currentView !== 'ATTENDANCE' && currentView !== 'EMPLOYEES' && currentView !== 'REPORTS' && (
                <button 
                    onClick={() => setAddModalOpen(true)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm active:transform active:scale-95"
                >
                    <Plus size={16} />
                    <span className="hidden sm:inline">Add Lead</span>
                </button>
               )}
           </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden relative">
           {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
