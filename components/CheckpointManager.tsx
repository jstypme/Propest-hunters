import React, { useState, useMemo } from 'react';
import { Job, Checkpoint, JobStepAction, UserRole, JobStep } from '../types';
import { toast } from 'react-hot-toast';
import QRCodeScannerModal from './QRCodeScannerModal';

interface JobPlanManagerProps {
  job: Job;
  role: UserRole;
  onAddCheckpoint: (jobId: string, checkpoint: Checkpoint) => void;
}

const JobPlanManager: React.FC<JobPlanManagerProps> = ({ job, role, onAddCheckpoint }) => {
  const [stepInputs, setStepInputs] = useState<Record<string, Partial<{
    code: string;
    data: string;
    note: string;
    file: File | null;
  }>>>({});

  const [checkedInstructions, setCheckedInstructions] = useState<Record<string, Record<number, boolean>>>({});
  const [isScanning, setIsScanning] = useState(false);
  
  const currentStepIndex = useMemo(() => job.checkpoints?.length || 0, [job.checkpoints]);

  const handleToggleInstruction = (stepId: string, instructionIndex: number) => {
    setCheckedInstructions(prev => ({
        ...prev,
        [stepId]: {
            ...(prev[stepId] || {}),
            [instructionIndex]: !prev[stepId]?.[instructionIndex]
        }
    }));
  };

  const handleInputChange = (stepId: string, field: 'code' | 'data' | 'note', value: string) => {
    setStepInputs(prev => ({
        ...prev,
        [stepId]: {
            ...(prev[stepId] || {}),
            [field]: value,
        }
    }));
  };
  
  const handleFileChange = (stepId: string, file: File | null) => {
    setStepInputs(prev => ({
        ...prev,
        [stepId]: {
            ...(prev[stepId] || {}),
            file: file,
        }
    }));
  };

  const handleCompleteStep = (step: JobStep) => {
    const inputs = stepInputs[step.id] || {};
    
    if (step.checkpointCode && (!inputs.code || inputs.code.trim().toUpperCase() !== (step.checkpointCode || '').trim().toUpperCase())) {
        toast.error('Incorrect verification code. Please try again.');
        return;
    }

    let noteParts: string[] = [];
    noteParts.push(`Completed step: "${step.title}".`);
    if(inputs.note) noteParts.push(`Note: ${inputs.note}`);
    if(inputs.data) noteParts.push(`Data: ${inputs.data}`);
    if(inputs.file) noteParts.push(`File: ${inputs.file.name}`);

    const newCheckpoint: Checkpoint = {
      id: `cp-${Date.now()}`,
      stepId: step.id,
      timestamp: Date.now(),
      note: noteParts.join(' | '),
    };

    onAddCheckpoint(job.id, newCheckpoint);
    toast.success(`Step "${step.title}" completed!`);
  };

  const getActionIcon = (action: JobStepAction) => {
    switch(action) {
      case JobStepAction.VERIFY_CODE: return '🔑';
      case JobStepAction.UPLOAD_IMAGE: return '🖼️';
      case JobStepAction.DATA_ENTRY: return '📝';
      default: return '➡️';
    }
  }

  const handleScanSuccess = (code: string) => {
      const activeStep = job.jobPlan?.[currentStepIndex];
      if (activeStep) {
          handleInputChange(activeStep.id, 'code', code.toUpperCase());
          toast.success("Code scanned successfully!");
      }
      setIsScanning(false);
  };

  const renderAdminView = () => (
     <div className="space-y-3">
        {job.jobPlan?.map((step, index) => (
            <div key={step.id} className="bg-gray-800 p-3 rounded-lg">
                <p className="font-bold text-white">{index + 1}. {step.title}</p>
                {step.location && <p className="text-xs text-sky-300">Location: {step.location}</p>}
                {step.checkpointCode && <p className="text-xs text-gray-400">Code: <span className="font-mono text-accent">{step.checkpointCode}</span></p>}
            </div>
        ))}
     </div>
  );

  const renderEmployeeView = () => (
     <>
     {isScanning && <QRCodeScannerModal onScan={handleScanSuccess} onClose={() => setIsScanning(false)} />}
     <div className="space-y-3">
        {job.jobPlan?.map((step, index) => {
            const isCompleted = index < currentStepIndex;
            const isActive = index === currentStepIndex;
            const isFuture = index > currentStepIndex;

            return (
              <div key={step.id || index} className={`p-3 rounded-xl transition-all duration-300 ${isCompleted ? 'bg-green-500/20' : isActive ? 'bg-gray-800' : 'bg-gray-800/50 opacity-60'}`}>
                  <div className="font-bold text-white flex items-center justify-between">
                    <div className="flex items-center">
                      <span className="text-xl mr-2">{getActionIcon(step.action)}</span> 
                      <span>{index + 1}. {step.title}</span>
                    </div>
                    {isCompleted && <span className="text-xs font-bold text-green-300 bg-green-700 px-2 py-1 rounded-full">COMPLETED</span>}
                  </div>
                  
                  {step.location && <p className="text-xs text-sky-300 mt-1 pl-8">{step.location}</p>}

                  <ul className="text-gray-300 text-sm pl-8 mt-2 mb-2 list-none space-y-2">
                    {step.instructions.map((inst, instIndex) => {
                      const isChecked = isCompleted || (isActive && checkedInstructions[step.id]?.[instIndex]);
                      return (
                        <li key={instIndex} className="flex items-start">
                          {isActive ? (
                            <input 
                                type="checkbox" 
                                checked={!!isChecked}
                                onChange={() => handleToggleInstruction(step.id, instIndex)}
                                className="mr-3 mt-1 h-4 w-4 flex-shrink-0 rounded border-gray-500 text-primary focus:ring-primary bg-transparent"
                            />
                          ) : (
                            <span className="mr-3 mt-1 text-primary flex-shrink-0">{isCompleted ? '✓' : '•'}</span>
                          )}
                          <span className={isChecked ? 'line-through text-gray-500' : ''}>{inst}</span>
                        </li>
                      );
                    })}
                  </ul>
                  
                  {isActive && (
                    <div className="pl-8 mt-3 space-y-3 border-t border-gray-700 pt-3">
                      {step.checkpointCode && (
                        <div className="flex items-center gap-2">
                            <input 
                                type="text"
                                placeholder="Enter Verification Code..."
                                value={stepInputs[step.id]?.code || ''}
                                onChange={(e) => handleInputChange(step.id, 'code', e.target.value.toUpperCase())}
                                className="flex-grow bg-gray-600 p-2 rounded-lg shadow-inner focus:outline-none focus:ring-2 focus:ring-sky font-mono tracking-widest"
                            />
                            <button onClick={() => setIsScanning(true)} className="bg-gray-700 p-2 rounded-lg hover:bg-gray-600">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h-1m-1-6v1m-1-1h.01M6 12h1m-1 6h1m6-1v1m-1-1h.01M12 6h.01M12 18h.01M12 2a10 10 0 100 20 10 10 0 000-20zm0 16a6 6 0 100-12 6 6 0 000 12z" /></svg>
                            </button>
                        </div>
                      )}
                      {step.action === JobStepAction.UPLOAD_IMAGE && (
                        <input 
                            type="file" accept="image/*"
                            onChange={(e) => handleFileChange(step.id, e.target.files ? e.target.files[0] : null)}
                            className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:font-semibold file:bg-gray-900 file:text-white"
                        />
                      )}
                      {step.action === JobStepAction.DATA_ENTRY && (
                        <textarea
                          placeholder="Enter data (e.g., poison mixtures)..."
                          value={stepInputs[step.id]?.data || ''}
                          onChange={(e) => handleInputChange(step.id, 'data', e.target.value)}
                          rows={2} className="w-full bg-gray-600 p-2 rounded-lg shadow-inner"
                        />
                      )}
                      <textarea
                          placeholder="Add an optional note..."
                          value={stepInputs[step.id]?.note || ''}
                          onChange={(e) => handleInputChange(step.id, 'note', e.target.value)}
                          rows={2} className="w-full bg-gray-600 p-2 rounded-lg shadow-inner"
                      />
                      <div className="flex justify-end">
                        <button 
                            onClick={() => handleCompleteStep(step)}
                            className="bg-sky text-white px-4 py-2 rounded-lg font-semibold hover:bg-sky-dark shadow-md active:shadow-inner"
                        >
                            Complete Step
                        </button>
                      </div>
                    </div>
                  )}
              </div>
            );
        })}
     </div>
     </>
  );

  return (
    <div className="p-4 bg-gray-700 border-t-2 border-gray-600">
      <h4 className="text-lg font-semibold text-white mb-3">Job Plan & Progress</h4>
      
      {job.jobPlan && job.jobPlan.length > 0 ? (
        role === UserRole.ADMIN ? renderAdminView() : renderEmployeeView()
      ) : (
          <p className="text-gray-400 text-center py-4">No job plan has been set for this service.</p>
      )}

      {job.inventoryItems && job.inventoryItems.length > 0 && (
        <>
            <h4 className="text-lg font-semibold text-white mb-3 mt-4">Required Materials</h4>
            <div className="bg-gray-800 p-3 rounded-xl">
                <ul className="space-y-1">
                    {job.inventoryItems.map(item => (
                        <li key={item.inventoryItemId} className="flex justify-between items-center text-sm p-1 border-b border-gray-700 last:border-0">
                            <div>
                                <span className="text-gray-200 font-semibold">{item.name}</span>
                                <span className="text-gray-400 text-xs ml-2">({item.unitSize})</span>
                            </div>
                            <span className="font-bold text-white bg-gray-700 px-2 py-1 rounded-md">{item.plannedQuantity} {item.unitOfMeasure}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </>
      )}
    </div>
  );
};

export default JobPlanManager;