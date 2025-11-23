import React, { useState, useRef } from 'react';
import { Search, Filter, Phone, Calendar, MessageCircle, MoreVertical, User, Flame, ArrowRight, DollarSign, Download, Upload, X } from 'lucide-react';
import { Lead, LeadStatus } from '../types';

interface LeadListProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  onImportLeads: (leads: Lead[]) => void;
}

export const LeadList: React.FC<LeadListProps> = ({ leads, onSelectLead, onImportLeads }) => {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          lead.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'ALL' || lead.status === filterStatus;
    
    let matchesDate = true;
    if (startDate || endDate) {
        const leadDate = lead.nextFollowUp ? new Date(lead.nextFollowUp) : null;
        if (leadDate) {
            if (startDate) {
                const start = new Date(startDate);
                start.setHours(0, 0, 0, 0);
                if (leadDate < start) matchesDate = false;
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                if (leadDate > end) matchesDate = false;
            }
        } else if (startDate || endDate) {
            // If filtering by date but lead has no date, exclude it
            matchesDate = false;
        }
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case LeadStatus.HOT: return 'bg-red-100 text-red-700';
      case LeadStatus.NEW: return 'bg-blue-100 text-blue-700';
      case LeadStatus.CLOSED: return 'bg-green-100 text-green-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const handleExport = () => {
    // Define headers
    const headers = [
        "ID", "Name", "Job Title", "City", "Phone", "Email", 
        "Status", "Source", "Bill Value", "Franchise Fee", "Ad Fee", 
        "Total Value", "Next Follow Up", "Notes"
    ];

    // Map data to CSV rows
    const rows = leads.map(l => {
        return [
            l.id,
            `"${l.name}"`,
            `"${l.jobTitle}"`,
            `"${l.city || ''}"`,
            `"${l.phone}"`,
            `"${l.email}"`,
            l.status,
            l.source,
            l.billValue || 0,
            l.franchiseFee || 0,
            l.adFee || 0,
            l.totalValue || 0,
            l.nextFollowUp || '',
            `"${(l.notes || '').replace(/"/g, '""')}"` // Escape quotes in notes
        ].join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `leads_export_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        const content = e.target?.result as string;
        if (!content) return;

        const lines = content.split('\n');
        const newLeads: Lead[] = [];

        // Simple CSV parser (skipping header row 0)
        for (let i = 1; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) continue;
            
            // Regex to split by comma but ignore commas inside quotes
            const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(col => col.replace(/^"|"$/g, '').trim());
            
            if (cols.length < 2) continue; // Skip invalid lines

            // Map columns (assuming export format)
            // ID(0), Name(1), Job(2), City(3), Phone(4), Email(5), Status(6), Source(7), Bill(8), Franchise(9), Ad(10), Total(11), Next(12), Notes(13)
            
            const lead: Lead = {
                id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
                name: cols[1] || 'Imported Lead',
                jobTitle: cols[2] || 'Unknown',
                city: cols[3] || '',
                phone: cols[4] || '',
                email: cols[5] || '',
                status: (cols[6] as any) || 'NEW',
                source: (cols[7] as any) || 'Referral',
                billValue: parseFloat(cols[8]) || 0,
                franchiseFee: parseFloat(cols[9]) || 0,
                adFee: parseFloat(cols[10]) || 0,
                totalValue: parseFloat(cols[11]) || 0,
                nextFollowUp: cols[12] || new Date().toISOString(),
                notes: cols[13] || 'Imported from CSV',
                priority: 'WARM',
                assignedTo: 'Me'
            };
            newLeads.push(lead);
        }
        
        if (newLeads.length > 0) {
            onImportLeads(newLeads);
            alert(`Successfully imported ${newLeads.length} leads.`);
        } else {
            alert("No valid leads found in file.");
        }
        
        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const clearDateFilter = () => {
      setStartDate('');
      setEndDate('');
  }

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Filters & Search */}
      <div className="p-4 bg-white border-b sticky top-0 z-20 shadow-sm space-y-3">
        {/* Search and Status Row */}
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search leads..." 
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 md:pb-0">
            {['ALL', 'NEW', 'FOLLOW_UP', 'HOT', 'CLOSED'].map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  filterStatus === status 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {status.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Toolbar: Date Filter & Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-gray-100">
             {/* Date Filter */}
             <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-lg border border-gray-200">
                <div className="flex items-center gap-2 px-2">
                    <Calendar size={14} className="text-gray-500"/>
                    <span className="text-xs font-bold text-gray-500 uppercase">Follow Up:</span>
                </div>
                <input 
                    type="date" 
                    className="bg-white border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-indigo-500"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                />
                <span className="text-gray-400 text-xs">-</span>
                <input 
                    type="date" 
                    className="bg-white border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none focus:border-indigo-500"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                />
                {(startDate || endDate) && (
                    <button onClick={clearDateFilter} className="p-1 text-gray-400 hover:text-gray-600">
                        <X size={14} />
                    </button>
                )}
             </div>

             {/* Import/Export Actions */}
             <div className="flex gap-2">
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept=".csv" 
                    className="hidden" 
                />
                <button 
                    onClick={handleImportClick}
                    className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50 hover:border-gray-300 transition-colors"
                >
                    <Upload size={14} /> Import
                </button>
                <button 
                    onClick={handleExport}
                    className="flex items-center gap-2 px-3 py-1.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-lg text-sm hover:bg-indigo-100 transition-colors"
                >
                    <Download size={14} /> Export CSV
                </button>
             </div>
        </div>
      </div>

      {/* List Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredLeads.map((lead) => (
          <div 
            key={lead.id}
            onClick={() => onSelectLead(lead)}
            className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm hover:shadow-md transition-all cursor-pointer group relative"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold">
                  {lead.name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{lead.name}</h3>
                  <p className="text-xs text-gray-500 flex items-center gap-1">
                    {lead.jobTitle} 
                    {lead.city && <span>• {lead.city}</span>}
                    <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                    {lead.source}
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-2">
                 <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wide ${getStatusColor(lead.status)}`}>
                  {lead.status.replace('_', ' ')}
                </span>
                {lead.priority === 'HOT' && (
                  <span className="flex items-center text-xs text-red-500 font-semibold gap-1">
                    <Flame size={12} fill="currentColor" /> HOT
                  </span>
                )}
              </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-2 rounded-lg">
                <Phone size={14} className="text-indigo-500" />
                {lead.phone}
              </div>
              {lead.totalValue ? (
                  <div className="flex items-center gap-2 text-sm text-gray-900 font-bold bg-green-50 p-2 rounded-lg">
                    <DollarSign size={14} className="text-green-600" />
                    ${lead.totalValue.toLocaleString()}
                  </div>
              ) : (
                  <div className="flex items-center gap-2 text-sm text-gray-600 bg-gray-50 p-2 rounded-lg">
                    <Calendar size={14} className="text-indigo-500" />
                    {lead.nextFollowUp ? new Date(lead.nextFollowUp).toLocaleDateString() : 'No Date'}
                  </div>
              )}
            </div>

            {/* Follow Up Date Indicator (if filtered or specific) */}
            {lead.nextFollowUp && (
                <div className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                    <Calendar size={10} /> Next Follow Up: {new Date(lead.nextFollowUp).toLocaleString()}
                </div>
            )}

            {/* Quick Actions (Visible on Hover/Mobile) */}
            <div className="flex gap-2 mt-2 pt-3 border-t border-gray-50">
               <button className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-indigo-50 text-indigo-700 text-sm font-medium hover:bg-indigo-100 transition-colors">
                 <Phone size={16} /> Call
               </button>
               <button className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-green-50 text-green-700 text-sm font-medium hover:bg-green-100 transition-colors">
                 <MessageCircle size={16} /> WhatsApp
               </button>
            </div>
            
            <div className="absolute right-4 bottom-24 opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowRight className="text-gray-300" />
            </div>
          </div>
        ))}

        {filteredLeads.length === 0 && (
            <div className="text-center py-12">
                <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Filter className="text-gray-400" />
                </div>
                <h3 className="text-gray-900 font-medium">No leads found</h3>
                <p className="text-gray-500 text-sm">Try adjusting your filters or add a new lead.</p>
            </div>
        )}
      </div>
    </div>
  );
};