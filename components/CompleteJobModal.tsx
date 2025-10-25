import React, { useState } from 'react';
import { Job, JobInventoryItem, InventoryItem } from '../types';
import { toast } from 'react-hot-toast';

interface CompleteJobModalProps {
  job: Job;
  inventory: InventoryItem[];
  onClose: () => void;
  onConfirm: (jobId: string, usedInventory: JobInventoryItem[]) => void;
}

const CompleteJobModal: React.FC<CompleteJobModalProps> = ({ job, inventory, onClose, onConfirm }) => {
  const [inventoryUsage, setInventoryUsage] = useState<JobInventoryItem[]>(
    job.inventoryItems?.map(item => ({ ...item, actualQuantity: item.plannedQuantity })) || []
  );

  const handleQuantityChange = (inventoryItemId: string, newQuantity: string) => {
    const qty = parseFloat(newQuantity);
    setInventoryUsage(prev =>
      prev.map(item =>
        item.inventoryItemId === inventoryItemId
          ? { ...item, actualQuantity: isNaN(qty) ? 0 : qty }
          : item
      )
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const finalInventoryUsage = inventoryUsage.map(usedItem => {
        const masterItem = inventory.find(i => i.id === usedItem.inventoryItemId);
        return {
            ...usedItem,
            costPriceSnapshot: masterItem?.costPrice || usedItem.costPrice
        };
    });

    onConfirm(job.id, finalInventoryUsage);
    toast.success("Job completed successfully!");
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <form onSubmit={handleSubmit} className="bg-gray-800/80 backdrop-blur-lg border border-gray-700/50 p-6 rounded-2xl shadow-lg w-full max-w-lg relative max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-white text-2xl"
        >
          &times;
        </button>
        <h2 className="text-2xl font-bold text-white mb-2">Complete Job & Record Materials</h2>
        <p className="text-sm text-gray-300 mb-4">
          Confirm the actual quantity of materials used for job: <strong>{job.pestType}</strong>
        </p>

        <div className="flex-grow overflow-y-auto pr-2 space-y-3">
          {inventoryUsage.map(item => (
            <div key={item.inventoryItemId} className="bg-gray-900/70 p-3 rounded-lg grid grid-cols-3 gap-4 items-center">
              <div className="col-span-1">
                <p className="font-semibold text-white text-sm">{item.name}</p>
                <p className="text-xs text-gray-400">Planned: {item.plannedQuantity} {item.unitOfMeasure}</p>
              </div>
              <div className="col-span-2">
                 <label className="block text-xs font-medium text-gray-300 mb-1">Actual Quantity Used</label>
                 <div className="flex items-center">
                    <input
                        type="number"
                        step="any"
                        value={item.actualQuantity || ''}
                        onChange={e => handleQuantityChange(item.inventoryItemId, e.target.value)}
                        className="w-full bg-gray-700 p-2 rounded-md text-white shadow-inner"
                        required
                    />
                     <span className="ml-2 text-sm text-gray-400">{item.unitOfMeasure}</span>
                 </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-gray-700 flex-shrink-0">
          <button type="button" onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">
            Cancel
          </button>
          <button type="submit" className="bg-primary text-white px-4 py-2 rounded-full font-semibold">
            Confirm & Complete Job
          </button>
        </div>
      </form>
    </div>
  );
};

export default CompleteJobModal;