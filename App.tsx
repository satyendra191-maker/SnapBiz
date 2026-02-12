
import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { AppView, BusinessCard } from './types';
import { CameraScanner } from './components/CameraScanner';
import { ResultEditor } from './components/ResultEditor';
import { 
  Plus, 
  Download, 
  Trash2, 
  Search, 
  ArrowLeft, 
  Camera, 
  FileText, 
  Loader2, 
  Sparkles, 
  Copy, 
  Check, 
  User, 
  Phone, 
  Mail,
  Building,
  MapPin,
  Globe,
  Briefcase
} from 'lucide-react';

declare const XLSX: any;

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('DASHBOARD');
  const [records, setRecords] = useState<BusinessCard[]>([]);
  const [currentScan, setCurrentScan] = useState<Partial<BusinessCard> | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isListLoading, setIsListLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('snapbiz_data_v2');
    if (saved) {
      try {
        setRecords(JSON.parse(saved));
      } catch (e) {
        console.error('Storage error', e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('snapbiz_data_v2', JSON.stringify(records));
  }, [records]);

  const handleCapture = async (imageSrc: string) => {
    setIsProcessing(true);
    setView('PROCESSING');
    
    try {
      // Initialize with correct object parameter as per guidelines
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const base64Data = imageSrc.split(',')[1];
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            { inlineData: { mimeType: "image/jpeg", data: base64Data } },
            { text: "Extract the business card/brochure details precisely into JSON." }
          ]
        },
        config: {
          systemInstruction: "You are an expert OCR and data extraction engine. Analyze the image of a business card or brochure. Extract: companyName, contactPerson, address, phoneNumber, email, website, and natureOfWork. Format as a strict JSON object. If a field is missing, return an empty string.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              companyName: { type: Type.STRING },
              contactPerson: { type: Type.STRING },
              address: { type: Type.STRING },
              phoneNumber: { type: Type.STRING },
              email: { type: Type.STRING },
              website: { type: Type.STRING },
              natureOfWork: { type: Type.STRING }
            },
            required: ["companyName"]
          }
        }
      });

      // Use .text property directly as per guidelines (not a method)
      const textResponse = response.text;
      if (!textResponse) throw new Error("Empty response from AI");
      
      const parsedData = JSON.parse(textResponse);
      setCurrentScan(parsedData);
      setView('EDIT');
    } catch (error) {
      console.error('AI Error:', error);
      alert('High-accuracy scanning failed. Entering manual editor.');
      setCurrentScan({ companyName: '' });
      setView('EDIT');
    } finally {
      setIsProcessing(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopyFeedback(id);
    setTimeout(() => setCopyFeedback(null), 2000);
  };

  const handleSave = (card: BusinessCard) => {
    setRecords(prev => [card, ...prev]);
    setView('DASHBOARD');
    setCurrentScan(null);
  };

  const handleDelete = (id: string) => {
    if (confirm('Permanently delete this record?')) {
      setRecords(prev => prev.filter(r => r.id !== id));
    }
  };

  const enterListView = () => {
    setIsListLoading(true);
    setView('LIST');
    setTimeout(() => setIsListLoading(false), 300);
  };

  const exportToExcel = () => {
    if (records.length === 0) return alert('No records to export.');
    const ws = XLSX.utils.json_to_sheet(records.map(({ id, scannedAt, ...rest }) => ({
      ...rest,
      ScannedDate: new Date(scannedAt).toLocaleDateString()
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Contacts");
    XLSX.writeFile(wb, `SnapBiz_${new Date().getTime()}.xlsx`);
  };

  const filteredRecords = records.filter(r => 
    Object.values(r).some(val => 
      String(val).toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  return (
    <div className="min-h-screen bg-gray-50 max-w-lg mx-auto shadow-2xl relative flex flex-col">
      {view === 'DASHBOARD' && (
        <div className="p-6 flex-1">
          <header className="flex justify-between items-center mb-10 pt-6">
            <div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight">SnapBiz</h1>
              <div className="flex items-center gap-1.5 mt-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <p className="text-gray-400 font-bold text-[10px] uppercase tracking-[0.2em]">Ready to Scan</p>
              </div>
            </div>
            <div className="bg-blue-600 p-3.5 rounded-3xl shadow-xl shadow-blue-100">
              <Camera className="w-7 h-7 text-white" />
            </div>
          </header>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-white border-2 border-gray-100 rounded-[2rem] p-6">
              <span className="text-gray-400 text-[10px] font-black uppercase tracking-widest block mb-1">Directory</span>
              <h3 className="text-4xl font-black text-gray-900 leading-none">{records.length}</h3>
            </div>
            <button 
              onClick={exportToExcel}
              className="bg-gray-900 rounded-[2rem] p-6 text-white shadow-xl active:scale-95 transition-transform flex flex-col justify-center items-center"
            >
              <Download className="w-6 h-6 mb-2" />
              <span className="font-bold text-[10px] tracking-wider uppercase">Download Excel</span>
            </button>
          </div>

          <div className="relative mb-10 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 w-5 h-5 group-focus-within:text-blue-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Search by name, company..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-14 pr-6 py-5 bg-white border-2 border-transparent focus:border-blue-500 rounded-3xl outline-none transition-all shadow-lg placeholder:text-gray-300 font-bold"
            />
          </div>

          <div className="flex items-center justify-between mb-6 px-1">
            <h2 className="text-xl font-black text-gray-900">Recent Scans</h2>
            <button onClick={enterListView} className="text-blue-600 font-black text-xs uppercase">Show All</button>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="bg-white rounded-[2.5rem] p-16 text-center border-2 border-dashed border-gray-100">
              <FileText className="w-12 h-12 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-400 font-bold text-sm">No records in directory</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredRecords.slice(0, 5).map(record => (
                <div key={record.id} className="bg-white p-5 rounded-3xl shadow-sm border border-gray-50 flex items-center gap-4 active:bg-blue-50 transition-colors">
                  <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 text-xl font-black shrink-0">
                    {record.companyName[0]?.toUpperCase() || 'B'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-black text-gray-900 truncate leading-tight">{record.companyName}</h4>
                    <p className="text-[10px] text-gray-400 font-black uppercase tracking-tighter mt-0.5">{record.contactPerson || 'Office Contact'}</p>
                  </div>
                  <div className="flex items-center gap-1">
                     <button onClick={() => copyToClipboard(record.phoneNumber, record.id)} className="p-2 text-gray-300 hover:text-blue-500">
                        {copyFeedback === record.id ? <Check className="w-4 h-4 text-green-500"/> : <Copy className="w-4 h-4" />}
                     </button>
                     <button onClick={() => handleDelete(record.id)} className="p-2 text-gray-200 hover:text-red-500">
                        <Trash2 className="w-4 h-4" />
                     </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="fixed bottom-10 left-1/2 -translate-x-1/2 w-full max-w-lg px-8 z-50">
            <button 
              onClick={() => setView('CAMERA')}
              className="w-full bg-blue-600 text-white py-6 rounded-[2.25rem] font-black text-xl flex items-center justify-center gap-4 shadow-[0_20px_50px_rgba(37,99,235,0.4)] active:scale-95 transition-all"
            >
              <Plus className="w-7 h-7 stroke-[4]" />
              START NEW SCAN
            </button>
          </div>
        </div>
      )}

      {view === 'LIST' && (
        <div className="p-6 pb-24 min-h-screen bg-white flex flex-col">
          <header className="flex items-center gap-4 mb-10 pt-6">
            <button onClick={() => setView('DASHBOARD')} className="p-4 bg-gray-50 rounded-2xl active:bg-gray-100 transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">Full Archive</h1>
          </header>
          
          {isListLoading ? (
            <div className="space-y-6">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="bg-gray-50 h-32 rounded-[2rem] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-6 flex-1">
              {records.map(record => (
                <div key={record.id} className="bg-white p-6 rounded-[2rem] border-2 border-gray-50 shadow-sm group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-2xl font-black text-gray-900 mb-1 leading-tight">{record.companyName}</h3>
                      <span className="inline-block px-2.5 py-1 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-lg">
                        {record.natureOfWork || 'General'}
                      </span>
                    </div>
                    <button onClick={() => handleDelete(record.id)} className="text-red-300 p-2"><Trash2 className="w-5 h-5"/></button>
                  </div>
                  
                  <div className="space-y-2.5 text-gray-500 font-bold text-sm">
                    {record.contactPerson && <div className="flex items-center gap-3"><User size={14} className="text-blue-500"/> {record.contactPerson}</div>}
                    {record.phoneNumber && <div className="flex items-center gap-3"><Phone size={14} className="text-blue-500"/> {record.phoneNumber}</div>}
                    {record.email && <div className="flex items-center gap-3"><Mail size={14} className="text-blue-500"/> {record.email}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {view === 'CAMERA' && (
        <CameraScanner 
          onCapture={handleCapture}
          onCancel={() => setView('DASHBOARD')}
        />
      )}

      {view === 'PROCESSING' && (
        <div className="fixed inset-0 bg-white flex flex-col items-center justify-center z-[200] p-10">
          <div className="relative mb-12">
            <div className="w-44 h-44 border-[10px] border-blue-50 border-t-blue-600 rounded-full animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Sparkles className="w-16 h-16 text-blue-600 animate-pulse" />
            </div>
          </div>
          <h2 className="text-4xl font-black text-gray-900 tracking-tighter italic mb-4">AI ANALYSIS</h2>
          <p className="text-gray-400 font-bold text-center leading-relaxed max-w-[280px]">
            Please wait while <span className="text-blue-600">Gemini 3 Flash</span> maps visual data into structured records.
          </p>
        </div>
      )}

      {view === 'EDIT' && currentScan && (
        <ResultEditor 
          data={currentScan}
          onSave={handleSave}
          onCancel={() => setView('DASHBOARD')}
        />
      )}
    </div>
  );
};

export default App;
