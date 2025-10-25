import React, { useState, useMemo } from 'react';
import { Quote, JobStep, QuotedInventoryItem, JobStepAction, QuoteStatus, JobTemplate, CompanyDetails, InventoryItem } from '../types';
import { toast } from 'react-hot-toast';
import { generateCheckpointCode } from '../utils/codeGenerator';
import InfoTooltip from './InfoTooltip';

const FormRow: React.FC<{ label: string, children: React.ReactNode, className?: string, tooltip?: string }> = ({ label, children, className, tooltip }) => (
    <div className={className}>
        <label className="block text-sm font-medium text-gray-300 mb-1">
            <div className="flex items-center gap-1.5">
                {label}
                {tooltip && <InfoTooltip text={tooltip} />}
            </div>
        </label>
        {children}
    </div>
);

interface QuoteEditorProps {
    mode: 'form' | 'quote';
    existingQuote?: Quote | null;
    onSave: (form: Quote) => void;
    onCancel: () => void;
    templates: JobTemplate[];
    companyDetails: CompanyDetails;
    inventory: InventoryItem[];
}

const QuoteEditor: React.FC<QuoteEditorProps> = ({ mode, existingQuote = null, onSave, onCancel, templates, companyDetails, inventory }) => {
    
    const [quote, setQuote] = useState<Partial<Quote>>(existingQuote || { jobPlan: [], quotedItems: [], notes: '', reportIntro: '' });
    const [jobPlan, setJobPlan] = useState<JobStep[]>(existingQuote ? JSON.parse(JSON.stringify(existingQuote.jobPlan)) : []);
    const [quotedItems, setQuotedItems] = useState<QuotedInventoryItem[]>(existingQuote ? JSON.parse(JSON.stringify(existingQuote.quotedItems)) : []);
    
    const [inventorySearch, setInventorySearch] = useState('');
    const [linkingInventoryForStep, setLinkingInventoryForStep] = useState<number | null>(null);

    const isQuoteMode = mode === 'quote' || !!existingQuote?.quoteNumber.startsWith('Q-');
    const title = isQuoteMode ? 'Quote Builder' : 'Onsite Inspection Form';
    const finalButtonText = isQuoteMode ? 'Save & Generate Quote' : 'Save Inspection Form';

    const serviceSubtotal = useMemo(() => jobPlan.reduce((sum, step) => sum + (step.cost || 0), 0), [jobPlan]);
    const inventorySubtotal = useMemo(() => quotedItems.reduce((sum, item) => sum + (item.quantity * item.sellingPrice), 0), [quotedItems]);
    const totalCost = useMemo(() => serviceSubtotal + inventorySubtotal, [serviceSubtotal, inventorySubtotal]);
    const subtotalExclVat = useMemo(() => totalCost / (1 + companyDetails.vatRate / 100), [totalCost, companyDetails.vatRate]);
    const vatAmount = useMemo(() => totalCost - subtotalExclVat, [totalCost, subtotalExclVat]);

    const handleSave = () => {
        if (!quote.clientName || !quote.clientEmail || !quote.clientPhone || !quote.clientAddress) {
            toast.error("Please fill in all required client details.");
            return;
        }

        const finalQuote: Quote = {
            id: existingQuote?.id || `quote-${Date.now()}`,
            clientId: existingQuote?.clientId || '',
            quoteNumber: existingQuote?.quoteNumber || `FORM-${Date.now().toString().slice(-4)}`,
            createdAt: existingQuote?.createdAt || Date.now(),
            status: isQuoteMode ? QuoteStatus.SENT : QuoteStatus.DRAFT,
            clientName: quote.clientName!,
            clientEmail: quote.clientEmail!,
            clientPhone: quote.clientPhone!,
            clientAddress: quote.clientAddress!,
            companyName: quote.companyName,
            vatNumber: quote.vatNumber,
            registrationNumber: quote.registrationNumber,
            jobPlan: jobPlan,
            quotedItems: quotedItems,
            reportIntro: quote.reportIntro,
            notes: quote.notes,
        };
        onSave(finalQuote);
    };
    
    const handleStepChange = (index: number, field: keyof JobStep, value: any) => {
        const newPlan = [...jobPlan];
        const step = { ...newPlan[index], [field]: value };
        newPlan[index] = step;
        setJobPlan(newPlan);
    };
    
    const generateCodeForStep = (index: number) => {
        const newPlan = [...jobPlan];
        const step = newPlan[index];
        step.checkpointCode = generateCheckpointCode();
        setJobPlan(newPlan);
        toast.success(`Code ${step.checkpointCode} generated!`);
    };
    
    const handleInstructionChange = (stepIndex: number, instIndex: number, value: string) => {
        const newPlan = [...jobPlan];
        const newInstructions = [...newPlan[stepIndex].instructions];
        newInstructions[instIndex] = value;
        newPlan[stepIndex] = { ...newPlan[stepIndex], instructions: newInstructions };
        setJobPlan(newPlan);
    };
    
    const addInstruction = (stepIndex: number) => {
        const newPlan = [...jobPlan];
        newPlan[stepIndex].instructions.push('');
        setJobPlan(newPlan);
    };

    const removeInstruction = (stepIndex: number, instIndex: number) => {
        const newPlan = [...jobPlan];
        newPlan[stepIndex].instructions = newPlan[stepIndex].instructions.filter((_, i) => i !== instIndex);
        setJobPlan(newPlan);
    };

    const addStep = () => setJobPlan([...jobPlan, { id: `new-step-${Date.now()}`, title: '', instructions: [''], action: JobStepAction.TEXT, cost: 0, linkedInventory: [] }]);
    const removeStep = (index: number) => {
        const newPlan = jobPlan.filter((_, i) => i !== index);
        setJobPlan(newPlan);
        reconcileQuotedItems(newPlan);
    }

    const reconcileQuotedItems = (plan: JobStep[]) => {
        const inventoryMap = new Map<string, { item: InventoryItem, quantity: number }>();

        plan.forEach(step => {
            step.linkedInventory?.forEach(linkedItem => {
                const masterItem = inventory.find(i => i.id === linkedItem.inventoryItemId);
                if (!masterItem) return;

                const existing = inventoryMap.get(linkedItem.inventoryItemId);
                if (existing) {
                    existing.quantity += linkedItem.quantity;
                } else {
                    inventoryMap.set(linkedItem.inventoryItemId, { item: masterItem, quantity: linkedItem.quantity });
                }
            });
        });

        const newQuotedItems = Array.from(inventoryMap.values()).map(({ item, quantity }) => {
            const existingOverride = quotedItems.find(qi => qi.inventoryItemId === item.id);
            return {
                inventoryItemId: item.id,
                name: item.name,
                quantity: quantity,
                unitOfMeasure: item.unitOfMeasure,
                unitSize: item.unitSize,
                costPrice: item.costPrice,
                sellingPrice: existingOverride?.sellingPrice || item.sellingPrice,
            };
        });

        setQuotedItems(newQuotedItems);
    };

    const handleLinkInventory = (stepIndex: number, item: InventoryItem) => {
        const newPlan = [...jobPlan];
        const step = newPlan[stepIndex];
        const newLink = { inventoryItemId: item.id, name: item.name, quantity: 1 };
        step.linkedInventory = [...(step.linkedInventory || []), newLink];
        setJobPlan(newPlan);
        reconcileQuotedItems(newPlan);
        toast.success(`"${item.name}" linked to step.`);
    };

    const removeLinkedInventory = (stepIndex: number, linkedIndex: number) => {
        const newPlan = [...jobPlan];
        const step = newPlan[stepIndex];
        step.linkedInventory = step.linkedInventory?.filter((_, i) => i !== linkedIndex);
        setJobPlan(newPlan);
        reconcileQuotedItems(newPlan);
    };
    
    const removeInventoryItem = (itemId: string) => {
        const newPlan = jobPlan.map(step => ({
            ...step,
            linkedInventory: step.linkedInventory?.filter(linked => linked.inventoryItemId !== itemId)
        }));
        setJobPlan(newPlan);
        reconcileQuotedItems(newPlan);
    };

    const handleQuotedItemQtyChange = (itemId: string, quantity: number) => {
        setQuotedItems(quotedItems.map(item => item.inventoryItemId === itemId ? { ...item, quantity: Math.max(0, quantity) } : item));
    };
    const handleQuotedItemPriceChange = (itemId: string, sellingPrice: number) => {
        setQuotedItems(quotedItems.map(item => item.inventoryItemId === itemId ? { ...item, sellingPrice: Math.max(0, sellingPrice) } : item));
    }

    const filteredInventory = useMemo(() => {
        return inventory.filter(item => item.name.toLowerCase().includes(inventorySearch.toLowerCase()));
    }, [inventory, inventorySearch]);

    const inputClass = "w-full bg-gray-900/70 p-2 rounded-lg text-white";

    return (
      <div className="fixed inset-0 bg-gray-900/95 backdrop-blur-sm z-40 flex flex-col p-4 text-white">
        <header className="flex-shrink-0 flex justify-between items-center p-4 border-b border-gray-700">
            <h2 className="text-2xl font-bold">{title}</h2>
            <div className="flex items-center gap-4">
                 <button type="button" onClick={onCancel} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                 <button type="button" onClick={handleSave} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">{finalButtonText}</button>
            </div>
        </header>
        
        <div className="flex-grow grid grid-cols-1 lg:grid-cols-3 gap-4 overflow-hidden p-4">
            {/* Left Column: Client & Plan */}
            <div className="lg:col-span-2 flex flex-col gap-4 overflow-y-auto pr-2">
                {/* Client Details */}
                <div className="bg-gray-800 p-4 rounded-xl">
                    <h3 className="font-bold text-lg mb-3">Client Details</h3>
                    <div className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <FormRow label="Full Name"><input type="text" value={quote.clientName || ''} onChange={e => setQuote({...quote, clientName: e.target.value})} className={inputClass} required /></FormRow>
                            <FormRow label="Company Name (Optional)"><input type="text" value={quote.companyName || ''} onChange={e => setQuote({...quote, companyName: e.target.value})} className={inputClass} /></FormRow>
                            <FormRow label="Email"><input type="email" value={quote.clientEmail || ''} onChange={e => setQuote({...quote, clientEmail: e.target.value})} className={inputClass} required /></FormRow>
                            <FormRow label="Phone Number"><input type="tel" value={quote.clientPhone || ''} onChange={e => setQuote({...quote, clientPhone: e.target.value})} className={inputClass} required /></FormRow>
                        </div>
                        <FormRow label="Full Address"><input type="text" value={quote.clientAddress || ''} onChange={e => setQuote({...quote, clientAddress: e.target.value})} className={inputClass} required /></FormRow>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                             <FormRow label="VAT Number (Optional)"><input type="text" value={quote.vatNumber || ''} onChange={e => setQuote({...quote, vatNumber: e.target.value})} className={inputClass} /></FormRow>
                             <FormRow label="Company Reg. Number (Optional)"><input type="text" value={quote.registrationNumber || ''} onChange={e => setQuote({...quote, registrationNumber: e.target.value})} className={inputClass} /></FormRow>
                        </div>
                    </div>
                </div>

                {/* Job Plan */}
                <div className="bg-gray-800 p-4 rounded-xl">
                     <div className="flex items-center gap-2 mb-4">
                        <label className="text-sm font-medium text-gray-300">Load Template:</label>
                        <select onChange={e => setJobPlan(templates.find(t => t.id === e.target.value)?.steps || [])} className="bg-gray-900/70 p-2 rounded-lg text-white">
                            <option value="">Start from scratch</option>
                            {templates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                        </select>
                    </div>
                    <div className="space-y-3">
                        {jobPlan.map((step, index) => (
                            <div key={step.id} className="bg-gray-900/70 p-3 rounded-lg space-y-3">
                                <div className="flex justify-between items-start">
                                    <input type="text" placeholder="Checkpoint Title" value={step.title} onChange={e => handleStepChange(index, 'title', e.target.value)} className="w-full bg-gray-800 p-2 rounded-md text-white font-semibold" />
                                    <button onClick={() => removeStep(index)} className="text-red-500 hover:text-red-400 font-bold text-2xl ml-4">&times;</button>
                                </div>
                                <FormRow label="Checkpoint Location"><input type="text" placeholder="e.g., Kitchen under sink" value={step.location || ''} onChange={e => handleStepChange(index, 'location', e.target.value)} className="w-full bg-gray-800 p-1 rounded-md text-white text-sm" /></FormRow>
                                <div>
                                    <label className="text-xs font-semibold text-gray-400">Instructions</label>
                                    {step.instructions.map((inst, instIndex) => (
                                        <div key={instIndex} className="flex items-center gap-2 mt-1">
                                            <input type="text" placeholder="Instruction..." value={inst} onChange={e => handleInstructionChange(index, instIndex, e.target.value)} className="w-full bg-gray-800 p-1 rounded-md text-white text-sm" />
                                            <button onClick={() => removeInstruction(index, instIndex)} className="text-red-500 hover:text-red-400 text-lg">&times;</button>
                                        </div>
                                    ))}
                                    <button onClick={() => addInstruction(index)} className="text-sky-400 hover:text-sky-300 text-xs font-semibold mt-1">+ Add Instruction</button>
                                </div>
                                 <div className="grid grid-cols-2 gap-4">
                                    <FormRow label="Verification Code">
                                        <div className="flex items-center gap-2">
                                            <input type="text" readOnly value={step.checkpointCode || 'None'} className="w-full bg-gray-800 p-2 rounded-md text-accent font-mono" />
                                            <button onClick={() => generateCodeForStep(index)} className="bg-sky text-white px-3 py-1 rounded-full text-xs font-semibold">Generate</button>
                                        </div>
                                    </FormRow>
                                    <FormRow label="Cost (VAT Incl.)"><div className="flex items-center"><span className="text-gray-400 mr-1">{companyDetails.currencySymbol}</span><input type="number" placeholder="Cost" value={step.cost || ''} onChange={e => handleStepChange(index, 'cost', parseFloat(e.target.value) || 0)} className="w-full bg-gray-800 p-2 rounded-md text-white" /></div></FormRow>
                                 </div>
                                 <div>
                                    <label className="text-xs font-semibold text-gray-400">Linked Materials</label>
                                    <div className="space-y-1 mt-1">
                                        {step.linkedInventory?.map((linked, linkedIndex) => (
                                            <div key={linkedIndex} className="flex justify-between items-center bg-gray-800 p-1 rounded-md text-sm">
                                                <span>{linked.name}</span>
                                                <button onClick={() => removeLinkedInventory(index, linkedIndex)} className="text-red-500 hover:text-red-400 text-lg">&times;</button>
                                            </div>
                                        ))}
                                    </div>
                                    <button onClick={() => setLinkingInventoryForStep(index)} className="text-sky-400 hover:text-sky-300 text-xs font-semibold mt-1">+ Link Material</button>
                                 </div>
                            </div>
                        ))}
                         <button onClick={addStep} className="mt-4 bg-sky text-white px-3 py-1 rounded-full text-sm font-semibold">+ Add Service Checkpoint</button>
                    </div>
                </div>
            </div>

            {/* Right Column: Materials & Summary */}
            <div className="lg:col-span-1 flex flex-col gap-4 overflow-y-auto pr-2">
                 <div className="bg-gray-800 p-4 rounded-xl">
                    <h3 className="font-bold text-lg mb-3">Materials & Products</h3>
                     <div className="flex-grow overflow-y-auto space-y-2 pr-2">
                        {quotedItems.length > 0 ? quotedItems.map(item => (
                            <div key={item.inventoryItemId} className="bg-gray-900/70 p-2 rounded-lg text-sm">
                                <p className="font-semibold text-white">{item.name}</p>
                                <div className="flex items-center gap-2 w-full justify-between mt-1">
                                    <div className="flex items-center">
                                        <span className="text-gray-400 mr-1">{companyDetails.currencySymbol}</span>
                                        <input type="number" step="0.01" value={item.sellingPrice} onChange={e => handleQuotedItemPriceChange(item.inventoryItemId, Number(e.target.value))} className="w-20 bg-gray-800 p-1 rounded-md text-center text-white"/>
                                    </div>
                                    <input type="number" step="any" value={item.quantity} onChange={e => handleQuotedItemQtyChange(item.inventoryItemId, Number(e.target.value))} className="w-16 bg-gray-800 p-1 rounded-md text-center text-white"/>
                                    <button onClick={() => removeInventoryItem(item.inventoryItemId)} className="text-red-500 font-bold text-xl">&times;</button>
                                </div>
                            </div>
                        )) : <p className="text-center text-gray-500 py-4">No materials added. Link them to service steps.</p>}
                    </div>
                 </div>
                 <div className="bg-gray-800 p-4 rounded-xl space-y-1">
                    <h3 className="font-bold text-lg mb-2">Quote Summary</h3>
                     <div className="flex justify-between text-sm"><span className="text-gray-400">Service Total:</span><span>{companyDetails.currencySymbol}{serviceSubtotal.toFixed(2)}</span></div>
                     <div className="flex justify-between text-sm"><span className="text-gray-400">Materials Total:</span><span>{companyDetails.currencySymbol}{inventorySubtotal.toFixed(2)}</span></div>
                     <div className="flex justify-between text-sm pt-2 border-t border-gray-700 mt-1"><span className="text-gray-400">Subtotal (Excl. VAT):</span><span>{companyDetails.currencySymbol}{subtotalExclVat.toFixed(2)}</span></div>
                     <div className="flex justify-between text-sm"><span className="text-gray-400">VAT ({companyDetails.vatRate}%):</span><span>{companyDetails.currencySymbol}{vatAmount.toFixed(2)}</span></div>
                     <div className="flex justify-between text-xl font-bold pt-2 border-t border-gray-700 mt-1"><span>Total (Incl. VAT):</span><span>{companyDetails.currencySymbol}{totalCost.toFixed(2)}</span></div>
                 </div>
                 <div className="bg-gray-800 p-4 rounded-xl flex-grow flex flex-col">
                    <FormRow label="Scope of Work" tooltip="Explain what will be done and why. This appears on the client's quote.">
                        <textarea value={quote.reportIntro || ''} onChange={e => setQuote({...quote, reportIntro: e.target.value})} className={`${inputClass} flex-grow min-h-[100px]`}></textarea>
                    </FormRow>
                 </div>
            </div>
        </div>
        {linkingInventoryForStep !== null && (
            <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setLinkingInventoryForStep(null)}>
                <div className="bg-gray-800 p-4 rounded-xl shadow-lg w-full max-w-md" onClick={e => e.stopPropagation()}>
                    <h3 className="font-semibold text-white mb-2">Link Material</h3>
                    <input type="text" placeholder="Search inventory..." value={inventorySearch} onChange={e => setInventorySearch(e.target.value)} className="w-full bg-gray-700 p-2 rounded-lg mb-2 text-sm"/>
                    <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
                        {filteredInventory.map(item => (
                            <div key={item.id} onClick={() => { handleLinkInventory(linkingInventoryForStep, item); setLinkingInventoryForStep(null); }} className="bg-gray-900 p-2 rounded-lg flex justify-between items-center text-sm cursor-pointer hover:bg-primary">
                                <div><p className="font-semibold text-white">{item.name}</p><p className="text-xs text-gray-400">{item.sku} | In Stock: {item.quantityInStock}</p></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}
      </div>
    );
};

export default QuoteEditor;