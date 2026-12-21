'use client';

import { useState } from 'react';
import { addHospitality } from '@/app/actions/hospitality';
import { toast } from 'sonner';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import TiptapEditor from '@/components/TiptapEditor';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';
import StayLocationFields, { type StayLocationMetadata } from '../StayLocationFields';

export default function NewHospitalityAdmin() {
  const router = useRouter();
  const tr = useTranslate();
  const [isSaving, setIsSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    details: '',
    availabilityNotes: '',
    badge: '',
    location: '',
    address: '',
    phone: '',
    checkInTime: '',
    checkOutTime: '',
    mapUrl: '',
    mapEmbedUrl: '',
    enquiryLink: '/enquiry/hospitality',
    listIcon: 'Sparkles',
    listColor: 'bg-blue-50 text-blue-600',
    isCustomLink: false,
    customLinkUrl: ''
  });

  const handleLocationFieldChange = (field: keyof StayLocationMetadata, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  
  const [image, setImage] = useState<File | null>(null);
  
  const [lists, setLists] = useState({
    features: ['']
  });
  
  const [whyChooseUs, setWhyChooseUs] = useState([{ iconType: 'Sparkles', title: '', description: '' }]);
  const [pricing, setPricing] = useState([{ type: '', price: '' }]);

  const handleListChange = (type: 'features', index: number, value: string) => {
    const newLists = { ...lists };
    newLists[type][index] = value;
    setLists(newLists);
  };
  
  const addListItem = (type: 'features') => {
    const newLists = { ...lists };
    newLists[type].push('');
    setLists(newLists);
  };
  
  const removeListItem = (type: 'features', index: number) => {
    const newLists = { ...lists };
    newLists[type] = newLists[type].filter((_, i) => i !== index);
    setLists(newLists);
  };

  const handleSave = async () => {
    if (!formData.name) return toast.error(tr('Stay Name is required'));
    if (!formData.description) return toast.error(tr('Description is required'));
    if (!formData.isCustomLink && !formData.details) return toast.error(tr('Details is required for non-custom links'));
    if (!formData.isCustomLink && !image) return toast.error(tr('Cover Image is required'));
    
    setIsSaving(true);
    try {
      const fd = new FormData();
      if (image && !formData.isCustomLink) {
        fd.append('image', image);
      }
      
      const payload = {
        ...formData,
        features: lists.features.filter(Boolean),
        whyChooseUs: whyChooseUs.filter(w => w.title && w.description),
        pricing: pricing.filter(p => p.type && p.price),
      };
      
      fd.append('payload', JSON.stringify(payload));
      
      const result = await addHospitality(fd);
      
      if (result.success) {
        toast.success(tr('Stay saved successfully!'));
        router.push('/admin?tab=hospitality');
      } else {
        toast.error(result.error || tr('Failed to save'));
      }
    } catch (e: any) {
      toast.error(`${tr('Error saving:')} ${e.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 md:my-10 bg-white rounded-xl shadow-lg border border-gray-100 font-sans">
      <h1 className="text-3xl font-bold mb-8 text-gray-800"><TranslatedText text="Add New Stay" /></h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5"><TranslatedText text="Stay Name" /> <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              placeholder={tr('e.g. Siddhivinayak Beach Resort')}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5"><TranslatedText text="Short Description" /> <span className="text-red-500">*</span></label>
            <input 
              type="text" 
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5"><TranslatedText text="List Icon" /></label>
              <select 
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                value={formData.listIcon}
                onChange={(e) => setFormData({...formData, listIcon: e.target.value})}
              >
                <option value="Globe">{tr('Globe')}</option>
                <option value="Car">{tr('Car')}</option>
                <option value="Plane">{tr('Plane')}</option>
                <option value="HeartHandshake">{tr('Handshake')}</option>
                <option value="Utensils">{tr('Utensils')}</option>
                <option value="Sparkles">{tr('Sparkles')}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5"><TranslatedText text="List Color (Tailwind classes)" /></label>
              <input 
                type="text" 
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                value={formData.listColor}
                onChange={(e) => setFormData({...formData, listColor: e.target.value})}
                placeholder={tr('e.g. bg-blue-50 text-blue-600')}
              />
            </div>
          </div>

          <div className="flex items-center space-x-3 mt-4">
            <input 
              type="checkbox" 
              id="isCustomLink" 
              className="w-5 h-5"
              checked={formData.isCustomLink}
              onChange={(e) => setFormData({...formData, isCustomLink: e.target.checked})}
            />
            <label htmlFor="isCustomLink" className="font-semibold text-gray-700"><TranslatedText text="Is this a Custom External Link?" /></label>
          </div>

          {formData.isCustomLink && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5"><TranslatedText text="Custom Link URL" /> <span className="text-red-500">*</span></label>
              <input 
                type="text" 
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 outline-none"
                value={formData.customLinkUrl}
                onChange={(e) => setFormData({...formData, customLinkUrl: e.target.value})}
                placeholder={tr('e.g. /destinations')}
              />
            </div>
          )}

          {!formData.isCustomLink && (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5"><TranslatedText text="Cover Image" /> <span className="text-red-500">*</span></label>
              <input 
                id="image-upload"
                type="file" 
                accept="image/*"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                onChange={(e) => setImage(e.target.files ? e.target.files[0] : null)}
              />
            </div>
          )}
        </div>
        
        {!formData.isCustomLink && (
          <div className="flex flex-col">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5"><TranslatedText text="Detailed Description (Rich Text)" /> <span className="text-red-500">*</span></label>
            <TiptapEditor 
              content={formData.details} 
              onChange={(val) => setFormData({...formData, details: val})}
            />
          </div>
        )}
      </div>
      
      {!formData.isCustomLink && (
        <>
          <StayLocationFields values={formData} onChange={handleLocationFieldChange} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            <div className="border border-gray-200 p-5 rounded-xl bg-gray-50/50">
              <h3 className="font-bold text-gray-800 mb-4 pb-2 border-b border-gray-200"><TranslatedText text="Features" /></h3>
              <div className="space-y-3">
                {lists.features.map((item, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                    <input 
                      type="text" 
                      className="flex-1 px-3 py-2 rounded-md border border-gray-300 text-sm focus:ring-1 focus:ring-blue-500 outline-none bg-white"
                      placeholder={tr('Add Feature')}
                      value={item}
                      onChange={(e) => handleListChange('features', idx, e.target.value)}
                    />
                    <button 
                      onClick={() => removeListItem('features', idx)}
                      className="text-gray-400 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => addListItem('features')}
                className="mt-4 text-sm text-blue-600 font-semibold flex items-center hover:text-blue-800 transition-colors bg-blue-50 px-3 py-1.5 rounded-md"
              >
                <Plus className="w-4 h-4 mr-1" /> <TranslatedText text="Add Feature" />
              </button>
            </div>

            <div className="border border-gray-200 p-5 rounded-xl bg-gray-50/50">
              <h3 className="font-bold text-gray-800 mb-4 pb-2 border-b border-gray-200"><TranslatedText text="Pricing Packages" /></h3>
              <div className="space-y-3">
                {pricing.map((item, idx) => (
                  <div key={idx} className="flex gap-2 items-center bg-white p-2 rounded border border-gray-200 shadow-sm">
                    <input 
                      type="text" 
                      className="w-1/2 px-3 py-2 rounded border border-gray-300 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                      placeholder={tr('Type (e.g. Deluxe Room)')}
                      value={item.type}
                      onChange={(e) => {
                        const newPricing = [...pricing];
                        newPricing[idx].type = e.target.value;
                        setPricing(newPricing);
                      }}
                    />
                    <input 
                      type="text" 
                      className="w-1/2 px-3 py-2 rounded border border-gray-300 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                      placeholder={tr('Price (e.g. ₹6,500/night)')}
                      value={item.price}
                      onChange={(e) => {
                        const newPricing = [...pricing];
                        newPricing[idx].price = e.target.value;
                        setPricing(newPricing);
                      }}
                    />
                    <button 
                      onClick={() => setPricing(pricing.filter((_, i) => i !== idx))}
                      className="text-gray-400 hover:text-red-500 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => setPricing([...pricing, { type: '', price: '' }])}
                className="mt-4 text-sm text-blue-600 font-semibold flex items-center hover:text-blue-800 bg-blue-50 px-3 py-1.5 rounded-md"
              >
                <Plus className="w-4 h-4 mr-1" /> <TranslatedText text="Add Pricing" />
              </button>
            </div>
          </div>

          <div className="mb-10">
            <h3 className="text-xl font-bold text-gray-800 border-b border-gray-200 pb-2 mb-4"><TranslatedText text="Why Choose Us" /></h3>
            <div className="space-y-4">
              {whyChooseUs.map((item, idx) => (
                <div key={idx} className="border border-gray-200 p-4 rounded bg-gray-50 flex flex-col md:flex-row gap-4 shadow-sm relative">
                  <button 
                    onClick={() => setWhyChooseUs(whyChooseUs.filter((_, i) => i !== idx))}
                    className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <div className="w-full md:w-1/4">
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1"><TranslatedText text="Icon Type" /></label>
                    <select 
                      className="w-full px-3 py-2 rounded border border-gray-300 text-sm outline-none bg-white"
                      value={item.iconType}
                      onChange={(e) => {
                        const newWhy = [...whyChooseUs];
                        newWhy[idx].iconType = e.target.value;
                        setWhyChooseUs(newWhy);
                      }}
                    >
                      <option value="ShieldCheck">{tr('Shield Check')}</option>
                      <option value="Clock">{tr('Clock')}</option>
                      <option value="Sparkles">{tr('Sparkles')}</option>
                      <option value="Shield">{tr('Shield')}</option>
                    </select>
                  </div>
                  <div className="w-full md:w-1/4">
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1"><TranslatedText text="Title" /></label>
                    <input 
                      type="text" 
                      className="w-full px-3 py-2 rounded border border-gray-300 text-sm outline-none bg-white"
                      placeholder={tr('e.g. 24/7 Support')}
                      value={item.title}
                      onChange={(e) => {
                        const newWhy = [...whyChooseUs];
                        newWhy[idx].title = e.target.value;
                        setWhyChooseUs(newWhy);
                      }}
                    />
                  </div>
                  <div className="w-full md:w-1/2">
                    <label className="block text-xs font-bold text-gray-600 uppercase mb-1"><TranslatedText text="Description" /></label>
                    <input 
                      type="text" 
                      className="w-full px-3 py-2 rounded border border-gray-300 text-sm outline-none bg-white"
                      placeholder={tr('Detailed explanation...')}
                      value={item.description}
                      onChange={(e) => {
                        const newWhy = [...whyChooseUs];
                        newWhy[idx].description = e.target.value;
                        setWhyChooseUs(newWhy);
                      }}
                    />
                  </div>
                </div>
              ))}
              <button 
                onClick={() => setWhyChooseUs([...whyChooseUs, { iconType: 'Shield', title: '', description: '' }])}
                className="w-full py-4 border-2 border-dashed border-gray-300 hover:border-blue-400 rounded-xl font-semibold text-gray-500 hover:text-blue-600 flex items-center justify-center transition-colors bg-gray-50 hover:bg-blue-50"
              >
                <Plus className="w-5 h-5 mr-2" /> <TranslatedText text="Add Reason" />
              </button>
            </div>
          </div>
        </>
      )}
      
      <div className="flex justify-end pt-6 border-t font-sans border-gray-200">
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="bg-gray-900 hover:bg-black text-white px-8 py-3.5 rounded-lg font-bold flex items-center text-lg transition-all shadow-md hover:shadow-xl disabled:opacity-70"
        >
          {isSaving ? <Loader2 className="w-6 h-6 mr-2 animate-spin" /> : null}
          <TranslatedText text={isSaving ? 'Saving Stay...' : 'Save & Publish Stay'} />
        </button>
      </div>
    </div>
  );
}
