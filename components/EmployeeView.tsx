

import React, { useState, useEffect } from 'react';
import { UserPlus, Users, Search, ChevronRight, Upload, CreditCard, Briefcase, User, FileText, Check, X, Calendar, Pencil, Trash2, Building } from 'lucide-react';
import { Employee, Branch } from '../types';

const MOCK_EMPLOYEES: Employee[] = [
  {
    id: '1',
    firstName: 'Alice',
    lastName: 'Johnson',
    email: 'alice@company.com',
    phone: '+1 555-0123',
    department: 'Sales',
    role: 'Senior Agent',
    branch: 'New York HQ',
    paymentCycle: 'Monthly',
    salary: 5000,
    joiningDate: '2024-01-15',
    aadharNumber: 'XXXX-XXXX-1234',
    panNumber: 'ABCDE1234F',
    bankAccount: '1234567890',
    ifscCode: 'HDFC0001234',
    status: 'ACTIVE',
    workingHours: 'Fixed'
  }
];

interface EmployeeViewProps {
  branches: Branch[];
}

export const EmployeeView: React.FC<EmployeeViewProps> = ({ branches }) => {
  const [view, setView] = useState<'LIST' | 'ONBOARDING'>('LIST');
  
  // Initialize from local storage or fallback to mock data
  const [employees, setEmployees] = useState<Employee[]>(() => {
    try {
      const saved = localStorage.getItem('jk_zig_employees');
      return saved ? JSON.parse(saved) : MOCK_EMPLOYEES;
    } catch (e) {
      return MOCK_EMPLOYEES;
    }
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Save to local storage whenever employees change
  useEffect(() => {
    localStorage.setItem('jk_zig_employees', JSON.stringify(employees));
  }, [employees]);

  // Form State
  const [formData, setFormData] = useState<Partial<Employee>>({
    firstName: '', lastName: '', email: '', phone: '',
    department: '', role: 'Employee', branch: '', paymentCycle: 'Monthly',
    salary: 0, joiningDate: new Date().toISOString().split('T')[0],
    aadharNumber: '', panNumber: '',
    bankAccount: '', ifscCode: '',
    status: 'ONBOARDING',
    workingHours: 'Fixed'
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({
        firstName: '', lastName: '', email: '', phone: '',
        department: '', role: 'Employee', branch: '', paymentCycle: 'Monthly',
        salary: 0, joiningDate: new Date().toISOString().split('T')[0],
        aadharNumber: '', panNumber: '',
        bankAccount: '', ifscCode: '',
        status: 'ONBOARDING',
        workingHours: 'Fixed'
    });
    setEditingId(null);
    setSearchTerm('');
    setView('LIST');
  };

  const handleEdit = (employee: Employee) => {
      setFormData(employee);
      setEditingId(employee.id);
      setView('ONBOARDING');
  };

  const handleDelete = (id: string) => {
      if (window.confirm('Are you sure you want to delete this employee? This action cannot be undone.')) {
          setEmployees(prev => prev.filter(emp => emp.id !== id));
      }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
        if (editingId) {
            // Update Existing
            setEmployees(prev => prev.map(emp => 
                emp.id === editingId ? { 
                    ...emp,
                    ...formData as Employee, 
                    salary: Number(formData.salary) || 0,
                    id: editingId 
                } : emp
            ));
            alert('Employee updated successfully!');
        } else {
            // Create New
            const newEmployee: Employee = {
                ...formData as Employee,
                id: Date.now().toString(),
                salary: Number(formData.salary) || 0,
                status: (formData.status as any) || 'ONBOARDING',
                workingHours: (formData.workingHours as any) || 'Fixed',
                joiningDate: formData.joiningDate || new Date().toISOString().split('T')[0],
                aadharNumber: formData.aadharNumber || '',
                panNumber: formData.panNumber || '',
                bankAccount: formData.bankAccount || '',
                ifscCode: formData.ifscCode || '',
                firstName: formData.firstName || 'Unknown',
                lastName: formData.lastName || '',
                email: formData.email || '',
                phone: formData.phone || '',
                department: formData.department || 'General',
                role: formData.role || 'Employee',
                branch: formData.branch || '',
                paymentCycle: formData.paymentCycle || 'Monthly'
            };
            setEmployees(prev => [newEmployee, ...prev]);
            alert('Employee onboarded successfully!');
        }
        resetForm();
    } catch (err) {
        console.error(err);
        alert('Failed to save employee. Please check the inputs.');
    }
  };

  const renderList = () => (
    <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h2 className="text-xl font-bold text-gray-900">Employee Directory</h2>
                <p className="text-sm text-gray-500">Manage your team members and onboarding.</p>
            </div>
            <button 
                onClick={() => {
                    resetForm();
                    setView('ONBOARDING');
                }}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium hover:bg-indigo-700 shadow-sm transition-colors"
            >
                <UserPlus size={18} /> Onboard New Employee
            </button>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search employees..." 
                  className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Name</th>
                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Role</th>
                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Department</th>
                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Branch</th>
                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase">Status</th>
                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                    {employees.filter(emp => 
                        (emp.firstName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) || 
                        (emp.lastName?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                        (emp.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
                    ).map(emp => (
                        <tr key={emp.id} className="hover:bg-gray-50 transition-colors group">
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
                                        {(emp.firstName?.[0] || '')}{(emp.lastName?.[0] || '')}
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-900 text-sm">{emp.firstName} {emp.lastName}</p>
                                        <p className="text-xs text-gray-500">{emp.email}</p>
                                        <p className="text-xs text-gray-400">{emp.workingHours || 'Fixed'}</p>
                                    </div>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">{emp.role}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{emp.department}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{emp.branch || '-'}</td>
                            <td className="px-6 py-4">
                                <span className={`px-2 py-1 rounded-full text-xs font-bold ${emp.status === 'ACTIVE' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                    {emp.status}
                                </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                        onClick={() => handleEdit(emp)}
                                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                        title="Edit"
                                    >
                                        <Pencil size={16} />
                                    </button>
                                    <button 
                                        onClick={() => handleDelete(emp.id)}
                                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Delete"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </td>
                        </tr>
                    ))}
                    {employees.length === 0 && (
                         <tr>
                            <td colSpan={6} className="px-6 py-8 text-center text-gray-400 text-sm">
                                No employees found. Click "Onboard New Employee" to add one.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
  );

  const renderOnboardingForm = () => (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
        <div className="flex items-center gap-2 mb-6">
            <button onClick={resetForm} className="text-gray-500 hover:text-gray-700">
                Employees
            </button>
            <ChevronRight size={16} className="text-gray-400" />
            <span className="font-bold text-gray-900">{editingId ? 'Edit Employee' : 'New Employee Onboarding'}</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* 1. Personal Information */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-indigo-50 px-6 py-3 border-b border-indigo-100 flex items-center gap-2">
                    <User className="text-indigo-600" size={18} />
                    <h3 className="font-bold text-indigo-900">Personal Information</h3>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                        <input 
                            required
                            name="firstName"
                            value={formData.firstName}
                            onChange={handleInputChange}
                            type="text" 
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="John"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                        <input 
                            required
                            name="lastName"
                            value={formData.lastName}
                            onChange={handleInputChange}
                            type="text" 
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="Doe"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                        <input 
                            required
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            type="email" 
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="john@company.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                        <input 
                            required
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            type="tel" 
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="+1 555-0000"
                        />
                    </div>
                </div>
            </div>

            {/* 2. Employment Details */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-indigo-50 px-6 py-3 border-b border-indigo-100 flex items-center gap-2">
                    <Briefcase className="text-indigo-600" size={18} />
                    <h3 className="font-bold text-indigo-900">Employment Details</h3>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                        <select 
                            name="department"
                            value={formData.department}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                        >
                            <option value="">Select Department</option>
                            <option value="Sales">Sales</option>
                            <option value="Marketing">Marketing</option>
                            <option value="Support">Support</option>
                            <option value="Engineering">Engineering</option>
                            <option value="HR">HR</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                        <select 
                             name="role"
                             value={formData.role}
                             onChange={handleInputChange}
                             className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                        >
                            <option value="Employee">Employee</option>
                            <option value="Manager">Manager</option>
                            <option value="Intern">Intern</option>
                            <option value="Contractor">Contractor</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Branch Location</label>
                        <div className="relative">
                            <Building className="absolute left-3 top-2.5 text-gray-400" size={16} />
                            <select 
                                name="branch"
                                value={formData.branch || ''}
                                onChange={handleInputChange}
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                            >
                                <option value="">Select Branch</option>
                                {branches.map(branch => (
                                    <option key={branch.id} value={branch.name}>
                                        {branch.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Payment Cycle</label>
                         <select 
                             name="paymentCycle"
                             value={formData.paymentCycle}
                             onChange={handleInputChange}
                             className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                        >
                            <option value="Monthly">Monthly</option>
                            <option value="Bi-Weekly">Bi-Weekly</option>
                            <option value="Weekly">Weekly</option>
                        </select>
                    </div>
                    <div>
                         <label className="block text-sm font-medium text-gray-700 mb-1">Salary Amount (Per Cycle)</label>
                         <div className="relative">
                             <span className="absolute left-3 top-2 text-gray-500 font-bold">$</span>
                             <input 
                                name="salary"
                                value={formData.salary || ''}
                                onChange={handleInputChange}
                                type="number" 
                                className="w-full pl-8 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="0.00"
                            />
                         </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Joining Date</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-2.5 text-gray-400" size={18} />
                            <input 
                                required
                                name="joiningDate"
                                value={formData.joiningDate}
                                onChange={handleInputChange}
                                type="date" 
                                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select 
                             name="status"
                             value={formData.status}
                             onChange={handleInputChange}
                             className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                        >
                            <option value="ONBOARDING">Onboarding</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Working Hours</label>
                         <select 
                             name="workingHours"
                             value={formData.workingHours || 'Fixed'}
                             onChange={handleInputChange}
                             className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                        >
                            <option value="Fixed">Fixed</option>
                            <option value="Flexible">Flexible</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* 3. KYC Documents */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-indigo-50 px-6 py-3 border-b border-indigo-100 flex items-center gap-2">
                    <FileText className="text-indigo-600" size={18} />
                    <h3 className="font-bold text-indigo-900">KYC Documents</h3>
                </div>
                <div className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Aadhar Number</label>
                            <input 
                                name="aadharNumber"
                                value={formData.aadharNumber}
                                onChange={handleInputChange}
                                type="text" 
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="XXXX-XXXX-XXXX"
                            />
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">PAN Number</label>
                            <input 
                                name="panNumber"
                                value={formData.panNumber}
                                onChange={handleInputChange}
                                type="text" 
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                placeholder="ABCDE1234F"
                            />
                        </div>
                    </div>
                    
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center text-center hover:bg-gray-50 transition-colors cursor-pointer">
                        <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mb-3 text-indigo-600">
                            <Upload size={24} />
                        </div>
                        <p className="text-sm font-bold text-gray-700">Upload Documents</p>
                        <p className="text-xs text-gray-500 mt-1">Click to upload Aadhar & PAN scans (PDF, JPG, PNG)</p>
                    </div>
                </div>
            </div>

            {/* 4. Banking Details */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="bg-indigo-50 px-6 py-3 border-b border-indigo-100 flex items-center gap-2">
                    <CreditCard className="text-indigo-600" size={18} />
                    <h3 className="font-bold text-indigo-900">Banking Details</h3>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                        <input 
                            name="bankAccount"
                            value={formData.bankAccount}
                            onChange={handleInputChange}
                            type="text" 
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="1234567890"
                        />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">IFSC Code</label>
                        <input 
                            name="ifscCode"
                            value={formData.ifscCode}
                            onChange={handleInputChange}
                            type="text" 
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                            placeholder="HDFC0001234"
                        />
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-4 pt-4">
                <button 
                    type="button" 
                    onClick={resetForm}
                    className="px-6 py-3 rounded-xl border border-gray-300 text-gray-700 font-bold hover:bg-gray-50"
                >
                    Cancel
                </button>
                <button 
                    type="submit"
                    className="px-8 py-3 rounded-xl bg-indigo-600 text-white font-bold shadow-lg hover:bg-indigo-700 transform active:scale-95 transition-all flex items-center gap-2"
                >
                    <Check size={20} /> {editingId ? 'Update Employee' : 'Complete Onboarding'}
                </button>
            </div>

        </form>
    </div>
  );

  return (
    <div className="h-full flex flex-col bg-gray-50 animate-fade-in">
         <div className="p-6 flex-1 overflow-y-auto">
             {view === 'LIST' ? renderList() : renderOnboardingForm()}
         </div>
    </div>
  );
};
