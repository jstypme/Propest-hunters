
import React, { useState, useEffect } from 'react';
import { Campaign, AdPlatform } from '../types';
import { toast } from 'react-hot-toast';

interface CampaignEditorModalProps {
    campaign: Campaign | null;
    platforms: AdPlatform[];
    onSave: (campaign: Campaign) => void;
    onClose: () => void;
}

const CampaignEditorModal: React.FC<CampaignEditorModalProps> = ({ campaign, platforms, onSave, onClose }) => {
    const [formData, setFormData] = useState({
        id: campaign?.id || '',
        name: campaign?.name || '',
        platformId: campaign?.platformId || platforms[0]?.id || '',
        status: campaign?.status || 'PAUSED',
        budget: campaign?.budget || 0,
        spend: campaign?.spend || 0,
        clicks: campaign?.clicks || 0,
        conversions: campaign?.conversions || 0,
        startDate: campaign?.startDate ? new Date(campaign.startDate).toISOString().split('T')[0] : '',
        endDate: campaign?.endDate ? new Date(campaign.endDate).toISOString().split('T')[0] : '',
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        if (!formData.name || !formData.platformId || !formData.budget) {
            toast.error("Name, Platform, and Budget are required.");
            return;
        }

        const finalCampaign: Campaign = {
            ...formData,
            id: formData.id || `cam-${Date.now()}`,
            status: formData.status as Campaign['status'],
            budget: Number(formData.budget),
            spend: Number(formData.spend),
            clicks: Number(formData.clicks),
            conversions: Number(formData.conversions),
            startDate: new Date(formData.startDate).getTime(),
            endDate: new Date(formData.endDate).getTime(),
        };

        onSave(finalCampaign);
    };

    const inputClass = "w-full bg-gray-900 p-2 rounded-lg text-white shadow-inner";
    const FormRow: React.FC<{ label: string, children: React.ReactNode, className?: string }> = ({ label, children, className }) => (
        <div className={className}>
            <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
            {children}
        </div>
    );

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 p-6 rounded-2xl shadow-lg w-full max-w-2xl relative max-h-[90vh] flex flex-col">
                <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white text-2xl">&times;</button>
                <h2 className="text-2xl font-bold text-white mb-4">{campaign ? 'Edit' : 'Create'} Campaign</h2>

                <div className="flex-grow overflow-y-auto pr-2 space-y-4">
                    <FormRow label="Campaign Name"><input type="text" name="name" value={formData.name} onChange={handleChange} className={inputClass} /></FormRow>
                    <div className="grid grid-cols-2 gap-4">
                        <FormRow label="Platform">
                            <select name="platformId" value={formData.platformId} onChange={handleChange} className={inputClass}>
                                {platforms.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </FormRow>
                        <FormRow label="Status">
                            <select name="status" value={formData.status} onChange={handleChange} className={inputClass}>
                                <option value="ACTIVE">Active</option>
                                <option value="PAUSED">Paused</option>
                                <option value="COMPLETED">Completed</option>
                            </select>
                        </FormRow>
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <FormRow label="Start Date"><input type="date" name="startDate" value={formData.startDate} onChange={handleChange} className={inputClass} /></FormRow>
                        <FormRow label="End Date"><input type="date" name="endDate" value={formData.endDate} onChange={handleChange} className={inputClass} /></FormRow>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <FormRow label="Budget"><input type="number" name="budget" value={formData.budget} onChange={handleChange} className={inputClass} /></FormRow>
                        <FormRow label="Spend (optional)"><input type="number" name="spend" value={formData.spend} onChange={handleChange} className={inputClass} /></FormRow>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 mt-2 border-t border-gray-700">
                    <button type="button" onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                    <button type="button" onClick={handleSave} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Save Campaign</button>
                </div>
            </div>
        </div>
    );
};

export default CampaignEditorModal;