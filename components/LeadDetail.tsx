import React, { useState } from 'react';
import { ArrowLeft, Phone, MessageCircle, Calendar, Clock, CheckCircle, X, Sparkles, Mic, ArrowRight, DollarSign, Briefcase } from 'lucide-react';
import { Lead, LeadStatus, CallLog } from '../types';
import { generateMessageScript } from '../services/geminiService';

interface LeadDetailProps {
  lead: Lead;
  callLogs?: CallLog[];
  onBack: () => void;
  onUpdateStatus: (id: string, status: LeadStatus) => void;
}

export const LeadDetail: React.FC<LeadDetailProps> = ({ lead, callLogs = [], onBack, onUpdateStatus }) => {
  const [script, setScript] = useState<string>('');
  const [isLoadingScript, setIsLoadingScript] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  const handleGenerateScript = async (type: string) => {
    setIsLoadingScript(true);
    const result = await generateMessageScript(lead, type);
    setScript(result);
    setIsLoadingScript(false);
  };

  const toggleRecord = () => {
      setIsRecording(!isRecording);
  }

  const formatDuration = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    if (min === 0) return `${sec}s`;
    return `${min}m ${sec}s`;
  };

  const getOutcomeColor = (outcome: string) => {
    switch (outcome) {
      case 'CONNECTED': return 'bg-green-100 text-green-600';
      case 'MISSED': return 'bg-red-100 text-red-600';
      case 'VOICEMAIL': return 'bg-orange-100 text-orange-600';
      case 'BUSY': return 'bg-yellow-100 text-yellow-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="h-full flex flex-col bg-white animate-fade-in">
      {/* Header */}
      <div className="p-4 border-b flex items-center justify-between bg-white sticky top-0 z-20">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-600">
          <ArrowLeft size={24} />
        </button>
        <h2 className="font-bold text-lg text-gray-800 truncate max-w-[200px]">{lead.name}</h2>
        <div className={`px-3 py-1 rounded-full text-xs font-bold ${
            lead.status === 'HOT' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
        }`}>
          {lead.status}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Main Actions */}
        <div className="p-6 bg-gradient-to-br from-indigo-600 to-violet-700 text-white">
          <div className="text-center mb-6">
             <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-full mx-auto flex items-center justify-center text-3xl font-bold mb-3">
               {lead.name.charAt(0)}
             </div>
             <h1 className="text-2xl font-bold">{lead.name}</h1>
             <p className="text-indigo-200 flex items-center justify-center gap-2">
                <Briefcase size={14} /> {lead.jobTitle} {lead.city && `• ${lead.city}`}
             </p>
             <p className="text-indigo-200 text-sm mt-1">{lead.phone} • {lead.email}</p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <button className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors backdrop-blur-md">
              <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                <Phone size={20} fill="white" />
              </div>
              <span className="text-xs font-medium">Call</span>
            </button>
            <button 
                onClick={() => handleGenerateScript("WhatsApp follow-up")}
                className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors backdrop-blur-md"
            >
              <div className="w-10 h-10 rounded-full bg-green-600 flex items-center justify-center">
                <MessageCircle size={20} />
              </div>
              <span className="text-xs font-medium">WhatsApp</span>
            </button>
            <button className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white/10 hover:bg-white/20 transition-colors backdrop-blur-md">
              <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center">
                <Calendar size={20} />
              </div>
              <span className="text-xs font-medium">Schedule</span>
            </button>
          </div>
        </div>

        {/* Financials Section (Detailed) */}
        <div className="p-4 bg-gray-50 border-b border-gray-100">
          <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-gray-700 flex items-center gap-1">
                <DollarSign size={14} className="text-indigo-500"/> Deal Breakdown
              </h3>
              <span className="text-lg font-extrabold text-indigo-600">${(lead.totalValue || 0).toLocaleString()}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
              <div className="bg-white p-3 rounded-lg border border-gray-100 text-center shadow-sm">
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Bill Value</p>
                <p className="text-sm font-semibold text-gray-800">${lead.billValue?.toLocaleString() || '0'}</p>
              </div>
              <div className="bg-white p-3 rounded-lg border border-gray-100 text-center shadow-sm">
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Franchise</p>
                <p className="text-sm font-semibold text-gray-800">${lead.franchiseFee?.toLocaleString() || '0'}</p>
              </div>
              <div className="bg-white p-3 rounded-lg border border-gray-100 text-center shadow-sm">
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Ad Fee</p>
                <p className="text-sm font-semibold text-gray-800">${lead.adFee?.toLocaleString() || '0'}</p>
              </div>
          </div>
        </div>

        {/* Smart Script Section */}
        <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                    <Sparkles size={16} className="text-yellow-500" />
                    AI Smart Assistant
                </h3>
                <div className="flex gap-2">
                     <button 
                        onClick={() => handleGenerateScript("Proposal Follow-up")}
                        className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded hover:bg-indigo-100"
                    >
                        Proposal
                    </button>
                    <button 
                        onClick={() => handleGenerateScript("Meeting Reminder")}
                        className="text-xs bg-indigo-50 text-indigo-600 px-2 py-1 rounded hover:bg-indigo-100"
                    >
                        Meeting
                    </button>
                </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 relative min-h-[100px]">
                {isLoadingScript ? (
                    <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
                        <Sparkles className="animate-spin mr-2" size={16} /> Generating...
                    </div>
                ) : script ? (
                    <>
                        <textarea 
                            className="w-full bg-transparent text-sm text-gray-700 outline-none resize-none h-20" 
                            value={script} 
                            readOnly
                        />
                        <div className="flex justify-end mt-2">
                            <button 
                                onClick={() => window.open(`https://wa.me/${lead.phone.replace(/\D/g,'')}?text=${encodeURIComponent(script)}`, '_blank')}
                                className="text-xs bg-green-500 text-white px-3 py-1.5 rounded-full hover:bg-green-600 flex items-center gap-1"
                            >
                                Open WhatsApp <ArrowRight size={12} />
                            </button>
                        </div>
                    </>
                ) : (
                    <div className="text-gray-400 text-sm text-center mt-4">
                        Select a context above to generate a smart message.
                    </div>
                )}
            </div>
        </div>

        {/* Past Calls Section */}
        <div className="p-6 border-b border-gray-100">
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Phone size={18} className="text-indigo-500"/>
                Past Calls
            </h3>
            {callLogs.length > 0 ? (
                <div className="space-y-3">
                    {callLogs.map(log => (
                        <div key={log.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                            <div className="flex items-center gap-3">
                                 <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getOutcomeColor(log.outcome)}`}>
                                    <Phone size={14} />
                                 </div>
                                 <div>
                                     <p className="text-sm font-medium text-gray-900">
                                         {new Date(log.timestamp).toLocaleDateString()} 
                                         <span className="text-gray-400 mx-1">•</span>
                                         {new Date(log.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                     </p>
                                     <p className="text-xs text-gray-500 capitalize">{log.outcome.toLowerCase()}</p>
                                 </div>
                            </div>
                            <div className="text-right">
                                 <div className="flex items-center justify-end gap-1 text-sm font-bold text-gray-700">
                                    <Clock size={12} className="text-gray-400"/>
                                    {formatDuration(log.durationSeconds)}
                                 </div>
                                 {log.summary && <p className="text-xs text-gray-400 truncate max-w-[140px]">{log.summary}</p>}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-4 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                    <p className="text-sm text-gray-400 italic">No call history available.</p>
                </div>
            )}
        </div>

        {/* Notes & History */}
        <div className="p-6 pb-32">
            <h3 className="font-bold text-gray-800 mb-4">Call History & Notes</h3>
            
            <div className="space-y-6">
                {/* Mock History Item 1 */}
                <div className="relative pl-6 border-l-2 border-gray-200">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-indigo-500 border-2 border-white"></div>
                    <div className="mb-1 flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-900">Today, 10:30 AM</span>
                        <span className="text-[10px] bg-gray-100 px-1.5 rounded text-gray-500">OUTGOING CALL</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">Spoke to client. Interested in the premium plan but wants a discount.</p>
                    <div className="flex gap-2">
                         <span className="text-[10px] bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded">Outcome: Warm</span>
                    </div>
                </div>

                {/* Mock History Item 2 */}
                <div className="relative pl-6 border-l-2 border-gray-200">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-gray-300 border-2 border-white"></div>
                    <div className="mb-1 flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-500">Yesterday, 4:15 PM</span>
                        <span className="text-[10px] bg-gray-100 px-1.5 rounded text-gray-500">NOTE ADDED</span>
                    </div>
                    <p className="text-sm text-gray-600">
                        {lead.notes}
                    </p>
                </div>
            </div>
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="border-t bg-white p-4 sticky bottom-0 z-20 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
          <div className="flex items-center gap-2 mb-3">
             <input type="text" placeholder="Add a quick note..." className="flex-1 bg-gray-100 border-none rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500" />
             <button 
                onClick={toggleRecord}
                className={`p-2 rounded-full transition-colors ${isRecording ? 'bg-red-100 text-red-500 animate-pulse' : 'bg-gray-100 text-gray-500'}`}
            >
                 <Mic size={20} />
             </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => onUpdateStatus(lead.id, LeadStatus.CLOSED)}
                className="flex justify-center items-center gap-2 bg-indigo-600 text-white py-3 rounded-xl font-bold shadow-md hover:bg-indigo-700 transition-transform active:scale-95"
               >
                  <CheckCircle size={18} /> Mark Won
              </button>
              <button 
                 onClick={() => onUpdateStatus(lead.id, LeadStatus.ARCHIVED)}
                 className="flex justify-center items-center gap-2 bg-white border border-gray-200 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-50 transition-transform active:scale-95"
               >
                  <X size={18} /> Not Interested
              </button>
          </div>
      </div>
    </div>
  );
};