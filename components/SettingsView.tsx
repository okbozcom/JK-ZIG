

import React, { useState } from 'react';
import { 
  Users, Shield, Check, Plus, Search, MoreVertical, 
  Mail, Trash2, Lock, UserCheck, AlertCircle, X,
  Building, MapPin, Globe, Briefcase
} from 'lucide-react';
import { Branch } from '../types';

type Role = 'ADMIN' | 'MANAGER' | 'AGENT';

interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: 'ACTIVE' | 'INACTIVE';
  lastActive: string;
}

const INITIAL_STAFF: StaffMember[] = [
  { id: '1', name: 'John Doe', email: 'john@company.com', role: 'ADMIN', status: 'ACTIVE', lastActive: 'Now' },
  { id: '2', name: 'Sarah Smith', email: 'sarah@company.com', role: 'MANAGER', status: 'ACTIVE', lastActive: '2h ago' },
  { id: '3', name: 'Mike Jones', email: 'mike@company.com', role: 'AGENT', status: 'ACTIVE', lastActive: '5m ago' },
];

const ROLE_DEFINITIONS = {
  ADMIN: {
    label: 'Administrator',
    description: 'Full access to all settings and data.',
    color: 'bg-purple-100 text-purple-700',
    permissions: ['Full System Access', 'Manage Billing', 'Manage Staff', 'Delete Data']
  },
  MANAGER: {
    label: 'Sales Manager',
    description: 'Can manage team and view all leads.',
    color: 'bg-blue-100 text-blue-700',
    permissions: ['View All Leads', 'Assign Leads', 'Team Analytics', 'Export Reports']
  },
  AGENT: {
    label: 'Sales Agent',
    description: 'Focus on assigned leads and calling.',
    color: 'bg-green-100 text-green-700',
    permissions: ['View Assigned Leads', 'Update Status', 'Make Calls', 'Personal Stats']
  }
};

interface SettingsViewProps {
  branches: Branch[];
  onAddBranch: (branch: Omit<Branch, 'id'>) => void;
  onDeleteBranch: (id: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ branches, onAddBranch, onDeleteBranch }) => {
  const [activeTab, setActiveTab] = useState('GENERAL');
  
  // Team State
  const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
  const [showAddStaffModal, setShowAddStaffModal] = useState(false);
  const [staffSearchTerm, setStaffSearchTerm] = useState('');

  // General/Branch State
  const [showAddBranchModal, setShowAddBranchModal] = useState(false);

  // --- Team Handlers ---
  const handleAddStaff = (member: Omit<StaffMember, 'id' | 'status' | 'lastActive'>) => {
    const newMember: StaffMember = {
      ...member,
      id: Date.now().toString(),
      status: 'ACTIVE',
      lastActive: 'Never'
    };
    setStaff([...staff, newMember]);
    setShowAddStaffModal(false);
  };

  const handleDeleteStaff = (id: string) => {
    if (confirm('Are you sure you want to remove this user?')) {
      setStaff(staff.filter(s => s.id !== id));
    }
  };

  // --- Branch Handlers ---
  const handleSaveBranch = (branch: Omit<Branch, 'id'>) => {
    onAddBranch(branch);
    setShowAddBranchModal(false);
  };

  const renderGeneralSettings = () => (
    <div className="max-w-5xl mx-auto space-y-8">
       {/* Organization Info */}
       <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Briefcase size={20} className="text-indigo-600"/> Organization Profile
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
              <input type="text" defaultValue="JK ZIG Solutions" className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Support Email</label>
              <input type="email" defaultValue="admin@jkzig.com" className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
          </div>
       </div>

       {/* Branch Locations */}
       <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Branch Locations</h2>
              <p className="text-sm text-gray-500">Manage office locations for employee assignment and attendance.</p>
            </div>
            <button 
              onClick={() => setShowAddBranchModal(true)}
              className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 font-medium hover:bg-gray-50 transition-colors shadow-sm"
            >
              <Plus size={18} /> Add Location
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
                    <th className="px-6 py-4 font-semibold">Branch Name</th>
                    <th className="px-6 py-4 font-semibold">City</th>
                    <th className="px-6 py-4 font-semibold">Zone/Region</th>
                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {branches.map((branch) => (
                    <tr key={branch.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                         <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                               <Building size={16} />
                            </div>
                            <span className="font-bold text-gray-900 text-sm">{branch.name}</span>
                         </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                         <div className="flex items-center gap-2">
                            <MapPin size={14} className="text-gray-400" />
                            {branch.city}
                         </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                            <Globe size={14} className="text-gray-400" />
                            {branch.zone}
                         </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => onDeleteBranch(branch.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {branches.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-8 text-center text-gray-400 text-sm">
                        No branch locations found. Add one to get started.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
          </div>
       </div>
    </div>
  );

  const renderTeamSettings = () => (
    <div className="max-w-5xl mx-auto space-y-6">
            
      {/* Header & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Team Management</h2>
          <p className="text-sm text-gray-500">Manage access, roles, and permissions for your team.</p>
        </div>
        <button 
          onClick={() => setShowAddStaffModal(true)}
          className="bg-indigo-600 text-white px-4 py-2.5 rounded-lg flex items-center gap-2 font-medium hover:bg-indigo-700 transition-colors shadow-sm"
        >
          <Plus size={18} /> Add Staff Member
        </button>
      </div>

      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 text-gray-400" size={18} />
          <input 
            type="text" 
            placeholder="Search by name or email..." 
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
            value={staffSearchTerm}
            onChange={(e) => setStaffSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Staff List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-100">
              <th className="px-6 py-4 font-semibold">User</th>
              <th className="px-6 py-4 font-semibold">Role</th>
              <th className="px-6 py-4 font-semibold">Status</th>
              <th className="px-6 py-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {staff
              .filter(s => s.name.toLowerCase().includes(staffSearchTerm.toLowerCase()) || s.email.toLowerCase().includes(staffSearchTerm.toLowerCase()))
              .map((member) => (
              <tr key={member.id} className="hover:bg-gray-50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm">
                      {member.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 text-sm">{member.name}</p>
                      <p className="text-xs text-gray-500">{member.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${ROLE_DEFINITIONS[member.role].color}`}>
                    <Shield size={12} />
                    {ROLE_DEFINITIONS[member.role].label}
                  </span>
                </td>
                <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${member.status === 'ACTIVE' ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                      <span className="text-sm text-gray-600 capitalize">{member.status.toLowerCase()}</span>
                    </div>
                    <span className="text-xs text-gray-400">Active {member.lastActive}</span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button 
                    onClick={() => handleDeleteStaff(member.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-gray-50 animate-fade-in">
      {/* Header */}
      <div className="bg-white border-b px-8 pt-8 pb-0">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>
        <div className="flex gap-8">
          {['GENERAL', 'TEAM', 'BILLING', 'INTEGRATIONS'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab 
                  ? 'border-indigo-600 text-indigo-600' 
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab === 'TEAM' ? 'Staff & Roles' : tab.charAt(0) + tab.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8">
        {activeTab === 'GENERAL' ? renderGeneralSettings() :
         activeTab === 'TEAM' ? renderTeamSettings() : (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <Lock size={48} className="mb-4 opacity-50" />
            <h3 className="text-lg font-medium text-gray-600">Restricted Area</h3>
            <p className="text-sm">This section is under development.</p>
          </div>
        )}
      </div>

      {/* Add Staff Modal */}
      {showAddStaffModal && (
        <AddStaffModal onClose={() => setShowAddStaffModal(false)} onSave={handleAddStaff} />
      )}

      {/* Add Branch Modal */}
      {showAddBranchModal && (
        <AddBranchModal onClose={() => setShowAddBranchModal(false)} onSave={handleSaveBranch} />
      )}
    </div>
  );
};

interface AddStaffModalProps {
  onClose: () => void;
  onSave: (data: { name: string; email: string; role: Role }) => void;
}

const AddStaffModal: React.FC<AddStaffModalProps> = ({ onClose, onSave }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('AGENT');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ name, email, role });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="font-bold text-gray-800">Add Team Member</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
        </div>
        
        <div className="flex flex-col md:flex-row">
           {/* Form */}
           <form onSubmit={handleSubmit} className="flex-1 p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <div className="relative">
                  <UserCheck className="absolute left-3 top-3 text-gray-400" size={18} />
                  <input 
                    required
                    type="text" 
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="e.g. Alice Johnson"
                    value={name}
                    onChange={e => setName(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
                  <input 
                    required
                    type="email" 
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                    placeholder="e.g. alice@company.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Role</label>
                <div className="grid grid-cols-1 gap-3">
                  {(Object.keys(ROLE_DEFINITIONS) as Role[]).map((r) => (
                    <label 
                      key={r} 
                      className={`flex items-center p-3 rounded-xl border-2 cursor-pointer transition-all ${
                        role === r 
                          ? 'border-indigo-600 bg-indigo-50' 
                          : 'border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="role" 
                        className="sr-only" 
                        checked={role === r} 
                        onChange={() => setRole(r)} 
                      />
                      <div className={`w-5 h-5 rounded-full border-2 mr-3 flex items-center justify-center ${role === r ? 'border-indigo-600' : 'border-gray-300'}`}>
                        {role === r && <div className="w-2.5 h-2.5 rounded-full bg-indigo-600" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                           <span className={`text-sm font-bold ${role === r ? 'text-indigo-900' : 'text-gray-700'}`}>
                             {ROLE_DEFINITIONS[r].label}
                           </span>
                        </div>
                        <p className="text-xs text-gray-500">{ROLE_DEFINITIONS[r].description}</p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                 <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-transform active:scale-95">
                   Send Invite & Create Account
                 </button>
              </div>
           </form>

           {/* Role Preview Side Panel */}
           <div className="w-full md:w-64 bg-gray-50 p-6 border-l border-gray-100">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-4">Role Permissions</h4>
              <div className="space-y-3">
                 <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${ROLE_DEFINITIONS[role].color} mb-2`}>
                   {ROLE_DEFINITIONS[role].label}
                 </div>
                 <ul className="space-y-2">
                   {ROLE_DEFINITIONS[role].permissions.map((perm, idx) => (
                     <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                       <Check size={16} className="text-green-500 mt-0.5 shrink-0" />
                       <span className="leading-tight">{perm}</span>
                     </li>
                   ))}
                 </ul>
                 
                 <div className="mt-6 pt-6 border-t border-gray-200">
                   <div className="flex items-start gap-2 text-xs text-gray-500 bg-blue-50 p-3 rounded-lg">
                     <AlertCircle size={16} className="text-blue-500 shrink-0" />
                     <p>User will receive an email to set their password.</p>
                   </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

interface AddBranchModalProps {
  onClose: () => void;
  onSave: (data: { name: string; city: string; zone: string }) => void;
}

const AddBranchModal: React.FC<AddBranchModalProps> = ({ onClose, onSave }) => {
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [zone, setZone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ name, city, zone });
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h3 className="font-bold text-gray-800">Add Branch Location</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={20}/></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Branch Name</label>
              <div className="relative">
                <Building className="absolute left-3 top-3 text-gray-400" size={18} />
                <input 
                  required
                  type="text" 
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. Head Office"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                <input 
                  required
                  type="text" 
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. New York"
                  value={city}
                  onChange={e => setCity(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Zone / Region</label>
              <div className="relative">
                <Globe className="absolute left-3 top-3 text-gray-400" size={18} />
                <input 
                  required
                  type="text" 
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  placeholder="e.g. North East"
                  value={zone}
                  onChange={e => setZone(e.target.value)}
                />
              </div>
            </div>

            <div className="pt-2">
                <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-transform active:scale-95">
                  Add Location
                </button>
            </div>
        </form>
      </div>
    </div>
  );
};
