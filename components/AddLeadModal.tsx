import React, { useState, useEffect } from 'react';
import { X, User, Briefcase, Phone, Mail, FileText, Target, Zap, Calendar, Clock, MapPin, DollarSign, Calculator } from 'lucide-react';
import { Lead, LeadSource, LeadStatus } from '../types';

interface AddLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (lead: Partial<Lead>) => void;
}

export const AddLeadModal: React.FC<AddLeadModalProps> = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    jobTitle: '',
    city: '',
    phone: '',
    email: '',
    billValue: '',
    franchiseFee: '',
    adFee: '',
    source: LeadSource.GOOGLE,
    priority: 'WARM' as 'HOT' | 'WARM' | 'COLD',
    notes: '',
    nextCallDate: '',
    nextCallTime: ''
  });

  const [totalValue, setTotalValue] = useState(0);

  useEffect(() => {
    const bill = parseFloat(formData.billValue) || 0;
    const franchise = parseFloat(formData.franchiseFee) || 0;
    const ad = parseFloat(formData.adFee) || 0;
    setTotalValue(bill + franchise + ad);
  }, [formData.billValue, formData.franchiseFee, formData.adFee]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let nextFollowUp: string | undefined = undefined;
    if (formData.nextCallDate) {
        const time = formData.nextCallTime || '09:00';
        // Create date object handling local timezone
        const dateObj = new Date(`${formData.nextCallDate}T${time}`);
        if (!isNaN(dateObj.getTime())) {
            nextFollowUp = dateObj.toISOString();
        }
    }

    onSave({
        name: formData.name,
        jobTitle: formData.jobTitle,
        city: formData.city,
        phone: formData.phone,
        email: formData.email,
        billValue: parseFloat(formData.billValue) || 0,
        franchiseFee: parseFloat(formData.franchiseFee) || 0,
        adFee: parseFloat(formData.adFee) || 0,
        totalValue: totalValue,
        source: formData.source,
        priority: formData.priority,
        notes: formData.notes,
        nextFollowUp
    });

    setFormData({
      name: '',
      jobTitle: '',
      city: '',
      phone: '',
      email: '',
      billValue: '',
      franchiseFee: '',
      adFee: '',
      source: LeadSource.GOOGLE,
      priority: 'WARM',
      notes: '',
      nextCallDate: '',
      nextCallTime: ''
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
          <h2 className="text-lg font-bold text-gray-800">Add New Lead</h2>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-200 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto no-scrollbar">
          {/* Name & Job Title */}
          <div className="space-y-3">
            <div className="relative">
              <User className="absolute left-3 top-3 text-gray-400" size={18} />
              <input 
                required
                type="text" 
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="Full Name"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <Briefcase className="absolute left-3 top-3 text-gray-400" size={18} />
                  <input 
                    required
                    type="text" 
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    placeholder="Job Title"
                    value={formData.jobTitle}
                    onChange={e => setFormData({...formData, jobTitle: e.target.value})}
                  />
                </div>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                   <input 
                    type="text" 
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    placeholder="City"
                    value={formData.city}
                    onChange={e => setFormData({...formData, city: e.target.value})}
                  />
                </div>
            </div>
          </div>

          {/* Contact Info */}
          <div className="grid grid-cols-2 gap-3">
            <div className="relative">
              <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
              <input 
                required
                type="tel" 
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="Phone"
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div className="relative">
              <Mail className="absolute left-3 top-3 text-gray-400" size={18} />
              <input 
                type="email" 
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                placeholder="Email"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>

          {/* Financials */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-3">
             <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1">
                    <DollarSign size={12} /> Financial Value
                </h3>
             </div>
             
             <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                   <label className="text-[10px] font-bold text-gray-500 block">Bill Value</label>
                   <input 
                    type="number" 
                    min="0"
                    step="0.01"
                    className="w-full px-2 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                    placeholder="0.00"
                    value={formData.billValue}
                    onChange={e => setFormData({...formData, billValue: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                   <label className="text-[10px] font-bold text-gray-500 block">Franchise</label>
                   <input 
                    type="number" 
                    min="0"
                    step="0.01"
                    className="w-full px-2 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                    placeholder="0.00"
                    value={formData.franchiseFee}
                    onChange={e => setFormData({...formData, franchiseFee: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                   <label className="text-[10px] font-bold text-gray-500 block">Ad Fee</label>
                   <input 
                    type="number" 
                    min="0"
                    step="0.01"
                    className="w-full px-2 py-2 text-sm rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                    placeholder="0.00"
                    value={formData.adFee}
                    onChange={e => setFormData({...formData, adFee: e.target.value})}
                  />
                </div>
             </div>
             
             <div className="flex justify-between items-center pt-3 border-t border-gray-200 mt-1">
                 <span className="text-xs font-bold text-gray-600 flex items-center gap-1">
                    <Calculator size={14} className="text-indigo-500" /> Total Value
                 </span>
                 <span className="text-base font-extrabold text-indigo-700 tracking-tight">${totalValue.toLocaleString()}</span>
             </div>
          </div>

          {/* Metadata */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1 ml-1 flex items-center gap-1">
                <Target size={12} /> Source
              </label>
              <select 
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                value={formData.source}
                onChange={e => setFormData({...formData, source: e.target.value as LeadSource})}
              >
                {Object.values(LeadSource).map(src => (
                  <option key={src} value={src}>{src}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-600 mb-1 ml-1 flex items-center gap-1">
                <Zap size={12} /> Priority
              </label>
              <select 
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                value={formData.priority}
                onChange={e => setFormData({...formData, priority: e.target.value as 'HOT'|'WARM'|'COLD'})}
              >
                <option value="HOT">🔥 Hot</option>
                <option value="WARM">👍 Warm</option>
                <option value="COLD">🧊 Cold</option>
              </select>
            </div>
          </div>

          {/* Next Follow Up */}
          <div className="grid grid-cols-2 gap-3">
            <div>
               <label className="block text-xs font-bold text-gray-600 mb-1 ml-1 flex items-center gap-1">
                <Calendar size={12} /> Next Call Date
              </label>
              <input 
                type="date" 
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={formData.nextCallDate}
                onChange={e => setFormData({...formData, nextCallDate: e.target.value})}
              />
            </div>
            <div>
               <label className="block text-xs font-bold text-gray-600 mb-1 ml-1 flex items-center gap-1">
                <Clock size={12} /> Time
              </label>
              <input 
                type="time" 
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={formData.nextCallTime}
                onChange={e => setFormData({...formData, nextCallTime: e.target.value})}
              />
            </div>
          </div>

          {/* Notes */}
          <div>
             <label className="block text-xs font-bold text-gray-600 mb-1 ml-1 flex items-center gap-1">
                <FileText size={12} /> Initial Notes
              </label>
            <textarea 
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none h-24"
              placeholder="Add any context or notes here..."
              value={formData.notes}
              onChange={e => setFormData({...formData, notes: e.target.value})}
            />
          </div>
          
          <div className="flex gap-3 pt-2">
            <button 
              type="button" 
              onClick={onClose} 
              className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="flex-1 py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-md transition-transform active:scale-95"
            >
              Create Lead
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};