import React, { useState, useMemo, useEffect } from 'react';
import { Job, UserRole, JobStatus, Checkpoint, CompanyDetails, Employee, JobInventoryItem, Quote, JobTemplate, InventoryItem, EmployeePermission, PaymentStatus, QuoteStatus, Client } from '../types';
import JobCard from './JobCard';
import Spinner from './Spinner';
import { toast } from 'react-hot-toast';
import { mockJobs, mockInventoryItems, mockJobTemplates, mockClients } from '../services/mockData';
import CompleteJobModal from './CompleteJobModal';
import QuoteEditor from './QuoteEditor';

interface EmployeeDashboardProps {
    onLogout: () => void;
    companyDetails: CompanyDetails;
    employee: Employee;
}

const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ onLogout, companyDetails, employee }) => {
  // In a real app, this data would be fetched or managed in a global state
  const [allJobs, setAllJobs] = useState<Job[]>(mockJobs);
  const [allQuotes, setAllQuotes] = useState<Quote[]>([]); 
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [inventory, setInventory] = useState<InventoryItem[]>(mockInventoryItems);
  const [jobTemplates, setJobTemplates] = useState<JobTemplate[]>(mockJobTemplates);

  const [loading, setLoading] = useState(false);
  const [completingJob, setCompletingJob] = useState<Job | null>(null);
  const [isCreatingForm, setIsCreatingForm] = useState(false);
  
  const availableTabs = useMemo(() => {
    const tabs = [];
    if (employee.permissions.includes(EmployeePermission.MANAGE_JOBS)) {
      tabs.push('Jobs');
    }
    if (employee.permissions.includes(EmployeePermission.VIEW_EARNINGS)) {
      tabs.push('My Earnings');
    }
    return tabs;
  }, [employee.permissions]);
  
  const [activeTab, setActiveTab] = useState(availableTabs[0] || '');

  useEffect(() => {
    if (!availableTabs.includes(activeTab)) {
      setActiveTab(availableTabs[0] || '');
    }
  }, [availableTabs, activeTab]);

  const myJobs = useMemo(() => allJobs.filter(job => 
    job.employeeId === employee.id || 
    (job.employeeId === 'all' && job.status === JobStatus.DRAFT)
  ), [allJobs, employee.id]);

  const commissionStats = useMemo(() => {
    const commissionJobs = myJobs.filter(j => 
      (j.status === JobStatus.COMPLETED || j.status === JobStatus.INVOICED || j.paymentStatus === PaymentStatus.PAID) &&
      j.employeeCommissionPercentage && j.totalCharged
    );

    const totalCommission = commissionJobs.reduce((sum, job) => {
        return sum + (job.totalCharged! * (job.employeeCommissionPercentage! / 100));
    }, 0);
    
    return {
        jobs: commissionJobs,
        total: totalCommission
    };
  }, [myJobs]);

  const handleUpdateJobStatus = (jobId: string, status: JobStatus) => {
    const jobToUpdate = allJobs.find(j => j.id === jobId);
    if (!jobToUpdate) return;
    
    if (status === JobStatus.COMPLETED && jobToUpdate.inventoryItems && jobToUpdate.inventoryItems.length > 0) {
        setCompletingJob(jobToUpdate);
        return;
    }
    
    setAllJobs(prevJobs => prevJobs.map(job => {
      if (job.id === jobId) {
        const updatedJob = { ...job, status };
        // Claiming logic
        if (job.employeeId === 'all' && status === JobStatus.IN_PROGRESS) {
            updatedJob.employeeId = employee.id;
            updatedJob.employeeName = employee.name;
            toast.success(`Job claimed!`);
        }
        if (status === JobStatus.IN_PROGRESS) {
          updatedJob.startedAt = Date.now();
        } else if (status === JobStatus.COMPLETED) {
          updatedJob.completedAt = Date.now();
        }
        return updatedJob;
      }
      return job;
    }));
    toast.success(`Job status updated!`);
  };

  const handleCompleteJobWithInventory = (jobId: string, usedInventory: JobInventoryItem[]) => {
      setAllJobs(prevJobs => prevJobs.map(job => {
          if (job.id === jobId) {
              // In a real app, this would trigger an API call to update inventory quantities
              toast.success('Inventory usage logged!');
              return {
                  ...job,
                  status: JobStatus.COMPLETED,
                  completedAt: Date.now(),
                  inventoryItems: usedInventory
              };
          }
          return job;
      }));
      setCompletingJob(null);
  };
  
  const handleSaveNewInspectionForm = (form: Quote) => {
    // In a real app, this would be sent to the backend for the admin to review
    // For now, we simulate this by adding it to a shared state
    
    // Check if client exists, if not, create one.
     let client = clients.find(c => c.email.toLowerCase() === form.clientEmail.toLowerCase());
     let newClientId = client?.id;

     if (!client) {
         const newClient: Client = {
             id: `client-${Date.now()}`,
             name: form.clientName,
             email: form.clientEmail,
             phone: form.clientPhone,
             address: form.clientAddress,
             companyName: form.companyName,
             vatNumber: form.vatNumber,
             registrationNumber: form.registrationNumber,
             createdAt: Date.now(),
             broughtInByEmployeeId: employee.id, // Attribute new client to this employee
         };
         setClients(prev => [newClient, ...prev]);
         newClientId = newClient.id;
         toast.success(`New client "${newClient.name}" created and assigned to you.`);
     }

    const newForm = { ...form, clientId: newClientId! };
    setAllQuotes(prev => [...prev, newForm]); 
    setIsCreatingForm(false);
    toast.success('Inspection form submitted to admin for quoting.');
  };

  const handleAddCheckpoint = (jobId: string, checkpoint: Checkpoint) => {
    setAllJobs(prevJobs => prevJobs.map(job => 
        job.id === jobId 
            ? { ...job, checkpoints: [checkpoint, ...(job.checkpoints || [])] } 
            : job
    ));
    toast.success('Checkpoint added!');
  };

  const TabButton: React.FC<{tabName: string}> = ({ tabName }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors ${
        activeTab === tabName
          ? 'bg-white text-gray-900 shadow-md'
          : 'bg-gray-800 text-gray-200 hover:bg-gray-700'
      }`}
    >
      {tabName}
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col bg-gray-900 text-gray-200">
       <header className="bg-gray-800/80 backdrop-blur-sm p-4 border-b border-gray-700 flex justify-between items-center sticky top-0 z-20">
            <div className="flex items-center space-x-3">
                <img src={companyDetails.logoUrl} alt="Logo" className="h-10 w-10 rounded-full object-cover shadow-lg" />
                <h1 className="text-lg font-bold text-white whitespace-nowrap">{companyDetails.companyName}</h1>
                 <span className="text-xs font-medium capitalize bg-gray-700 text-white px-3 py-1 rounded-full">Employee Portal</span>
            </div>
            <div className="flex items-center gap-4">
                <div className="text-right">
                    <p className="font-bold text-sm text-white">{employee.name}</p>
                    <p className="text-xs text-gray-400">ID: {employee.employeeCode}</p>
                </div>
                <button
                    onClick={onLogout}
                    className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold hover:bg-gray-500 transition duration-300 shadow-lg active:shadow-inner text-sm"
                >
                    Logout
                </button>
            </div>
      </header>
      <main className="p-3 md:p-4 flex-grow">
        <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-4">
                 <div className="p-1 bg-gray-700 rounded-full flex items-center gap-1">
                    {availableTabs.map(tab => <TabButton key={tab} tabName={tab} />)}
                </div>
                {activeTab === 'Jobs' && employee.permissions.includes(EmployeePermission.CREATE_INSPECTION_FORM) && (
                    <button 
                        onClick={() => setIsCreatingForm(true)}
                        className="bg-primary text-white px-4 py-2 rounded-full font-semibold hover:bg-primary-dark transition duration-300 shadow-md active:shadow-inner text-sm whitespace-nowrap"
                    >
                        + Create Inspection Form
                    </button>
                )}
            </div>

           {activeTab === 'Jobs' && (
             <>
                <h2 className="text-xl md:text-2xl font-bold mb-4 text-center md:text-left text-white">Assigned Jobs</h2>
                {loading ? (
                <Spinner />
                ) : (
                <div className="space-y-4">
                    {myJobs.length > 0 ? myJobs.map(job => <JobCard key={job.id} job={job} role={UserRole.EMPLOYEE} onUpdateStatus={handleUpdateJobStatus} onAddCheckpoint={handleAddCheckpoint} />) : <p className="text-gray-400 text-center">No jobs assigned.</p>}
                </div>
                )}
             </>
           )}

           {activeTab === 'My Earnings' && (
                <div>
                    <div className="bg-gray-800 p-4 rounded-2xl shadow-lg mb-4 text-center">
                        <p className="text-sm text-gray-400">Total Commission Earned (Current Period)</p>
                        <p className="text-4xl font-bold text-green-400">{companyDetails.currencySymbol}{commissionStats.total.toFixed(2)}</p>
                    </div>
                    <div className="bg-gray-800 rounded-2xl shadow-lg overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-gray-900 border-b-2 border-gray-700">
                                <tr>
                                    <th className="p-3 text-sm font-semibold text-white">Job</th>
                                    <th className="p-3 text-sm font-semibold text-white">Date Completed</th>
                                    <th className="p-3 text-sm font-semibold text-white text-right">Job Total</th>
                                    <th className="p-3 text-sm font-semibold text-white text-right">Rate</th>
                                    <th className="p-3 text-sm font-semibold text-white text-right">Commission</th>
                                </tr>
                            </thead>
                            <tbody>
                                {commissionStats.jobs.map(job => {
                                    const commission = job.totalCharged! * (job.employeeCommissionPercentage! / 100);
                                    return (
                                         <tr key={job.id} className="border-b border-gray-700 last:border-b-0">
                                            <td className="p-3 text-sm text-gray-300">{job.pestType} for {job.clientName}</td>
                                            <td className="p-3 text-sm text-gray-300">{job.completedAt ? new Date(job.completedAt).toLocaleDateString() : 'N/A'}</td>
                                            <td className="p-3 text-sm text-gray-300 text-right">{companyDetails.currencySymbol}{job.totalCharged!.toFixed(2)}</td>
                                            <td className="p-3 text-sm text-sky-300 text-right">{job.employeeCommissionPercentage!.toFixed(1)}%</td>
                                            <td className="p-3 text-sm text-green-400 font-bold text-right">{companyDetails.currencySymbol}{commission.toFixed(2)}</td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
           )}
           {activeTab === '' && (
              <div className="text-center py-12">
                  <h2 className="text-2xl font-bold text-white">No sections available.</h2>
                  <p className="text-gray-400 mt-2">Please contact an administrator to grant you permissions.</p>
              </div>
            )}

        </div>
      </main>
       {completingJob && (
        <CompleteJobModal
            job={completingJob}
            inventory={inventory}
            onClose={() => setCompletingJob(null)}
            onConfirm={handleCompleteJobWithInventory}
        />
      )}
      {isCreatingForm && (
        <QuoteEditor
            mode="form"
            onSave={handleSaveNewInspectionForm}
            onCancel={() => setIsCreatingForm(false)}
            templates={jobTemplates}
            companyDetails={companyDetails}
            inventory={inventory}
        />
      )}
    </div>
  );
};

export default EmployeeDashboard;