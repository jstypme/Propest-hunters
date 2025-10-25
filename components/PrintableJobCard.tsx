import React, { useEffect, useRef } from 'react';
import { Job, CompanyDetails, JobStepAction } from '../types';

interface PrintableJobCardProps {
  job: Job;
  companyDetails: CompanyDetails;
  onClose: () => void;
  onPrintQRCodes: (steps: any[], clientName: string, identifier: string) => void;
}

const PrintableJobCard: React.FC<PrintableJobCardProps> = ({ job, companyDetails, onClose, onPrintQRCodes }) => {
  const handlePrint = () => {
    window.print();
  };
  
  const QRCodeCanvas: React.FC<{ code: string }> = ({ code }) => {
      const canvasRef = useRef<HTMLCanvasElement>(null);
      useEffect(() => {
          if (canvasRef.current && code) {
              const QRCode = (window as any).QRCode;
              QRCode.toCanvas(canvasRef.current, code, { errorCorrectionLevel: 'H' }, (error: any) => {
                  if (error) console.error(error);
              });
          }
      }, [code]);
      return <canvas ref={canvasRef} className="w-24 h-24" />;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 print:hidden">
       <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #printable-area, #printable-area * {
            visibility: visible;
          }
          #printable-area {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            height: auto;
            font-size: 12px;
          }
          .break-inside-avoid {
            page-break-inside: avoid;
          }
           .break-before-page {
            page-break-before: always;
          }
        }
      `}</style>
      <div className="bg-gray-800 p-6 rounded-2xl shadow-lg w-full max-w-4xl relative max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <h2 className="text-2xl font-bold text-white">Printable Job Card</h2>
          <div>
            <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl mr-4">&times;</button>
            <button onClick={() => onPrintQRCodes(job.jobPlan || [], job.clientName, `Job #${job.id}`)} className="bg-sky text-white px-4 py-2 rounded-full font-semibold mr-2">Print QR Codes</button>
            <button onClick={handlePrint} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Print Job Card</button>
          </div>
        </div>

        <div className="flex-grow overflow-y-auto bg-white text-black p-8 font-sans">
          <div id="printable-area">
            {/* Header */}
            <div className="flex justify-between items-start pb-4 border-b-2 border-gray-400">
              <div>
                <img src={companyDetails.logoUrl} alt="Logo" className="h-20 w-auto" />
                <h1 className="text-3xl font-bold mt-2">{companyDetails.companyName}</h1>
                <p className="text-sm">{companyDetails.address}</p>
                <p className="text-sm">Tel: {companyDetails.phone} | Email: {companyDetails.email}</p>
              </div>
              <div className="text-right">
                <h2 className="text-2xl font-bold">JOB CARD</h2>
                <p><strong>Job ID:</strong> {job.id}</p>
                <p><strong>Scheduled:</strong> {new Date(job.scheduledAt).toLocaleString()}</p>
              </div>
            </div>
            
            {/* Client Details */}
            <div className="mt-6 p-4 border border-gray-400 rounded-lg">
              <h3 className="text-xl font-bold mb-2">Client Details</h3>
              <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                <p><strong>Name:</strong> {job.clientName}</p>
                <p><strong>Company:</strong> {job.companyName || 'N/A'}</p>
                <p><strong>Email:</strong> {job.clientEmail}</p>
                <p><strong>Phone:</strong> {job.clientPhone || 'N/A'}</p>
                <p className="col-span-2"><strong>Address:</strong> {job.clientAddress || 'N/A'}</p>
              </div>
            </div>

            {/* Job Plan */}
            <div className="mt-6">
              <h3 className="text-xl font-bold mb-2">Job Plan & Checklist</h3>
              <div className="space-y-4">
                {job.jobPlan?.map((step, index) => (
                  <div key={step.id} className="p-3 border border-gray-300 rounded-lg break-inside-avoid">
                    <h4 className="text-lg font-bold">{index + 1}. {step.title}</h4>
                    {step.location && <p className="text-sm font-semibold text-blue-700">Location: {step.location}</p>}
                    <ul className="list-none pl-2 mt-2 space-y-1">
                      {step.instructions.map((inst, i) => (
                        <li key={i} className="flex items-center">
                          <span className="inline-block w-5 h-5 border border-gray-500 rounded mr-3"></span>
                          <span>{inst}</span>
                        </li>
                      ))}
                    </ul>
                    {step.checkpointCode && (
                      <div className="mt-3 p-2 bg-gray-100 rounded flex justify-between items-center">
                        <div>
                            <p className="font-bold">VERIFICATION REQUIRED</p>
                            <p><strong>Code:</strong> <span className="font-mono text-lg tracking-widest">{step.checkpointCode}</span></p>
                            <p className="mt-1"><strong>Entered Code:</strong> _______________________</p>
                        </div>
                        {step.checkpointCode && <QRCodeCanvas code={step.checkpointCode} />}
                      </div>
                    )}
                    <div className="mt-3">
                      <p><strong>Notes:</strong></p>
                      <div className="w-full h-12 border-b border-gray-300"></div>
                      <div className="w-full h-12 border-b border-gray-300"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Completion */}
            <div className="mt-8 pt-8 border-t-2 border-gray-400 break-before-page">
              <h3 className="text-xl font-bold mb-4">Job Completion Sign-off</h3>
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <div className="w-full h-12 border-b-2 border-gray-400 mt-8"></div>
                  <p className="text-center font-bold">Technician Signature</p>
                </div>
                <div>
                  <div className="w-full h-12 border-b-2 border-gray-400 mt-8"></div>
                  <p className="text-center font-bold">Client Signature</p>
                </div>
                <div>
                  <p><strong>Date:</strong> _______________________</p>
                </div>
                <div>
                  <p><strong>Date:</strong> _______________________</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrintableJobCard;