import React, { useState } from 'react';
import { Job, JobStatus, UserRole, Checkpoint, PaymentStatus } from '../types';
import { toast } from 'react-hot-toast';
import JobPlanManager from './CheckpointManager';

interface JobCardProps {
  job: Job;
  role: UserRole;
  onUpdateStatus: (jobId: string, status: JobStatus) => void;
  onAddCheckpoint: (jobId: string, checkpoint: Checkpoint) => void;
  onAdminCompleteClick?: (job: Job) => void;
  onShowSummaryQR?: (job: Job) => void;
}

const JobCard: React.FC<JobCardProps> = ({ job, role, onUpdateStatus, onAddCheckpoint, onAdminCompleteClick, onShowSummaryQR }) => {
  const [isDetailsVisible, setIsDetailsVisible] = useState(false);

  const getStatusStyles = (status: JobStatus) => {
    switch (status) {
      case JobStatus.DRAFT:
        return 'bg-accent text-white font-bold';
      case JobStatus.IN_PROGRESS:
        return 'bg-sky text-white font-bold';
      case JobStatus.COMPLETED:
      case JobStatus.INVOICED:
        return 'bg-primary text-white font-bold';
      default:
        return 'bg-gray-500 text-white font-bold';
    }
  };

  const handleUpdateJobStatus = (jobId: string, status: JobStatus) => {
    onUpdateStatus(jobId, status);
    // If a user starts a job, automatically open the details view.
    if ((role === UserRole.EMPLOYEE || role === UserRole.ADMIN) && status === JobStatus.IN_PROGRESS) {
        setIsDetailsVisible(true);
    }
  };
  
  return (
    <div className="bg-gray-800 rounded-2xl shadow-lg overflow-hidden transition-all duration-300">
      <div className="p-4 flex flex-col md:flex-row gap-4 items-center">
        <div className="flex-grow text-center md:text-left">
          <h3 className="text-base md:text-lg font-bold text-white">{job.pestType} Control</h3>
          <p className="text-gray-300 font-semibold text-sm">Client: {job.clientName}</p>
          <p className="text-gray-400 text-xs">{job.clientEmail}</p>
          <p className="text-gray-400 text-xs">Scheduled: {new Date(job.scheduledAt).toLocaleDateString()}</p>
        </div>

        {role === UserRole.ADMIN && job.employeeName && (
             <div className="flex items-center gap-2 bg-gray-700 p-2 rounded-full">
                <img src={`https://i.pravatar.cc/150?u=${job.employeeId}`} alt={job.employeeName} className="w-6 h-6 rounded-full" />
                <span className="text-xs font-semibold text-gray-200">{job.employeeName}</span>
            </div>
        )}

        <div className="flex flex-col space-y-2 w-full sm:w-40 self-center">
          <div className={`px-3 py-1 text-xs rounded-full text-center ${getStatusStyles(job.status)} shadow-md`}>
            {job.paymentStatus === PaymentStatus.PAID ? 'PAID' : job.status.replace('_', ' ')}
          </div>
          {(role === UserRole.EMPLOYEE || role === UserRole.ADMIN) && job.status === JobStatus.DRAFT && (
            <button 
              onClick={() => handleUpdateJobStatus(job.id, JobStatus.IN_PROGRESS)}
              className="bg-sky text-white px-3 py-2 rounded-full hover:bg-sky-dark transition duration-300 w-full font-semibold text-xs shadow-md active:shadow-inner"
            >
              {role === UserRole.EMPLOYEE && job.employeeId === 'all' ? 'Claim & Start' : 'Start Job'}
            </button>
          )}
          {role === UserRole.EMPLOYEE && job.status === JobStatus.IN_PROGRESS && (
            <button 
              onClick={() => handleUpdateJobStatus(job.id, JobStatus.COMPLETED)}
              className="bg-primary text-white px-3 py-2 rounded-full hover:bg-primary-dark transition duration-300 w-full font-semibold text-xs shadow-md active:shadow-inner"
            >
              Complete Job
            </button>
          )}
          {role === UserRole.ADMIN && job.status === JobStatus.IN_PROGRESS && onAdminCompleteClick && (
            <button 
              onClick={() => onAdminCompleteClick(job)}
              className="bg-primary text-white px-3 py-2 rounded-full hover:bg-primary-dark transition duration-300 w-full font-semibold text-xs shadow-md active:shadow-inner"
            >
              Complete Job
            </button>
          )}
           {role === UserRole.ADMIN && onShowSummaryQR && (job.status === JobStatus.COMPLETED || job.status === JobStatus.INVOICED || job.paymentStatus === PaymentStatus.PAID) && (
             <button 
                onClick={() => onShowSummaryQR(job)}
                className="bg-gray-600 text-white px-3 py-2 rounded-full hover:bg-gray-500 transition duration-300 w-full font-semibold text-xs shadow-md active:shadow-inner flex items-center justify-center gap-2"
              >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h-1m-1-6v1m-1-1h.01M6 12h1m-1 6h1m6-1v1m-1-1h.01M12 6h.01M12 18h.01M12 2a10 10 0 100 20 10 10 0 000-20zm0 16a6 6 0 100-12 6 6 0 000 12z" /></svg>
                Show Summary QR
              </button>
           )}
           <button 
            onClick={() => setIsDetailsVisible(!isDetailsVisible)}
            className="bg-gray-600 text-white px-3 py-2 rounded-full hover:bg-gray-500 transition duration-300 w-full font-semibold text-xs shadow-md active:shadow-inner"
          >
            {isDetailsVisible ? 'Hide Details' : 'View Details'}
          </button>
        </div>
      </div>
      {isDetailsVisible && <JobPlanManager job={job} role={role} onAddCheckpoint={onAddCheckpoint} />}
    </div>
  );
};

export default JobCard;