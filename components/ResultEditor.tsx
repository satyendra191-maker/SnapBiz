
import React, { useState } from 'react';
import { BusinessCard } from '../types';
import { Save, X, Building, User, MapPin, Phone, Mail, Globe, Briefcase, CheckCircle2 } from 'lucide-react';

interface ResultEditorProps {
  data: Partial<BusinessCard>;
  onSave: (data: BusinessCard) => void;
  onCancel: () => void;
}

export const ResultEditor: React.FC<ResultEditorProps> = ({ data, onSave, onCancel }) => {
  const [formData, setFormData] = useState<BusinessCard>({
    id: Math.random().toString(36).substr(2, 9),
    companyName: data.companyName || '',
    contactPerson: data.contactPerson || '',
    address: data.address || '',
    phoneNumber: data.phoneNumber || '',
    email: data.email || '',
    website: data.website || '',
    natureOfWork: data.natureOfWork || '',
    scannedAt: new Date().toISOString(),
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const InputField = ({ label, name, icon: Icon, type = "text" }: any) => (
    <div className="mb-5">
      <label className="block text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1.5 px-1 flex items-center gap-2">
        <Icon className="w-3 h-3" />
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={(formData as any)[name]}
        onChange={handleChange}
        className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-[1.25rem] outline-none transition-all font-semibold text-gray-800 shadow-sm"
        placeholder={`Enter ${label.toLowerCase()}...`}
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-white pb-32">
      <div className="p-6 sticky top-0 bg-white/80 backdrop-blur-md z-10 flex items-center justify-between border-b border-gray-100">
        <h2 className="text-xl font-black text-gray-900 tracking-tight">VERIFY DATA</h2>
        <button onClick={onCancel} className="p-2 text-gray-400 hover:text-gray-900 active:scale-90 transition-transform">
          <X className="w-7 h-7" />
        </button>
      </div>

      <div className="p-6 max-w-md mx-auto">
        <div className="mb-8 p-4 bg-blue-50 rounded-2xl flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <p className="text-xs font-bold text-blue-800 leading-relaxed">
            AI has extracted the following information. Please verify and edit if necessary before saving to your directory.
          </p>
        </div>

        <InputField label="Company Name" name="companyName" icon={Building} />
        <InputField label="Contact Person" name="contactPerson" icon={User} />
        <InputField label="Phone Number" name="phoneNumber" icon={Phone} type="tel" />
        <InputField label="Email Address" name="email" icon={Mail} type="email" />
        <InputField label="Website" name="website" icon={Globe} />
        <InputField label="Nature of Business" name="natureOfWork" icon={Briefcase} />
        
        <div className="mb-6">
          <label className="block text-[10px] font-black text-blue-600 uppercase tracking-widest mb-1.5 px-1 flex items-center gap-2">
            <MapPin className="w-3 h-3" />
            Full Address
          </label>
          <textarea
            name="address"
            value={formData.address}
            onChange={handleChange}
            rows={3}
            className="w-full px-5 py-4 bg-gray-50 border-2 border-transparent focus:border-blue-500 focus:bg-white rounded-[1.25rem] outline-none transition-all font-semibold text-gray-800 shadow-sm"
            placeholder="Enter address..."
          />
        </div>

        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-full max-w-lg px-6 z-40">
          <button
            onClick={() => onSave(formData)}
            className="w-full py-5 bg-gray-900 text-white rounded-[2rem] font-black text-lg flex items-center justify-center gap-3 shadow-2xl active:scale-95 transition-all"
          >
            <Save className="w-6 h-6" />
            CONFIRM & SAVE
          </button>
        </div>
      </div>
    </div>
  );
};
