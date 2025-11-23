
import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Camera, Clock, CheckCircle, XCircle, AlertTriangle, Wifi, WifiOff, Navigation, Calendar, ChevronRight, ChevronsRight, Save, User, Plus, Trash2, Pencil } from 'lucide-react';
import { AttendanceRecord, AttendanceStatus, GeoLocation } from '../types';

const MOCK_HISTORY: AttendanceRecord[] = [
  {
    id: '1',
    employeeName: 'John Doe',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    checkInTime: new Date(Date.now() - 86400000 + 9 * 3600000).toISOString(),
    checkOutTime: new Date(Date.now() - 86400000 + 18 * 3600000).toISOString(),
    locationIn: { lat: 40.7128, lng: -74.0060, address: 'Office Location' },
    locationOut: { lat: 40.7128, lng: -74.0060, address: 'Office Location' },
    status: AttendanceStatus.PRESENT,
    isSynced: true,
    workDuration: 540
  },
  {
    id: '2',
    employeeName: 'John Doe',
    date: new Date(Date.now() - 172800000).toISOString().split('T')[0],
    checkInTime: new Date(Date.now() - 172800000 + 10 * 3600000).toISOString(), // Late
    checkOutTime: new Date(Date.now() - 172800000 + 19 * 3600000).toISOString(),
    locationIn: { lat: 40.7580, lng: -73.9855, address: 'Client Site, Times Square, NY' },
    locationOut: { lat: 40.7580, lng: -73.9855, address: 'Client Site, Times Square, NY' },
    status: AttendanceStatus.LATE,
    isSynced: true,
    workDuration: 540
  }
];

// Mock Office Coordinates (Example: NYC)
const OFFICE_COORDS = { lat: 40.7128, lng: -74.0060 };

// Constants for Shift Settings
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface Shift {
    id: string;
    name: string;
    startTime: string;
    endTime: string;
}

interface AttendanceViewProps {
    userName: string;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({ userName }) => {
  // Tab State
  const [activeTab, setActiveTab] = useState<'MY_ATTENDANCE' | 'WORK_TIMINGS'>('MY_ATTENDANCE');

  // --- ATTENDANCE LOGIC ---
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);
  const [history, setHistory] = useState<AttendanceRecord[]>(MOCK_HISTORY);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [captureMode, setCaptureMode] = useState<'IN' | 'OUT'>('IN');
  const [isLoading, setIsLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [errorMsg, setErrorMsg] = useState('');
  
  const [manualTime, setManualTime] = useState('');
  const [detectedLocation, setDetectedLocation] = useState<GeoLocation | null>(null);
  const [locationStatus, setLocationStatus] = useState<string>('Waiting...');

  // --- EDIT RECORD LOGIC ---
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [recordToEdit, setRecordToEdit] = useState<AttendanceRecord | null>(null);
  const [editForm, setEditForm] = useState({
      checkInTime: '',
      checkOutTime: '',
      status: '' as AttendanceStatus
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // --- WORK TIMINGS LOGIC ---
  const [scheduleType, setScheduleType] = useState<'FIXED' | 'FLEXIBLE'>('FIXED');
  
  // Shifts State
  const [shifts, setShifts] = useState<Shift[]>([
      { id: 'S1', name: 'General Shift', startTime: '09:00', endTime: '18:00' },
      { id: 'S2', name: 'Morning Shift', startTime: '07:00', endTime: '16:00' },
      { id: 'S3', name: 'Night Shift', startTime: '20:00', endTime: '05:00' }
  ]);
  const [showAddShift, setShowAddShift] = useState(false);
  const [newShift, setNewShift] = useState({ name: '', startTime: '', endTime: '' });

  const [weeklySchedule, setWeeklySchedule] = useState(
      DAYS.map(day => ({
          day,
          isWeekOff: day === 'Sun',
          shiftId: ''
      }))
  );

  useEffect(() => {
    // Handle online/offline status
    const handleStatusChange = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);

    // Load today's record from local storage
    const today = new Date().toISOString().split('T')[0];
    const stored = localStorage.getItem(`attendance_${today}_${userName}`);
    if (stored) {
      setTodayRecord(JSON.parse(stored));
    } else {
        setTodayRecord(null); // Reset if user changed
    }

    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
      stopCamera();
    };
  }, [userName]);

  // --- CAMERA & LOCATION HELPERS ---
  const startCamera = async () => {
    try {
      setErrorMsg('');
      setIsLoading(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCameraOpen(true);
      }
    } catch (err) {
      setErrorMsg('Unable to access camera. Please allow permissions.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const getDistanceFromLatLonInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; 
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2); 
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
    return R * c;
  };

  const fetchAddress = async (lat: number, lng: number): Promise<string> => {
    const dist = getDistanceFromLatLonInKm(lat, lng, OFFICE_COORDS.lat, OFFICE_COORDS.lng);
    if (dist < 0.5) return "Office Location";

    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`);
      const data = await response.json();
      if (data && data.address) {
          const parts = [
              data.address.building || data.address.office || data.address.amenity,
              data.address.road,
              data.address.city || data.address.town || data.address.suburb
          ].filter(Boolean);
          return parts.length > 0 ? parts.join(', ') : (data.display_name?.split(',').slice(0, 2).join(',') || "Unknown Location");
      }
      return "Unknown Location";
    } catch (error) {
      console.error("Address fetch failed", error);
      return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    }
  };

  const getGeolocation = (): Promise<GeoLocation> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          let address = "Locating...";
          if (navigator.onLine) {
             try {
                 address = await fetchAddress(lat, lng);
             } catch (e) {
                 address = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
             }
          } else {
             address = `Offline (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
          }
          resolve({ lat, lng, accuracy: position.coords.accuracy, address });
        },
        (error) => reject(error),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    });
  };

  const handleCheckAction = async (type: 'IN' | 'OUT') => {
    setCaptureMode(type);
    const now = new Date();
    setManualTime(now.toTimeString().slice(0, 5));
    setLocationStatus('Locating...');
    setDetectedLocation(null);

    await startCamera();

    getGeolocation().then(loc => {
        setDetectedLocation(loc);
        setLocationStatus(loc.address || 'Unknown');
    }).catch(err => {
        setLocationStatus('Location Unavailable');
    });
  };

  const captureAndSubmit = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setIsLoading(true);
    setErrorMsg('');

    try {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageBase64 = canvas.toDataURL('image/jpeg', 0.8);

      let location = detectedLocation;
      if (!location) location = await getGeolocation();

      const recordDate = new Date();
      const [hours, minutes] = manualTime.split(':').map(Number);
      if (!isNaN(hours) && !isNaN(minutes)) recordDate.setHours(hours, minutes, 0, 0);
      
      const today = recordDate.toISOString().split('T')[0];
      let newRecord: AttendanceRecord;

      if (captureMode === 'IN') {
        const isLate = recordDate.getHours() > 9 || (recordDate.getHours() === 9 && recordDate.getMinutes() > 30);
        newRecord = {
          id: Date.now().toString(),
          employeeName: userName,
          date: today,
          checkInTime: recordDate.toISOString(),
          locationIn: location,
          selfieIn: imageBase64,
          status: isLate ? AttendanceStatus.LATE : AttendanceStatus.PRESENT,
          isSynced: isOnline
        };
      } else {
        if (!todayRecord) throw new Error("No check-in record found");
        const checkIn = new Date(todayRecord.checkInTime!);
        const durationMinutes = Math.round((recordDate.getTime() - checkIn.getTime()) / 60000);
        newRecord = {
          ...todayRecord,
          checkOutTime: recordDate.toISOString(),
          locationOut: location,
          selfieOut: imageBase64,
          workDuration: durationMinutes > 0 ? durationMinutes : 0,
          isSynced: isOnline
        };
      }

      setTodayRecord(newRecord);
      // Add to local history for demo purposes
      setHistory(prev => [newRecord, ...prev.filter(r => r.id !== newRecord.id)]);
      
      localStorage.setItem(`attendance_${today}_${userName}`, JSON.stringify(newRecord));
      stopCamera();
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to capture attendance data.");
    } finally {
      setIsLoading(false);
    }
  };

  // --- WORK TIMING HANDLERS ---
  const handleWeekOffChange = (index: number) => {
      const newSchedule = [...weeklySchedule];
      newSchedule[index].isWeekOff = !newSchedule[index].isWeekOff;
      if (newSchedule[index].isWeekOff) newSchedule[index].shiftId = '';
      setWeeklySchedule(newSchedule);
  }

  const handleShiftChange = (index: number, shiftId: string) => {
       const newSchedule = [...weeklySchedule];
       newSchedule[index].shiftId = shiftId;
       newSchedule[index].isWeekOff = false; 
       setWeeklySchedule(newSchedule);
  }

  const handleAddShift = () => {
      if (newShift.name && newShift.startTime && newShift.endTime) {
          const shift: Shift = {
              id: Date.now().toString(),
              name: newShift.name,
              startTime: newShift.startTime,
              endTime: newShift.endTime
          };
          setShifts([...shifts, shift]);
          setNewShift({ name: '', startTime: '', endTime: '' });
          setShowAddShift(false);
      }
  };

  const handleDeleteShift = (id: string) => {
      if (confirm("Are you sure you want to delete this shift?")) {
          setShifts(shifts.filter(s => s.id !== id));
          // Update schedule to remove this shift
          setWeeklySchedule(prev => prev.map(day => day.shiftId === id ? { ...day, shiftId: '' } : day));
      }
  };

  // --- EDIT RECORD HANDLERS ---
  const handleEditClick = (record: AttendanceRecord) => {
    setRecordToEdit(record);
    setEditForm({
        checkInTime: record.checkInTime ? new Date(record.checkInTime).toTimeString().slice(0, 5) : '',
        checkOutTime: record.checkOutTime ? new Date(record.checkOutTime).toTimeString().slice(0, 5) : '',
        status: record.status
    });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = () => {
    if (!recordToEdit) return;

    const updatedRecord = { ...recordToEdit };
    const baseDate = new Date(recordToEdit.date);

    // Update Check In
    if (editForm.checkInTime) {
        const [h, m] = editForm.checkInTime.split(':');
        const newCheckIn = new Date(baseDate);
        newCheckIn.setHours(parseInt(h), parseInt(m));
        updatedRecord.checkInTime = newCheckIn.toISOString();
    }

    // Update Check Out
    if (editForm.checkOutTime) {
        const [h, m] = editForm.checkOutTime.split(':');
        const newCheckOut = new Date(baseDate);
        newCheckOut.setHours(parseInt(h), parseInt(m));
        updatedRecord.checkOutTime = newCheckOut.toISOString();
    }

    updatedRecord.status = editForm.status;

    // Recalculate duration
    if (updatedRecord.checkInTime && updatedRecord.checkOutTime) {
        const start = new Date(updatedRecord.checkInTime).getTime();
        const end = new Date(updatedRecord.checkOutTime).getTime();
        updatedRecord.workDuration = Math.max(0, Math.round((end - start) / 60000));
    }

    setHistory(prev => prev.map(r => r.id === updatedRecord.id ? updatedRecord : r));
    
    // If editing today's record, update state
    if (todayRecord && todayRecord.id === updatedRecord.id) {
        setTodayRecord(updatedRecord);
        localStorage.setItem(`attendance_${updatedRecord.date}_${userName}`, JSON.stringify(updatedRecord));
    }

    setIsEditModalOpen(false);
    setRecordToEdit(null);
  };

  const formatTime = (isoString?: string) => {
    if (!isoString) return '--:--';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatShiftTimeDisplay = (time: string) => {
      if (!time) return '';
      const [h, m] = time.split(':');
      const d = new Date();
      d.setHours(parseInt(h), parseInt(m));
      return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  const getStatusColor = (status: AttendanceStatus) => {
    switch (status) {
      case AttendanceStatus.PRESENT: return 'bg-green-100 text-green-700';
      case AttendanceStatus.LATE: return 'bg-yellow-100 text-yellow-700';
      case AttendanceStatus.ABSENT: return 'bg-red-100 text-red-700';
      case AttendanceStatus.HALF_DAY: return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="h-full bg-gray-50 flex flex-col animate-fade-in relative">
      {/* Header & Tabs */}
      <div className="bg-white border-b px-6 pt-4 pb-0 sticky top-0 z-10">
        <div className="flex justify-between items-start mb-4">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Attendance</h1>
                <p className="text-sm text-gray-500">Manage check-ins and work schedules</p>
            </div>
            {activeTab === 'MY_ATTENDANCE' && (
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold ${isOnline ? 'bg-green-50 text-green-600' : 'bg-gray-200 text-gray-600'}`}>
                    {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}
                    {isOnline ? 'Online' : 'Offline Mode'}
                </div>
            )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-8">
            <button 
                onClick={() => setActiveTab('MY_ATTENDANCE')}
                className={`pb-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'MY_ATTENDANCE' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
                My Attendance
            </button>
            <button 
                onClick={() => setActiveTab('WORK_TIMINGS')}
                className={`pb-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'WORK_TIMINGS' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}
            >
                Work Timings
            </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'MY_ATTENDANCE' ? (
            // --- EXISTING DAILY ATTENDANCE VIEW ---
            <div className="p-6 space-y-6">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="bg-indigo-900 p-6 text-white flex justify-between items-center">
                        <div>
                            <h2 className="text-lg font-medium text-indigo-200">Today's Status</h2>
                            <div className="mt-1 flex items-baseline gap-3">
                                <span className="text-3xl font-bold">
                                    {todayRecord ? todayRecord.status.replace('_', ' ') : 'NOT CHECKED IN'}
                                </span>
                                {todayRecord && (
                                     <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                                        todayRecord.status === 'LATE' ? 'bg-yellow-500 text-yellow-900' : 'bg-green-500 text-white'
                                     }`}>
                                        {todayRecord.status}
                                     </span>
                                )}
                            </div>
                        </div>
                        <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm">
                            <Clock size={24} />
                        </div>
                    </div>
                    
                    <div className="p-6">
                        {/* Timeline UI */}
                        <div className="flex items-center justify-between mb-8 relative">
                            <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-100 -z-10"></div>
                            <div className="flex flex-col items-center bg-white px-2 z-10 max-w-[33%]">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 mb-2 ${todayRecord?.checkInTime ? 'border-indigo-100 bg-indigo-600 text-white' : 'border-gray-100 bg-gray-200 text-gray-400'}`}>
                                    <CheckCircle size={20} />
                                </div>
                                <p className="text-xs font-bold text-gray-500 uppercase">Check In</p>
                                <p className="text-lg font-bold text-gray-800">{formatTime(todayRecord?.checkInTime)}</p>
                                {todayRecord?.locationIn && (
                                    <div className="flex items-start gap-1 mt-1">
                                        <MapPin size={12} className="text-gray-400 shrink-0 mt-0.5" /> 
                                        <p className="text-[10px] text-gray-500 leading-tight text-center line-clamp-2" title={todayRecord.locationIn.address}>
                                            {todayRecord.locationIn.address || `${todayRecord.locationIn.lat.toFixed(4)}, ${todayRecord.locationIn.lng.toFixed(4)}`}
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="bg-white px-2 z-10">
                                <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap">
                                    {todayRecord?.workDuration ? `${Math.floor(todayRecord.workDuration / 60)}h ${todayRecord.workDuration % 60}m` : 'Working...'}
                                </span>
                            </div>

                            <div className="flex flex-col items-center bg-white px-2 z-10 max-w-[33%]">
                                 <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 mb-2 ${todayRecord?.checkOutTime ? 'border-indigo-100 bg-indigo-600 text-white' : 'border-gray-100 bg-gray-200 text-gray-400'}`}>
                                    <Navigation size={20} className={todayRecord?.checkOutTime ? '' : 'opacity-50'} />
                                </div>
                                <p className="text-xs font-bold text-gray-500 uppercase">Check Out</p>
                                <p className="text-lg font-bold text-gray-800">{formatTime(todayRecord?.checkOutTime)}</p>
                                {todayRecord?.locationOut && (
                                    <div className="flex items-start gap-1 mt-1">
                                        <MapPin size={12} className="text-gray-400 shrink-0 mt-0.5" /> 
                                        <p className="text-[10px] text-gray-500 leading-tight text-center line-clamp-2" title={todayRecord.locationOut.address}>
                                            {todayRecord.locationOut.address || `${todayRecord.locationOut.lat.toFixed(4)}, ${todayRecord.locationOut.lng.toFixed(4)}`}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-4">
                            {!todayRecord?.checkInTime ? (
                                <button 
                                    onClick={() => handleCheckAction('IN')}
                                    className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all transform active:scale-95 flex items-center justify-center gap-2"
                                >
                                    <MapPin size={20} /> Check In
                                </button>
                            ) : !todayRecord?.checkOutTime ? (
                                <button 
                                    onClick={() => handleCheckAction('OUT')}
                                    className="flex-1 bg-orange-500 text-white py-4 rounded-xl font-bold shadow-lg shadow-orange-200 hover:bg-orange-600 transition-all transform active:scale-95 flex items-center justify-center gap-2"
                                >
                                    <Navigation size={20} /> Check Out
                                </button>
                            ) : (
                                <div className="w-full bg-green-50 text-green-800 py-3 rounded-xl font-bold border border-green-100 text-center flex items-center justify-center gap-2">
                                    <CheckCircle size={20} /> Attendance Completed for Today
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* History Table */}
                <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Recent History</h3>
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 border-b border-gray-100">
                                    <tr>
                                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Employee</th>
                                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Date</th>
                                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Check In</th>
                                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Check Out</th>
                                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase whitespace-nowrap">Status</th>
                                        <th className="px-6 py-3 text-xs font-bold text-gray-500 uppercase whitespace-nowrap text-right">Edit</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {history.map(record => (
                                        <tr key={record.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 text-xs font-bold">
                                                        {(record.employeeName || 'JD').charAt(0)}
                                                    </div>
                                                    {record.employeeName || 'John Doe'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                                <div className="flex items-center gap-2">
                                                    <Calendar size={14} className="text-gray-400" />
                                                    {new Date(record.date).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-bold text-gray-800">{formatTime(record.checkInTime)}</div>
                                                <div className="text-xs text-gray-500 flex items-center gap-1 max-w-[180px]">
                                                    <MapPin size={10} className="shrink-0 text-gray-400" /> 
                                                    <span className="truncate font-medium" title={record.locationIn?.address}>
                                                        {record.locationIn?.address || 'Unknown'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-bold text-gray-800">{formatTime(record.checkOutTime)}</div>
                                                <div className="text-xs text-gray-500 flex items-center gap-1 max-w-[180px]">
                                                    {record.checkOutTime ? <MapPin size={10} className="shrink-0 text-gray-400" /> : null}
                                                    <span className="truncate font-medium" title={record.locationOut?.address}>
                                                        {record.checkOutTime ? (record.locationOut?.address || 'Unknown') : '-'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-1 rounded text-xs font-bold uppercase whitespace-nowrap ${getStatusColor(record.status)}`}>
                                                    {record.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button 
                                                    onClick={() => handleEditClick(record)}
                                                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        ) : (
            // --- WORK TIMINGS VIEW ---
            <div className="p-6 max-w-6xl mx-auto space-y-6">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span className="text-blue-600 font-bold cursor-pointer hover:underline">Attendance Details</span>
                    <ChevronsRight size={14} className="text-gray-400" />
                    <span className="font-bold text-gray-700">Work Timings</span>
                </div>

                {/* Shift Configuration Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                     <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-indigo-50/50">
                         <div>
                             <h3 className="font-bold text-gray-800">Shift Configuration</h3>
                             <p className="text-xs text-gray-500">Define available shifts for the team.</p>
                         </div>
                         <button 
                            onClick={() => setShowAddShift(!showAddShift)}
                            className="text-sm bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-lg font-medium hover:bg-indigo-200 transition-colors flex items-center gap-1"
                         >
                             <Plus size={16} /> Add Shift
                         </button>
                     </div>
                     
                     {showAddShift && (
                         <div className="p-4 bg-gray-50 border-b border-gray-100 animate-fade-in">
                             <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                                 <div>
                                     <label className="text-xs font-bold text-gray-500 mb-1 block">Shift Name</label>
                                     <input 
                                        type="text" 
                                        placeholder="e.g. Morning Shift" 
                                        className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm"
                                        value={newShift.name}
                                        onChange={(e) => setNewShift({...newShift, name: e.target.value})}
                                     />
                                 </div>
                                 <div>
                                     <label className="text-xs font-bold text-gray-500 mb-1 block">Start Time</label>
                                     <input 
                                        type="time" 
                                        className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm"
                                        value={newShift.startTime}
                                        onChange={(e) => setNewShift({...newShift, startTime: e.target.value})}
                                     />
                                 </div>
                                 <div>
                                     <label className="text-xs font-bold text-gray-500 mb-1 block">End Time</label>
                                     <input 
                                        type="time" 
                                        className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm"
                                        value={newShift.endTime}
                                        onChange={(e) => setNewShift({...newShift, endTime: e.target.value})}
                                     />
                                 </div>
                                 <div className="flex gap-2">
                                     <button 
                                        onClick={handleAddShift}
                                        className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-bold text-sm shadow-sm hover:bg-indigo-700"
                                     >
                                         Save
                                     </button>
                                     <button 
                                        onClick={() => setShowAddShift(false)}
                                        className="bg-white border border-gray-300 text-gray-600 px-3 py-2 rounded-lg font-medium text-sm hover:bg-gray-50"
                                     >
                                         Cancel
                                     </button>
                                 </div>
                             </div>
                         </div>
                     )}

                     <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                         {shifts.map(shift => (
                             <div key={shift.id} className="flex items-center justify-between p-3 rounded-lg border border-gray-200 bg-white shadow-sm group">
                                 <div>
                                     <p className="font-bold text-gray-800 text-sm">{shift.name}</p>
                                     <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                         <Clock size={12} /> 
                                         {formatShiftTimeDisplay(shift.startTime)} - {formatShiftTimeDisplay(shift.endTime)}
                                     </p>
                                 </div>
                                 <button 
                                    onClick={() => handleDeleteShift(shift.id)}
                                    className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors opacity-0 group-hover:opacity-100"
                                 >
                                     <Trash2 size={14} />
                                 </button>
                             </div>
                         ))}
                         {shifts.length === 0 && (
                             <div className="col-span-full text-center py-4 text-gray-400 text-sm">
                                 No shifts defined. Add a shift to get started.
                             </div>
                         )}
                     </div>
                </div>

                {/* Weekly Schedule Configuration */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    {/* Type Selection */}
                    <div className="bg-blue-50 px-6 py-4 border-b border-blue-100 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-8">
                        <span className="text-sm font-medium text-gray-700">Select Type</span>
                        <div className="flex items-center gap-6">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${scheduleType === 'FIXED' ? 'border-blue-600' : 'border-gray-400 bg-white'}`}>
                                    {scheduleType === 'FIXED' && <div className="w-2 h-2 bg-blue-600 rounded-full" />}
                                </div>
                                <input type="radio" className="hidden" checked={scheduleType === 'FIXED'} onChange={() => setScheduleType('FIXED')} />
                                <span className="text-sm text-gray-700">Fixed</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${scheduleType === 'FLEXIBLE' ? 'border-blue-600' : 'border-gray-400 bg-white'}`}>
                                    {scheduleType === 'FLEXIBLE' && <div className="w-2 h-2 bg-blue-600 rounded-full" />}
                                </div>
                                <input type="radio" className="hidden" checked={scheduleType === 'FLEXIBLE'} onChange={() => setScheduleType('FLEXIBLE')} />
                                <span className="text-sm text-gray-700">Flexible</span>
                            </label>
                        </div>
                    </div>

                    {/* Schedule Grid */}
                    <div className="p-8">
                        <h3 className="font-bold text-gray-800 mb-4">Weekly Schedule</h3>
                        <div className="grid grid-cols-8 gap-4 mb-4 border-b border-gray-100 pb-3">
                            <div className="col-span-1 text-sm font-bold text-gray-800 pl-2">Day</div>
                            <div className="col-span-1 text-sm font-bold text-gray-800 text-center">Weekoff</div>
                            <div className="col-span-6 text-sm font-bold text-gray-800">Assigned Shift</div>
                        </div>

                        {weeklySchedule.map((item, index) => (
                            <div key={item.day} className="grid grid-cols-8 gap-4 items-center mb-4">
                                <div className="col-span-1 text-sm font-medium text-gray-700 pl-2 flex items-center">
                                    <span className="text-red-500 mr-1">*</span>{item.day}
                                </div>

                                <div className="col-span-1 flex justify-center">
                                    <input 
                                        type="checkbox" 
                                        className="w-5 h-5 border-2 border-gray-300 rounded text-blue-600 focus:ring-blue-500"
                                        checked={item.isWeekOff}
                                        onChange={() => handleWeekOffChange(index)}
                                    />
                                </div>

                                <div className="col-span-6">
                                    <select 
                                        className={`w-full px-4 py-2 rounded border outline-none transition-all text-sm ${
                                            item.isWeekOff 
                                            ? 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed' 
                                            : 'bg-white border-gray-300 text-gray-700 focus:ring-1 focus:ring-blue-500 focus:border-blue-500'
                                        }`}
                                        disabled={item.isWeekOff}
                                        value={item.shiftId}
                                        onChange={(e) => handleShiftChange(index, e.target.value)}
                                    >
                                        <option value="">Select Shift</option>
                                        {shifts.map(shift => (
                                            <option key={shift.id} value={shift.id}>
                                                {shift.name} ({formatShiftTimeDisplay(shift.startTime)} - {formatShiftTimeDisplay(shift.endTime)})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        ))}
                        
                        <div className="mt-8 flex justify-end gap-4 pt-4 border-t border-gray-100">
                             <button 
                                onClick={() => setWeeklySchedule(DAYS.map(day => ({ day, isWeekOff: day === 'Sun', shiftId: '' })))}
                                className="px-6 py-2 rounded-lg border border-gray-300 text-gray-600 text-sm font-bold hover:bg-gray-50 transition-colors"
                            >
                                Reset
                            </button>
                            <button className="px-8 py-2 rounded-lg bg-blue-600 text-white text-sm font-bold shadow-sm hover:bg-blue-700 flex items-center gap-2 transition-transform active:scale-95">
                                <Save size={18} /> Save Configuration
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}
      </div>

      {/* Camera Modal */}
      {isCameraOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4 animate-fade-in">
            <div className="w-full max-w-md bg-gray-900 rounded-2xl overflow-hidden relative shadow-2xl border border-gray-800">
                <div className="relative aspect-[3/4] bg-black">
                     <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline 
                        className="w-full h-full object-cover transform scale-x-[-1]" 
                     />
                     <canvas ref={canvasRef} className="hidden" />
                     
                     <div className="absolute inset-0 flex flex-col justify-between p-6">
                        <div className="flex justify-between items-start">
                             <div className="bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full text-white text-xs font-bold flex items-center gap-2 border border-white/20 max-w-[70%]">
                                 <MapPin size={12} className={`${locationStatus.includes('Office') ? 'text-green-400' : 'text-indigo-400'} shrink-0`} />
                                 <span className="truncate">{locationStatus}</span>
                             </div>
                             <button onClick={stopCamera} className="p-2 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition-colors">
                                 <XCircle size={24} />
                             </button>
                        </div>
                        
                        <div className="text-center">
                             <p className="text-white font-bold mb-1 text-lg drop-shadow-md">
                                 {captureMode === 'IN' ? 'Check In' : 'Check Out'}
                             </p>
                             
                             <div className="flex items-center justify-center gap-3 mb-6 bg-black/30 backdrop-blur-sm p-2 rounded-xl inline-flex mx-auto">
                                <span className="text-xs font-medium text-gray-300">Time:</span>
                                <div className="relative">
                                    <input 
                                        type="time"
                                        value={manualTime}
                                        onChange={(e) => setManualTime(e.target.value)}
                                        className="bg-white/10 border border-white/20 text-white text-sm rounded px-2 py-1 focus:outline-none focus:border-indigo-500 w-24 text-center font-bold"
                                    />
                                </div>
                             </div>
                             
                             <div className="flex justify-center gap-6 items-center">
                                 {isLoading ? (
                                     <div className="w-16 h-16 rounded-full border-4 border-white/20 border-t-indigo-500 animate-spin"></div>
                                 ) : (
                                     <button 
                                        onClick={captureAndSubmit}
                                        className="w-20 h-20 bg-white rounded-full border-4 border-gray-300 flex items-center justify-center shadow-xl transform active:scale-90 transition-all hover:border-indigo-500 hover:scale-105"
                                     >
                                         <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center">
                                            <Camera size={28} className="text-white" />
                                         </div>
                                     </button>
                                 )}
                             </div>
                             <p className="text-gray-400 text-[10px] mt-4">Verify time and location before capturing</p>
                        </div>
                     </div>
                </div>
                
                {errorMsg && (
                    <div className="bg-red-500 text-white px-4 py-2 text-center text-sm font-bold">
                        <AlertTriangle size={14} className="inline mr-2" /> {errorMsg}
                    </div>
                )}
            </div>
        </div>
      )}

      {/* Edit Attendance Modal */}
      {isEditModalOpen && recordToEdit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden">
                <div className="bg-indigo-600 px-6 py-4 text-white flex justify-between items-center">
                    <h3 className="font-bold text-lg">Edit Attendance</h3>
                    <button onClick={() => setIsEditModalOpen(false)} className="hover:bg-white/20 p-1 rounded-full transition-colors">
                        <XCircle size={20} />
                    </button>
                </div>
                <div className="p-6 space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Date</label>
                        <p className="text-gray-900 font-medium">{new Date(recordToEdit.date).toLocaleDateString()}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                             <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Check In Time</label>
                             <input 
                                type="time" 
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={editForm.checkInTime}
                                onChange={(e) => setEditForm({...editForm, checkInTime: e.target.value})}
                             />
                        </div>
                        <div>
                             <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Check Out Time</label>
                             <input 
                                type="time" 
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none"
                                value={editForm.checkOutTime}
                                onChange={(e) => setEditForm({...editForm, checkOutTime: e.target.value})}
                             />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Status</label>
                        <select 
                            className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                            value={editForm.status}
                            onChange={(e) => setEditForm({...editForm, status: e.target.value as AttendanceStatus})}
                        >
                            {Object.values(AttendanceStatus).map(status => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>
                    </div>
                    <button 
                        onClick={handleSaveEdit}
                        className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold shadow-md hover:bg-indigo-700 transition-transform active:scale-95 mt-2"
                    >
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};
