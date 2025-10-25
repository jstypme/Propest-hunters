import React, { useState, useRef } from 'react';
import { Expense, Supplier } from '../types';
import { toast } from 'react-hot-toast';

interface ExpenseEditorModalProps {
    expense: Expense | 'new' | null;
    suppliers: Supplier[];
    onSave: (expense: Expense) => void;
    onClose: () => void;
}

const ExpenseEditorModal: React.FC<ExpenseEditorModalProps> = ({ expense, suppliers, onSave, onClose }) => {
    const isNew = expense === 'new';
    const getInitialState = () => {
        if (isNew) {
            return {
                id: '',
                description: '',
                category: 'OTHER' as Expense['category'],
                amount: 0,
                date: new Date().toISOString().split('T')[0],
                supplierId: '',
                paymentMethod: 'CARD' as Expense['paymentMethod'],
                receiptUrl: '',
            };
        }
        const existing = expense as Expense;
        return {
            ...existing,
            amount: existing.amount || 0,
            date: existing.date ? new Date(existing.date).toISOString().split('T')[0] : '',
        };
    };

    const [formData, setFormData] = useState(getInitialState());
    const [receiptPreview, setReceiptPreview] = useState(isNew ? '' : (expense as Expense).receiptUrl || '');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const newPreviewUrl = URL.createObjectURL(file);
            if (receiptPreview && receiptPreview.startsWith('blob:')) {
                URL.revokeObjectURL(receiptPreview);
            }
            setReceiptPreview(newPreviewUrl);
            setFormData(prev => ({ ...prev, receiptUrl: newPreviewUrl }));
        }
    };


    const handleSave = () => {
        if (!formData.description || formData.amount <= 0 || !formData.date) {
            toast.error("Description, a valid amount, and date are required.");
            return;
        }

        const finalExpense: Expense = {
            ...formData,
            id: formData.id || `exp-${Date.now()}`,
            category: formData.category as Expense['category'],
            amount: Number(formData.amount),
            date: new Date(formData.date).getTime(),
            paymentMethod: formData.paymentMethod as Expense['paymentMethod'],
            supplierId: formData.supplierId || undefined,
        };
        onSave(finalExpense);
    };

    const inputClass = "w-full bg-gray-900/70 p-2 rounded-lg text-white shadow-inner";
    const FormRow: React.FC<{ label: string, children: React.ReactNode, className?: string }> = ({ label, children, className }) => (
        <div className={className}>
            <label className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
            {children}
        </div>
    );
    
    const expenseCategories: Expense['category'][] = ['SUPPLIES', 'MARKETING', 'FUEL', 'SALARIES', 'RENT', 'OTHER'];
    const paymentMethods: Expense['paymentMethod'][] = ['CARD', 'CASH', 'EFT'];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800/80 backdrop-blur-lg border border-gray-700/50 p-6 rounded-2xl shadow-lg w-full max-w-lg relative max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
                <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white text-2xl">&times;</button>
                <h2 className="text-2xl font-bold text-white mb-4">{isNew ? 'Add New' : 'Edit'} Expense</h2>

                <div className="flex-grow overflow-y-auto pr-2 space-y-4">
                    <FormRow label="Description"><input type="text" name="description" value={formData.description} onChange={handleChange} className={inputClass} /></FormRow>
                    <div className="grid grid-cols-2 gap-4">
                        <FormRow label="Amount (VAT Incl.)"><input type="number" name="amount" value={formData.amount} onChange={handleChange} className={inputClass} /></FormRow>
                        <FormRow label="Date"><input type="date" name="date" value={formData.date} onChange={handleChange} className={inputClass} /></FormRow>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <FormRow label="Category">
                            <select name="category" value={formData.category} onChange={handleChange} className={inputClass}>
                                {expenseCategories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                            </select>
                        </FormRow>
                        <FormRow label="Supplier (Optional)">
                            <select name="supplierId" value={formData.supplierId} onChange={handleChange} className={inputClass}>
                                <option value="">None</option>
                                {suppliers.map(sup => <option key={sup.id} value={sup.id}>{sup.name}</option>)}
                            </select>
                        </FormRow>
                    </div>
                    <FormRow label="Payment Method">
                        <div className="flex gap-2">
                        {paymentMethods.map(method => (
                            <button 
                                key={method} 
                                type="button"
                                onClick={() => setFormData(p => ({...p, paymentMethod: method}))}
                                className={`flex-1 p-2 rounded-lg font-semibold text-sm transition-colors ${formData.paymentMethod === method ? 'bg-primary text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>
                                {method}
                            </button>
                        ))}
                        </div>
                    </FormRow>
                     <FormRow label="Receipt">
                        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                        <div className="flex items-center gap-4">
                            <button type="button" onClick={() => fileInputRef.current?.click()} className="bg-gray-700 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-gray-600">Upload Image</button>
                             {receiptPreview && <img src={receiptPreview} alt="Receipt Preview" className="h-12 w-12 object-cover rounded-lg"/>}
                        </div>
                    </FormRow>
                </div>

                <div className="flex justify-end gap-3 pt-4 mt-2 border-t border-gray-700">
                    <button type="button" onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                    <button type="button" onClick={handleSave} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Save Expense</button>
                </div>
            </div>
        </div>
    );
};

export default ExpenseEditorModal;