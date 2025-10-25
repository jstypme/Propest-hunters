

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Job, CompanyDetails, ShowcaseItem, UserRole, JobStatus, Checkpoint, Quote, QuoteStatus, JobStep, JobTemplate, JobStepAction, Service, Employee, Feature, SocialLink, Supplier, InventoryItem, PaymentStatus, Expense, JobInventoryItem, QuotedInventoryItem, Sponsorship, SponsorshipRequest, InventoryPurchase, Client, Invoice, CustomFormField, EmployeePermission, ActivityLog, Payslip } from '../types';
import JobCard from './JobCard';
import Spinner from './Spinner';
import { toast } from 'react-hot-toast';
import { mockJobs, mockQuotes, mockJobTemplates, mockServices as initialServices, mockShowcaseItems as initialShowcase, mockEmployees, mockFeatures as initialFeatures, mockInventoryItems, mockSuppliers, mockExpenses, mockSponsorshipRequests, mockSponsorships, mockInventoryCategories, mockClients, mockInvoices, mockActivityLogs, mockPayslips } from '../services/mockData';
import { generateCheckpointCode } from '../utils/codeGenerator';
import InfoTooltip from './InfoTooltip';
import PrintableJobCard from './PrintableJobCard';
import ExpenseEditorModal from './ExpenseEditorModal';
import QuoteEditor from './QuoteEditor';
import CompleteJobModal from './CompleteJobModal';
import Accordion from './Accordion';

const QRCodeCanvas: React.FC<{ text: string, size?: number }> = ({ text, size = 100 }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        if (canvasRef.current && text) {
            const QRCode = (window as any).QRCode;
            QRCode.toCanvas(canvasRef.current, text, { width: size, errorCorrectionLevel: 'H' }, (error: any) => {
                if (error) console.error(error);
            });
        }
    }, [text, size]);
    return <canvas ref={canvasRef} />;
}


const PrintableQRCodes: React.FC<{
  steps: JobStep[],
  clientName: string,
  identifier: string,
  onClose: () => void,
}> = ({ steps, clientName, identifier, onClose }) => {
  const codesToPrint = useMemo(() => steps.filter(step => step.checkpointCode), [steps]);
  const handlePrint = () => window.print();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 print:hidden">
       <style>{`
        @media print {
          body * { visibility: hidden; }
          #printable-qr-area, #printable-qr-area * { visibility: visible; }
          #printable-qr-area { 
            position: absolute; left: 0; top: 0; width: 100%; height: auto; 
            font-size: 10px;
          }
           .qr-label {
             page-break-inside: avoid;
             border: 1px dashed #999;
           }
        }
      `}</style>
       <div className="bg-gray-800 p-6 rounded-2xl shadow-lg w-full max-w-4xl relative max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <h2 className="text-2xl font-bold text-white">Print Checkpoint QR Codes</h2>
          <div>
            <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl mr-4">&times;</button>
            <button onClick={handlePrint} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Print Labels</button>
          </div>
        </div>
         <div id="printable-qr-area" className="flex-grow overflow-y-auto bg-white text-black p-4">
            <div className="grid grid-cols-4 gap-2">
              {codesToPrint.map((step, index) => (
                <div key={step.id || index} className="qr-label p-2 text-center flex flex-col items-center justify-between">
                  <div>
                    <p className="font-bold text-xs truncate">{step.title}</p>
                    <p className="text-[9px] text-gray-600 truncate">Loc: {step.location || 'N/A'}</p>
                    <p className="text-[9px] text-gray-600 truncate">Client: {clientName}</p>
                  </div>
                  <QRCodeCanvas text={step.checkpointCode!} size={80} />
                  <p className="font-mono text-xs tracking-wider">{step.checkpointCode}</p>
                </div>
              ))}
            </div>
         </div>
       </div>
    </div>
  )
};

const JobSummaryQRModal: React.FC<{ job: Job | null; onClose: () => void }> = ({ job, onClose }) => {
    if (!job) return null;
    const summaryData = useMemo(() => {
        const data = {
            jobId: job.id,
            clientName: job.clientName,
            address: job.clientAddress,
            pestType: job.pestType,
            completedAt: job.completedAt ? new Date(job.completedAt).toLocaleDateString() : 'N/A',
            steps: job.jobPlan?.map(s => s.title) || [],
        };
        return JSON.stringify(data, null, 2);
    }, [job]);

    return (
         <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-md text-center" onClick={e => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-white mb-4">Job Summary QR Code</h2>
                <p className="text-gray-300 mb-4">Scan this code to view job details (no pricing).</p>
                <div className="bg-white p-4 inline-block rounded-lg">
                    <QRCodeCanvas text={summaryData} size={256} />
                </div>
                <button onClick={onClose} className="mt-6 bg-primary text-white px-4 py-2 rounded-full font-semibold">Close</button>
            </div>
        </div>
    );
};


const PrintableQuote: React.FC<{ quote: Quote, client: Client, companyDetails: CompanyDetails, onClose: () => void }> = ({ quote, client, companyDetails, onClose }) => {
  const serviceTotal = quote.jobPlan.reduce((acc, step) => acc + (step.cost || 0), 0);
  const inventoryTotal = quote.quotedItems.reduce((acc, item) => acc + (item.quantity * item.sellingPrice), 0);
  const total = serviceTotal + inventoryTotal;
  const subtotalExclVat = total / (1 + companyDetails.vatRate / 100);
  const vatAmount = total - subtotalExclVat;

  const handlePrint = () => window.print();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 print:hidden">
       <style>{`
        @media print {
          body * { visibility: hidden; }
          #printable-quote-area, #printable-quote-area * { visibility: visible; }
          #printable-quote-area { 
            position: absolute; left: 0; top: 0; width: 100%; height: auto; 
            font-size: 10px; --tw-text-opacity: 1; color: rgb(0 0 0 / var(--tw-text-opacity));
          }
        }
      `}</style>
       <div className="bg-gray-800 p-6 rounded-2xl shadow-lg w-full max-w-4xl relative max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <h2 className="text-2xl font-bold text-white">Quote Preview</h2>
          <div>
            <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl mr-4">&times;</button>
            <button onClick={handlePrint} className="bg-sky text-white px-4 py-2 rounded-full font-semibold mr-2">Download (as PDF)</button>
            <button onClick={handlePrint} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Print</button>
          </div>
        </div>
         <div id="printable-quote-area" className="flex-grow overflow-y-auto bg-white text-black p-8 font-sans">
            <header className="flex justify-between items-start pb-4 border-b-2 border-gray-200">
                <div className="w-1/2">
                    <img src={companyDetails.logoUrl} alt="Logo" className="h-16 w-auto mb-4" />
                    <h1 className="text-xl font-bold text-gray-800">{companyDetails.companyName}</h1>
                    <p className="text-xs text-gray-500">{companyDetails.address}</p>
                    <p className="text-xs text-gray-500">P: {companyDetails.phone} | E: {companyDetails.email}</p>
                    {companyDetails.vatNumber && <p className="text-xs text-gray-500">VAT Reg: {companyDetails.vatNumber}</p>}
                    {companyDetails.companyRegistrationNumber && <p className="text-xs text-gray-500">Reg No: {companyDetails.companyRegistrationNumber}</p>}
                </div>
                <div className="w-1/2 text-right">
                    <h2 className="text-3xl font-bold text-gray-400">QUOTE</h2>
                    <div className="mt-4 text-xs">
                        <p><strong>Quote #:</strong> {quote.quoteNumber}</p>
                        <p><strong>Date:</strong> {new Date(quote.createdAt).toLocaleDateString()}</p>
                    </div>
                </div>
            </header>
            <section className="mt-6">
                 <div className="w-1/2 ml-auto text-right text-xs">
                     <p className="font-bold text-gray-500">QUOTE FOR:</p>
                     <p className="font-bold text-base text-gray-800">{client.companyName || client.name}</p>
                     <p>{client.address}</p>
                     <p>{client.phone}</p>
                     {client.vatNumber && <p>VAT Reg: {client.vatNumber}</p>}
                     {client.registrationNumber && <p>Reg No: {client.registrationNumber}</p>}
                 </div>
            </section>

             {quote.reportIntro && (
                <section className="mt-6 border-t pt-4 text-xs text-gray-600">
                    <h4 className="font-bold text-gray-800 mb-1">Proposed Scope of Work</h4>
                    <p className="whitespace-pre-wrap">{quote.reportIntro}</p>
                </section>
             )}
             
             {quote.jobPlan.length > 0 && (
                <table className="w-full mt-8 text-left text-xs">
                    <thead className="bg-gray-100 text-gray-600"><tr><th className="p-2 font-semibold" colSpan={4}>Service Details</th></tr></thead>
                    <thead className="bg-gray-100 text-gray-600">
                        <tr>
                            <th className="p-2 font-semibold">Description</th>
                            <th className="p-2 text-right font-semibold">Qty</th>
                            <th className="p-2 text-right font-semibold">Unit Price</th>
                            <th className="p-2 text-right font-semibold">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {quote.jobPlan.map(step => (
                            <tr key={step.id}>
                                <td className="p-2">{step.title}</td>
                                <td className="p-2 text-right">1</td>
                                <td className="p-2 text-right">{companyDetails.currencySymbol}{(step.cost || 0).toFixed(2)}</td>
                                <td className="p-2 text-right">{companyDetails.currencySymbol}{(step.cost || 0).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             )}

            {quote.quotedItems.length > 0 && (
                 <table className="w-full mt-4 text-left text-xs">
                    <thead className="bg-gray-100 text-gray-600"><tr><th className="p-2 font-semibold" colSpan={4}>Materials</th></tr></thead>
                    <thead className="bg-gray-100 text-gray-600">
                        <tr>
                            <th className="p-2 font-semibold">Item</th>
                            <th className="p-2 text-right font-semibold">Qty</th>
                            <th className="p-2 text-right font-semibold">Unit Price</th>
                            <th className="p-2 text-right font-semibold">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {quote.quotedItems.map(item => (
                            <tr key={item.inventoryItemId}>
                                <td className="p-2">{item.name}</td>
                                <td className="p-2 text-right">{item.quantity}</td>
                                <td className="p-2 text-right">{companyDetails.currencySymbol}{item.sellingPrice.toFixed(2)}</td>
                                <td className="p-2 text-right">{companyDetails.currencySymbol}{(item.quantity * item.sellingPrice).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}


            <footer className="mt-8 pt-4 flex justify-between items-end">
                <div className="text-xs text-gray-600 w-1/2">
                    <p className="font-bold text-gray-800 mb-2">Banking Details</p>
                    <p><strong>Bank:</strong> {companyDetails.bankingDetails.bankName}</p>
                    <p><strong>Account Holder:</strong> {companyDetails.bankingDetails.accountHolder}</p>
                    <p><strong>Account Number:</strong> {companyDetails.bankingDetails.accountNumber}</p>
                    <p><strong>Branch Code:</strong> {companyDetails.bankingDetails.branchCode}</p>
                    {companyDetails.bankingDetails.referenceInstructions && <p className="mt-2 text-gray-500">{companyDetails.bankingDetails.referenceInstructions}</p>}
                </div>
                 <div className="w-1/3 text-xs">
                    <div className="flex justify-between border-b pb-1"><span className="text-gray-500">Subtotal (Excl.):</span><span className="font-semibold">{companyDetails.currencySymbol}{subtotalExclVat.toFixed(2)}</span></div>
                    <div className="flex justify-between border-b py-1"><span className="text-gray-500">VAT ({companyDetails.vatRate}%):</span><span className="font-semibold">{companyDetails.currencySymbol}{vatAmount.toFixed(2)}</span></div>
                    <div className="flex justify-between pt-1 font-bold text-base"><span >Total:</span><span>{companyDetails.currencySymbol}{total.toFixed(2)}</span></div>
                 </div>
            </footer>
             {quote.notes && <div className="mt-6 border-t pt-4 text-xs text-gray-500"><h4 className="font-bold text-gray-800">Notes & Terms:</h4><p className="whitespace-pre-wrap">{quote.notes}</p></div>}
         </div>
       </div>
    </div>
  )
};

const PrintableInvoice: React.FC<{ invoice: Invoice, client: Client, companyDetails: CompanyDetails, onClose: () => void }> = ({ invoice, client, companyDetails, onClose }) => {
  const handlePrint = () => window.print();
  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 print:hidden">
       <style>{`
        @media print {
          body * { visibility: hidden; }
          #printable-invoice-area, #printable-invoice-area * { visibility: visible; }
          #printable-invoice-area { 
            position: absolute; left: 0; top: 0; width: 100%; height: auto; 
            font-size: 10px; --tw-text-opacity: 1; color: rgb(0 0 0 / var(--tw-text-opacity));
          }
        }
      `}</style>
      <div className="bg-gray-800 p-6 rounded-2xl shadow-lg w-full max-w-4xl relative max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <h2 className="text-2xl font-bold text-white">Invoice Preview</h2>
          <div>
            <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl mr-4">&times;</button>
            <button onClick={handlePrint} className="bg-sky text-white px-4 py-2 rounded-full font-semibold mr-2">Download (as PDF)</button>
            <button onClick={handlePrint} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Print</button>
          </div>
        </div>
        <div id="printable-invoice-area" className="flex-grow overflow-y-auto bg-white text-black p-8 font-sans">
            <header className="flex justify-between items-start pb-4 border-b-2 border-gray-200">
                <div className="w-1/2">
                    <img src={companyDetails.logoUrl} alt="Logo" className="h-16 w-auto mb-4" />
                    <h1 className="text-xl font-bold text-gray-800">{companyDetails.companyName}</h1>
                    <p className="text-xs text-gray-500">{companyDetails.address}</p>
                    <p className="text-xs text-gray-500">P: {companyDetails.phone} | E: {companyDetails.email}</p>
                    {companyDetails.vatNumber && <p className="text-xs text-gray-500">VAT Reg: {companyDetails.vatNumber}</p>}
                    {companyDetails.companyRegistrationNumber && <p className="text-xs text-gray-500">Reg No: {companyDetails.companyRegistrationNumber}</p>}
                </div>
                <div className="w-1/2 text-right">
                    <h2 className="text-3xl font-bold text-gray-400">INVOICE</h2>
                    <div className="mt-4 text-xs">
                        <p><strong>Invoice #:</strong> {invoice.invoiceNumber}</p>
                        <p><strong>Date Issued:</strong> {new Date(invoice.issuedAt).toLocaleDateString()}</p>
                        <p><strong>Date Due:</strong> {new Date(invoice.dueDate).toLocaleDateString()}</p>
                    </div>
                </div>
            </header>
             <section className="mt-6">
                 <div className="w-1/2 ml-auto text-right text-xs">
                     <p className="font-bold text-gray-500">INVOICE TO:</p>
                     <p className="font-bold text-base text-gray-800">{client.companyName || client.name}</p>
                     <p>{client.address}</p>
                     <p>{client.phone}</p>
                     {client.vatNumber && <p>VAT Reg: {client.vatNumber}</p>}
                     {client.registrationNumber && <p>Reg No: {client.registrationNumber}</p>}
                 </div>
            </section>
          
            {invoice.reportSummary && (
                <section className="mt-6 border-t pt-4 text-xs text-gray-600">
                    <h4 className="font-bold text-gray-800 mb-1">Work Completed Summary</h4>
                    <p className="whitespace-pre-wrap">{invoice.reportSummary}</p>
                </section>
             )}
          
            {invoice.serviceItems.length > 0 && (
                <table className="w-full mt-8 text-left text-xs">
                    <thead className="bg-gray-100 text-gray-600"><tr><th className="p-2 font-semibold" colSpan={2}>Services Rendered</th></tr></thead>
                    <thead className="bg-gray-100 text-gray-600">
                        <tr><th className="p-2 font-semibold">Description</th><th className="p-2 text-right font-semibold">Amount</th></tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {invoice.serviceItems.map(item => (
                            <tr key={item.id}><td className="p-2">{item.description}</td><td className="p-2 text-right">{companyDetails.currencySymbol}{item.amount.toFixed(2)}</td></tr>
                        ))}
                    </tbody>
                </table>
            )}

            {invoice.materialItems.length > 0 && (
                <table className="w-full mt-4 text-left text-xs">
                    <thead className="bg-gray-100 text-gray-600"><tr><th className="p-2 font-semibold" colSpan={4}>Materials Used</th></tr></thead>
                    <thead className="bg-gray-100 text-gray-600">
                        <tr>
                            <th className="p-2 font-semibold">Item</th>
                            <th className="p-2 text-right font-semibold">Qty</th>
                            <th className="p-2 text-right font-semibold">Unit Price</th>
                            <th className="p-2 text-right font-semibold">Total</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {invoice.materialItems.map(item => (
                            <tr key={item.inventoryItemId}>
                                <td className="p-2">{item.name}</td>
                                <td className="p-2 text-right">{item.quantity}</td>
                                <td className="p-2 text-right">{companyDetails.currencySymbol}{item.sellingPrice.toFixed(2)}</td>
                                <td className="p-2 text-right">{companyDetails.currencySymbol}{(item.quantity * item.sellingPrice).toFixed(2)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
          
            <footer className="mt-8 pt-4 flex justify-between items-end">
                <div className="text-xs text-gray-600 w-1/2">
                    <p className="font-bold text-gray-800 mb-2">Banking Details</p>
                    <p><strong>Bank:</strong> {companyDetails.bankingDetails.bankName}</p>
                    <p><strong>Account Holder:</strong> {companyDetails.bankingDetails.accountHolder}</p>
                    <p><strong>Account Number:</strong> {companyDetails.bankingDetails.accountNumber}</p>
                    <p><strong>Branch Code:</strong> {companyDetails.bankingDetails.branchCode}</p>
                    {companyDetails.bankingDetails.referenceInstructions && <p className="mt-2 text-gray-500">{companyDetails.bankingDetails.referenceInstructions}</p>}
                </div>
                 <div className="w-1/3 text-xs">
                    <div className="flex justify-between border-b pb-1"><span className="text-gray-500">Subtotal (Excl.):</span><span className="font-semibold">{companyDetails.currencySymbol}{invoice.subtotal.toFixed(2)}</span></div>
                    <div className="flex justify-between border-b py-1"><span className="text-gray-500">VAT ({companyDetails.vatRate}%):</span><span className="font-semibold">{companyDetails.currencySymbol}{invoice.vatAmount.toFixed(2)}</span></div>
                    <div className="flex justify-between pt-1 font-bold text-base"><span >Total Due:</span><span>{companyDetails.currencySymbol}{invoice.total.toFixed(2)}</span></div>
                 </div>
            </footer>
          {invoice.notes && <div className="mt-6 border-t pt-4 text-xs text-gray-500"><h4 className="font-bold text-gray-800">Notes:</h4><p>{invoice.notes}</p></div>}
        </div>
      </div>
    </div>
  );
};

const PrintablePayslip: React.FC<{ payslip: Payslip, onClose: () => void }> = ({ payslip, onClose }) => {
  const handlePrint = () => window.print();
  const { companyDetailsSnapshot: co, employeeDetailsSnapshot: emp } = payslip;
  const currencySymbol = 'R'; // Assuming from companyDetails, but not available in snapshot

  return (
    <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50 p-4 print:hidden">
       <style>{`
        @media print {
          body * { visibility: hidden; }
          #printable-payslip-area, #printable-payslip-area * { visibility: visible; }
          #printable-payslip-area { 
            position: absolute; left: 0; top: 0; width: 100%; height: auto; 
            font-size: 10px; --tw-text-opacity: 1; color: rgb(0 0 0 / var(--tw-text-opacity));
          }
        }
      `}</style>
      <div className="bg-gray-800 p-6 rounded-2xl shadow-lg w-full max-w-4xl relative max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center mb-4 flex-shrink-0">
          <h2 className="text-2xl font-bold text-white">Payslip Preview</h2>
          <div>
            <button onClick={onClose} className="text-gray-400 hover:text-white text-2xl mr-4">&times;</button>
            <button onClick={handlePrint} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Print Payslip</button>
          </div>
        </div>
        <div id="printable-payslip-area" className="flex-grow overflow-y-auto bg-white text-black p-8 font-sans text-xs">
          <header className="flex justify-between items-start pb-4 border-b-2 border-gray-200">
              <div className="w-1/2">
                  <img src={co.logoUrl} alt="Logo" className="h-16 w-auto mb-4" />
                  <h1 className="text-lg font-bold text-gray-800">{co.companyName}</h1>
                  <p className="text-xs text-gray-500">{co.address}</p>
                  {co.companyRegistrationNumber && <p className="text-xs text-gray-500">Reg: {co.companyRegistrationNumber}</p>}
                  {co.companyPayeNumber && <p className="text-xs text-gray-500">PAYE: {co.companyPayeNumber}</p>}
                  {co.companyUifNumber && <p className="text-xs text-gray-500">UIF: {co.companyUifNumber}</p>}
              </div>
              <div className="w-1/2 text-right">
                  <h2 className="text-2xl font-bold text-gray-400">PAYSLIP</h2>
                  <div className="mt-4 text-xs">
                      <p><strong>Pay Period:</strong> {payslip.payPeriod}</p>
                      <p><strong>Date:</strong> {new Date(payslip.generatedAt).toLocaleDateString()}</p>
                  </div>
              </div>
          </header>
          <section className="mt-6 grid grid-cols-2 gap-4">
              <div>
                  <h3 className="font-bold text-gray-500">EMPLOYEE DETAILS</h3>
                  <p><strong>Name:</strong> {emp.name}</p>
                  <p><strong>Job Title:</strong> {emp.jobTitle || 'N/A'}</p>
                  <p><strong>ID Number:</strong> {emp.idNumber || 'N/A'}</p>
                  <p><strong>Tax Number:</strong> {emp.taxNumber || 'N/A'}</p>
              </div>
          </section>
           <section className="mt-8 grid grid-cols-2 gap-8">
                <div>
                    <table className="w-full text-left">
                        <thead className="bg-gray-100"><tr className="border-b border-gray-300"><th className="p-2 font-semibold" colSpan={2}>Earnings</th></tr></thead>
                        <tbody>
                            <tr className="border-b border-gray-200"><td className="p-2">Gross Salary</td><td className="p-2 text-right">{currencySymbol}{payslip.grossSalary.toFixed(2)}</td></tr>
                            <tr className="border-b border-gray-200"><td className="p-2">Commission</td><td className="p-2 text-right">{currencySymbol}{payslip.commissionEarned.toFixed(2)}</td></tr>
                        </tbody>
                        <tfoot className="font-bold bg-gray-50"><tr className="border-t-2 border-gray-300"><td className="p-2">Total Earnings</td><td className="p-2 text-right">{currencySymbol}{payslip.totalEarnings.toFixed(2)}</td></tr></tfoot>
                    </table>
                </div>
                 <div>
                    <table className="w-full text-left">
                        <thead className="bg-gray-100"><tr className="border-b border-gray-300"><th className="p-2 font-semibold" colSpan={2}>Deductions</th></tr></thead>
                        <tbody>
                            <tr className="border-b border-gray-200"><td className="p-2">PAYE</td><td className="p-2 text-right">{currencySymbol}{payslip.deductions.paye.toFixed(2)}</td></tr>
                            <tr className="border-b border-gray-200"><td className="p-2">UIF</td><td className="p-2 text-right">{currencySymbol}{payslip.deductions.uif.toFixed(2)}</td></tr>
                            {payslip.deductions.other.map((o, i) => <tr key={i} className="border-b border-gray-200"><td className="p-2">{o.description}</td><td className="p-2 text-right">{currencySymbol}{o.amount.toFixed(2)}</td></tr>)}
                        </tbody>
                        <tfoot className="font-bold bg-gray-50"><tr className="border-t-2 border-gray-300"><td className="p-2">Total Deductions</td><td className="p-2 text-right">{currencySymbol}{payslip.totalDeductions.toFixed(2)}</td></tr></tfoot>
                    </table>
                </div>
           </section>
           <footer className="mt-8 pt-4 border-t-2 border-gray-300 flex justify-end">
                <div className="w-1/3 bg-gray-100 p-2 rounded">
                    <div className="flex justify-between font-bold text-base">
                        <span>NET PAY:</span>
                        <span>{currencySymbol}{payslip.netPay.toFixed(2)}</span>
                    </div>
                </div>
           </footer>
        </div>
      </div>
    </div>
  );
};


const InvoiceEditorModal: React.FC<{ job: Job, companyDetails: CompanyDetails, onSave: (invoice: Invoice) => void, onClose: () => void }> = ({ job, companyDetails, onSave, onClose }) => {
    const initialServiceItems = (job.jobPlan || []).map(step => ({ id: step.id, description: step.title, amount: step.cost || 0 }));
    const initialMaterialItems: QuotedInventoryItem[] = (job.inventoryItems || []).map(item => ({
        inventoryItemId: item.inventoryItemId,
        name: item.name,
        quantity: item.actualQuantity || item.plannedQuantity,
        unitOfMeasure: item.unitOfMeasure,
        unitSize: item.unitSize,
        costPrice: item.costPrice,
        sellingPrice: item.sellingPrice
    }));

    const [serviceItems, setServiceItems] = useState(initialServiceItems);
    const [materialItems, setMaterialItems] = useState(initialMaterialItems);
    const [reportSummary, setReportSummary] = useState('');
    const [nextServiceDate, setNextServiceDate] = useState('');
    
    const total = useMemo(() => {
        const servicesTotal = serviceItems.reduce((sum, item) => sum + item.amount, 0);
        const materialsTotal = materialItems.reduce((sum, item) => sum + (item.quantity * item.sellingPrice), 0);
        return servicesTotal + materialsTotal;
    }, [serviceItems, materialItems]);

    const subtotal = useMemo(() => total / (1 + companyDetails.vatRate / 100), [total, companyDetails]);
    const vat = useMemo(() => total - subtotal, [total, subtotal]);

    const handleServiceChange = (index: number, field: 'description' | 'amount', value: string) => {
        const newItems = [...serviceItems];
        newItems[index] = { ...newItems[index], [field]: field === 'amount' ? Number(value) : value };
        setServiceItems(newItems);
    };

    const addServiceItem = () => setServiceItems([...serviceItems, { id: `new-${Date.now()}`, description: '', amount: 0 }]);
    const removeServiceItem = (index: number) => setServiceItems(serviceItems.filter((_, i) => i !== index));
    
    const handleSave = () => {
        const newInvoice: Invoice = {
            id: `inv-${Date.now()}`,
            invoiceNumber: `INV-${String(Date.now()).slice(-4)}`,
            jobId: job.id,
            clientId: job.clientId,
            issuedAt: Date.now(),
            dueDate: Date.now() + (30 * 86400000), // Due in 30 days
            serviceItems: serviceItems,
            materialItems: materialItems,
            subtotal,
            vatAmount: vat,
            total,
            paymentStatus: PaymentStatus.UNPAID,
            reportSummary: reportSummary,
            nextServiceDate: nextServiceDate ? new Date(nextServiceDate).getTime() : undefined,
        };
        onSave(newInvoice);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800/80 backdrop-blur-lg border border-gray-700/50 p-6 rounded-2xl shadow-lg w-full max-w-3xl relative max-h-[90vh] flex flex-col">
            <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white text-2xl">&times;</button>
            <h2 className="text-2xl font-bold text-white mb-4">Generate Invoice</h2>
            <div className="flex-grow overflow-y-auto pr-2 space-y-4">
                <FormRow label="Work Completed Summary" tooltip="Describe what was done and why. This will appear on the invoice.">
                    <textarea value={reportSummary} onChange={e => setReportSummary(e.target.value)} rows={3} className="w-full bg-gray-900/70 p-2 rounded-lg text-white" />
                </FormRow>
                <div>
                    <h3 className="text-lg font-semibold text-white mb-2">Line Items</h3>
                    {serviceItems.map((item, index) => (
                        <div key={item.id} className="grid grid-cols-12 gap-2 items-center mb-2">
                        <input type="text" value={item.description} onChange={e => handleServiceChange(index, 'description', e.target.value)} className="col-span-8 bg-gray-900/70 p-2 rounded-lg text-white" />
                        <input type="number" value={item.amount} onChange={e => handleServiceChange(index, 'amount', e.target.value)} className="col-span-3 bg-gray-900/70 p-2 rounded-lg text-white" />
                        <button onClick={() => removeServiceItem(index)} className="col-span-1 text-red-500 text-xl font-bold">&times;</button>
                        </div>
                    ))}
                    <button onClick={addServiceItem} className="text-sky-400 text-sm font-semibold">+ Add Service Item</button>
                </div>
            </div>
             <div className="flex-shrink-0 pt-4 space-y-4">
                <FormRow label="Next Service Reminder Date (Optional)">
                    <input type="date" value={nextServiceDate} onChange={e => setNextServiceDate(e.target.value)} className="w-full bg-gray-900/70 p-2 rounded-lg text-white"/>
                </FormRow>
                <div className="text-right">
                    <p>Total: {companyDetails.currencySymbol}{total.toFixed(2)}</p>
                </div>
             </div>
            <div className="flex justify-end gap-3 pt-4 mt-2 border-t border-gray-700">
                <button type="button" onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                <button type="button" onClick={handleSave} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Generate & Preview Invoice</button>
            </div>
          </div>
        </div>
    );
};

const MarkAsPaidModal: React.FC<{
    job: Job;
    onClose: () => void;
    onConfirm: (jobId: string, paymentMethod: 'CASH' | 'CARD' | 'EFT') => void;
    companyDetails: CompanyDetails;
}> = ({ job, onClose, onConfirm, companyDetails }) => {
    const [method, setMethod] = useState<'CASH' | 'CARD' | 'EFT'>('CARD');
    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800/80 p-6 rounded-2xl w-full max-w-sm">
                <h2 className="text-2xl font-bold text-white mb-4">Mark as Paid</h2>
                <p className="text-gray-300 mb-4">Confirm payment for job for {job.clientName}. Total: {companyDetails.currencySymbol}{(job.totalCharged || 0).toFixed(2)}</p>
                <div className="flex justify-around mb-4">
                    {(['CASH', 'CARD', 'EFT'] as const).map(m => (
                        <button key={m} type="button" onClick={() => setMethod(m)} className={`px-4 py-2 rounded-full font-semibold ${method === m ? 'bg-primary text-white' : 'bg-gray-700'}`}>{m}</button>
                    ))}
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
                    <button type="button" onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                    <button type="button" onClick={() => onConfirm(job.id, method)} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Confirm Payment</button>
                </div>
            </div>
        </div>
    );
};

const SponsorshipEditorModal: React.FC<{
    sponsorship: Sponsorship | 'new' | null,
    onSave: (sponsorship: Sponsorship) => void,
    onClose: () => void
}> = ({ sponsorship, onSave, onClose }) => {
    const isNew = sponsorship === 'new';
    const [formData, setFormData] = useState({
      id: isNew ? '' : (sponsorship as Sponsorship).id,
      title: isNew ? '' : (sponsorship as Sponsorship).title,
      organization: isNew ? '' : (sponsorship as Sponsorship).organization,
      description: isNew ? '' : (sponsorship as Sponsorship).description,
      section1Text: isNew ? '' : (sponsorship as Sponsorship).section1Text || '',
      section2Text: isNew ? '' : (sponsorship as Sponsorship).section2Text || '',
    });
    // Store previews separately
    // FIX: Ensure initial state values are always strings to prevent type inference issues.
    const [previews, setPreviews] = useState({
        cover: !isNew ? (sponsorship as Sponsorship).coverImageUrl : '',
        section1: !isNew ? (sponsorship as Sponsorship).section1ImageUrl || '' : '',
        section2: !isNew ? (sponsorship as Sponsorship).section2ImageUrl || '' : '',
        gallery: !isNew ? (sponsorship as Sponsorship).imageUrls : [],
        video: !isNew ? (sponsorship as Sponsorship).videoUrl || '' : '',
    });
    // Store files to be uploaded
    const [files, setFiles] = useState<{ [key: string]: File | FileList | null }>({});

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
        if (!e.target.files) return;
        const newFiles = e.target.files;
        setFiles(f => ({ ...f, [key]: newFiles.length > 1 ? newFiles : newFiles[0] }));

        if (key === 'gallery') {
            setPreviews(p => ({ ...p, gallery: Array.from(newFiles).map(f => URL.createObjectURL(f)) }));
        } else {
            const firstFile = newFiles[0];
            if (firstFile) {
                // FIX: Cast firstFile to Blob to resolve type inference issue.
                setPreviews(p => ({ ...p, [key]: URL.createObjectURL(firstFile as Blob) }));
            }
        }
    };
    
    const handleSave = () => {
        if (!formData.title || !formData.organization) {
            toast.error("Title and Organization are required");
            return;
        }
        // In a real app, you would upload files here and get back URLs.
        // For this mock, we'll just use the blob URLs from the previews.
        onSave({
            ...formData,
            id: isNew ? `spon-${Date.now()}` : formData.id,
            coverImageUrl: previews.cover,
            section1ImageUrl: previews.section1,
            section2ImageUrl: previews.section2,
            imageUrls: previews.gallery,
            videoUrl: previews.video,
        });
    };
    
    const inputClass = "w-full bg-gray-900/70 p-2 rounded-lg text-white";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col">
                <h2 className="text-white text-2xl font-bold mb-4">{isNew ? 'Create' : 'Edit'} Sponsorship</h2>
                <div className="flex-grow overflow-y-auto pr-2 space-y-4">
                   <div className="grid grid-cols-2 gap-4">
                        <FormRow label="Sponsorship Title"><input type="text" value={formData.title} onChange={e => setFormData(f => ({...f, title: e.target.value}))} className={inputClass}/></FormRow>
                        <FormRow label="Organization"><input type="text" value={formData.organization} onChange={e => setFormData(f => ({...f, organization: e.target.value}))} className={inputClass}/></FormRow>
                   </div>
                   <FormRow label="Intro Description"><textarea value={formData.description} onChange={e => setFormData(f => ({...f, description: e.target.value}))} className={inputClass} rows={3}/></FormRow>
                   
                   <div className="grid grid-cols-2 gap-4">
                        <FormRow label="Section 1 Text"><textarea value={formData.section1Text} onChange={e => setFormData(f => ({...f, section1Text: e.target.value}))} className={inputClass} rows={4}/></FormRow>
                        <FormRow label="Section 2 Text"><textarea value={formData.section2Text} onChange={e => setFormData(f => ({...f, section2Text: e.target.value}))} className={inputClass} rows={4}/></FormRow>
                   </div>
                   <div className="grid grid-cols-2 gap-4 items-start">
                        <FormRow label="Cover Image"><input type="file" accept="image/*" onChange={e => handleFileChange(e, 'cover')} className="text-sm file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-gray-700 file:text-white"/>{previews.cover && <img src={previews.cover} className="w-full h-24 object-cover rounded-lg mt-2"/>}</FormRow>
                        <FormRow label="Section 1 Image"><input type="file" accept="image/*" onChange={e => handleFileChange(e, 'section1')} className="text-sm file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-gray-700 file:text-white"/>{previews.section1 && <img src={previews.section1} className="w-full h-24 object-cover rounded-lg mt-2"/>}</FormRow>
                        <FormRow label="Section 2 Image"><input type="file" accept="image/*" onChange={e => handleFileChange(e, 'section2')} className="text-sm file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-gray-700 file:text-white"/>{previews.section2 && <img src={previews.section2} className="w-full h-24 object-cover rounded-lg mt-2"/>}</FormRow>
                        <FormRow label="Main Video"><input type="file" accept="video/*" onChange={e => handleFileChange(e, 'video')} className="text-sm file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-gray-700 file:text-white"/>{previews.video && <video src={previews.video} className="w-full h-24 object-cover rounded-lg mt-2" controls/>}</FormRow>
                   </div>
                   <FormRow label="Gallery Images (replaces all)"><input type="file" multiple accept="image/*" onChange={e => handleFileChange(e, 'gallery')} className="text-sm file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-gray-700 file:text-white"/><div className="flex gap-2 mt-2 flex-wrap">{previews.gallery.map((url, i) => <img key={i} src={url} className="w-20 h-20 object-cover rounded"/>)}</div></FormRow>

                </div>
                <div className="flex justify-end gap-3 pt-4 mt-2 border-t border-gray-700">
                    <button type="button" onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                    <button type="button" onClick={handleSave} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Save</button>
                </div>
            </div>
        </div>
    );
};


const SponsorshipRequestViewerModal: React.FC<{
    request: SponsorshipRequest | null,
    onClose: () => void,
    onUpdateStatus: (requestId: string, status: SponsorshipRequest['status']) => void,
}> = ({ request, onClose, onUpdateStatus }) => {
    if (!request) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                <h2 className="text-white text-2xl font-bold mb-4">Sponsorship Request Details</h2>
                 <div className="flex-grow overflow-y-auto pr-2 space-y-4 text-gray-300">
                    <p><strong>Request Title:</strong> <span className="text-white">{request.requestTitle}</span></p>
                    <p><strong>Organization:</strong> <span className="text-white">{request.organization}</span></p>
                    <p><strong>Contact Name:</strong> <span className="text-white">{request.fullName}</span></p>
                    <p><strong>Contact Email:</strong> <span className="text-sky-400">{request.email}</span></p>
                    <p><strong>Contact Phone:</strong> <span className="text-sky-400">{request.phone}</span></p>
                    <p><strong>Status:</strong> <span className={`px-2 py-1 text-xs font-bold rounded-full ${request.status === 'PENDING' ? 'bg-yellow-700 text-yellow-200' : 'bg-gray-600 text-white'}`}>{request.status}</span></p>
                    <div className="border-t border-gray-700 pt-3">
                        <h4 className="font-semibold text-white mb-1">Description:</h4>
                        <p className="whitespace-pre-wrap text-sm">{request.description}</p>
                    </div>
                </div>
                 <div className="flex-shrink-0 flex justify-end gap-3 pt-4 mt-4 border-t border-gray-700">
                    <button type="button" onClick={() => { onUpdateStatus(request.id, 'APPROVED'); onClose(); }} className="bg-green-600 text-white px-4 py-2 rounded-full font-semibold">Approve</button>
                    <button type="button" onClick={() => { onUpdateStatus(request.id, 'REJECTED'); onClose(); }} className="bg-red-600 text-white px-4 py-2 rounded-full font-semibold">Reject</button>
                    <button type="button" onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Close</button>
                </div>
            </div>
        </div>
    );
};

// Helper components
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
const NavButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 rounded-t-lg font-semibold text-sm transition-colors duration-200 focus:outline-none ${
            active
                ? 'bg-gray-700 text-white border-b-2 border-white'
                : 'text-gray-400 hover:text-white'
        }`}
    >
        {children}
    </button>
);

const AcceptQuoteModal: React.FC<{
    quote: Quote;
    employees: Employee[];
    onAccept: (details: { employeeId: string, scheduledAt: number }) => void;
    onClose: () => void;
}> = ({ quote, employees, onAccept, onClose }) => {
    const [employeeId, setEmployeeId] = useState(employees[0]?.id || 'all');
    const [scheduledAt, setScheduledAt] = useState('');
    
    const handleAccept = () => {
        if (!scheduledAt) {
            toast.error("Please select a date for the job.");
            return;
        }
        onAccept({ employeeId, scheduledAt: new Date(scheduledAt).getTime() });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-md">
                <h2 className="text-2xl font-bold text-white mb-4">Accept Quote & Schedule Job</h2>
                <FormRow label="Assign To">
                    <select value={employeeId} onChange={e => setEmployeeId(e.target.value)} className="w-full bg-gray-900/70 p-2 rounded-lg text-white">
                        <option value="all">All Employees (Claimable)</option>
                        {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                    </select>
                </FormRow>
                <FormRow label="Schedule Date">
                    <input type="date" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} className="w-full bg-gray-900/70 p-2 rounded-lg text-white"/>
                </FormRow>
                <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-gray-700">
                    <button type="button" onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                    <button type="button" onClick={handleAccept} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Confirm & Create Job</button>
                </div>
            </div>
        </div>
    );
};


const ServiceEditor: React.FC<{
    service: Service | 'new' | null;
    onSave: (service: Service) => void;
    onClose: () => void;
}> = ({ service, onSave, onClose }) => {
    const isNew = service === 'new';
    const [formData, setFormData] = useState(isNew ? { name: '', description: '', imageUrl: '', features: '' } : { name: service!.name, description: service!.description, imageUrl: service!.imageUrl, features: service!.features.join(', ') });
    
    const handleSave = () => {
        onSave({
            id: isNew ? '' : service!.id,
            ...formData,
            features: formData.features.split(',').map(f => f.trim()),
        });
    };
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-lg">
                <h2 className="text-white text-xl font-bold mb-4">{isNew ? 'Create' : 'Edit'} Service</h2>
                <div className="space-y-4">
                    <input type="text" placeholder="Service Name" value={formData.name} onChange={e => setFormData(f => ({...f, name: e.target.value}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" />
                    <textarea placeholder="Description" value={formData.description} onChange={e => setFormData(f => ({...f, description: e.target.value}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" rows={3}/>
                    <input type="text" placeholder="Image URL" value={formData.imageUrl} onChange={e => setFormData(f => ({...f, imageUrl: e.target.value}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" />
                    <input type="text" placeholder="Features (comma-separated)" value={formData.features} onChange={e => setFormData(f => ({...f, features: e.target.value}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" />
                </div>
                <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-gray-700">
                    <button onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                    <button onClick={handleSave} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Save</button>
                </div>
            </div>
        </div>
    );
};

const ShowcaseEditor: React.FC<{
    item: ShowcaseItem | 'new' | null;
    onSave: (item: ShowcaseItem) => void;
    onClose: () => void;
}> = ({ item, onSave, onClose }) => {
    const isNew = item === 'new';
    const [formData, setFormData] = useState(isNew ? { title: '', subtitle: '', description: '', color: '#374151', imageUrls: [], videoUrl: '' } : { ...item!, imageUrls: item!.imageUrls, videoUrl: item!.videoUrl || '' });
    
    const handleSave = () => {
        onSave({
            id: isNew ? '' : item!.id,
            ...formData
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-lg">
                <h2 className="text-white text-xl font-bold mb-4">{isNew ? 'Create' : 'Edit'} Showcase Item</h2>
                <div className="space-y-4">
                    <input type="text" placeholder="Title" value={formData.title} onChange={e => setFormData(f => ({...f, title: e.target.value}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" />
                    <input type="text" placeholder="Subtitle" value={formData.subtitle || ''} onChange={e => setFormData(f => ({...f, subtitle: e.target.value}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" />
                    <textarea placeholder="Description" value={formData.description} onChange={e => setFormData(f => ({...f, description: e.target.value}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" rows={3}/>
                    <input type="text" placeholder="Image URL (comma-separated)" value={formData.imageUrls.join(', ')} onChange={e => setFormData(f => ({...f, imageUrls: e.target.value.split(',').map(s => s.trim())}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" />
                    <input type="color" value={formData.color} onChange={e => setFormData(f => ({...f, color: e.target.value}))} />
                </div>
                <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-gray-700">
                    <button onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                    <button onClick={handleSave} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Save</button>
                </div>
            </div>
        </div>
    );
};

const EmployeeEditorModal: React.FC<{
    employee: Employee | 'new' | null;
    onSave: (employee: Employee) => void;
    onClose: () => void;
}> = ({ employee, onSave, onClose }) => {
    const isNew = employee === 'new';
    const [formData, setFormData] = useState<Partial<Employee>>(isNew ? { name: '', email: '', username: '', pin: '', status: 'ACTIVE', permissions: [], commissionPercentage: 0 } : employee || {});
    
    const handleSave = () => {
        if (!formData.name || !formData.email || !formData.username || !formData.pin) {
            toast.error("All main fields are required.");
            return;
        }
        onSave(formData as Employee);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-lg">
                 <h2 className="text-white text-xl font-bold mb-4">{isNew ? 'Create' : 'Edit'} Employee</h2>
                 <div className="space-y-4">
                     <input type="text" placeholder="Full Name" value={formData.name || ''} onChange={e => setFormData(f => ({...f, name: e.target.value}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" />
                     <input type="email" placeholder="Email" value={formData.email || ''} onChange={e => setFormData(f => ({...f, email: e.target.value}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" />
                     <input type="text" placeholder="Username" value={formData.username || ''} onChange={e => setFormData(f => ({...f, username: e.target.value.toUpperCase()}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" />
                     <input type="text" placeholder="4-Digit PIN" value={formData.pin || ''} onChange={e => setFormData(f => ({...f, pin: e.target.value}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" maxLength={4} />
                     <FormRow label="New Client Commission Rate (%)" tooltip="The commission this employee earns on the total value of jobs for new clients they bring in.">
                        <input type="number" placeholder="e.g., 5" value={formData.commissionPercentage || ''} onChange={e => setFormData(f => ({...f, commissionPercentage: parseFloat(e.target.value) || 0}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" />
                     </FormRow>
                 </div>
                 <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-gray-700">
                     <button onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                     <button onClick={handleSave} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Save</button>
                 </div>
            </div>
        </div>
    );
};

const InventoryEditorModal: React.FC<{
    item: InventoryItem | 'new' | null;
    suppliers: Supplier[];
    categories: string[];
    onSave: (item: InventoryItem) => void;
    onClose: () => void;
}> = ({ item, suppliers, categories, onSave, onClose }) => {
    const isNew = item === 'new';
    const [formData, setFormData] = useState<Partial<InventoryItem>>(
        isNew 
        ? { name: '', category: categories[0] || '', costPrice: 0, sellingPrice: 0, quantityInStock: 0, supplierId: suppliers[0]?.id || '', unitOfMeasure: 'units', unitSize: '1' } 
        : item || {}
    );
    
    useEffect(() => {
        const cost = formData.costPrice || 0;
        const sell = formData.sellingPrice || 0;
        if (cost > 0 && sell > 0) {
            const markup = ((sell - cost) / cost) * 100;
            setFormData(f => ({ ...f, markup: parseFloat(markup.toFixed(2)) }));
        } else {
             setFormData(f => ({ ...f, markup: 0 }));
        }
    }, [formData.costPrice, formData.sellingPrice]);

    const handleSave = () => {
        if (!formData.name || !formData.category || !formData.sku) {
            toast.error("Name, Category, and SKU are required.");
            return;
        }
        onSave(formData as InventoryItem);
    };

    const inputClass = "w-full bg-gray-900 p-2 rounded-lg text-white";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                <h2 className="text-white text-xl font-bold mb-4">{isNew ? 'Create' : 'Edit'} Inventory Item</h2>
                 <div className="flex-grow overflow-y-auto pr-2 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <FormRow label="Item Name"><input type="text" value={formData.name || ''} onChange={e => setFormData(f => ({...f, name: e.target.value}))} className={inputClass} /></FormRow>
                        <FormRow label="SKU"><input type="text" value={formData.sku || ''} onChange={e => setFormData(f => ({...f, sku: e.target.value}))} className={inputClass} /></FormRow>
                    </div>
                     <FormRow label="Category">
                        <input list="inventory-categories" value={formData.category || ''} onChange={e => setFormData(f => ({...f, category: e.target.value}))} className={inputClass} />
                        <datalist id="inventory-categories">
                            {categories.map(cat => <option key={cat} value={cat}/>)}
                        </datalist>
                    </FormRow>
                    <FormRow label="Description"><textarea value={formData.description || ''} onChange={e => setFormData(f => ({...f, description: e.target.value}))} className={inputClass} rows={2}/></FormRow>
                    <div className="grid grid-cols-2 gap-4">
                         <FormRow label="Unit of Measure">
                            <select value={formData.unitOfMeasure} onChange={e => setFormData(f => ({...f, unitOfMeasure: e.target.value as any}))} className={inputClass}>
                                <option value="units">Units</option><option value="ml">ml</option><option value="l">liters</option><option value="g">grams</option><option value="kg">kg</option>
                            </select>
                        </FormRow>
                        <FormRow label="Unit Size"><input type="text" placeholder="e.g., 500ml or 1kg" value={formData.unitSize || ''} onChange={e => setFormData(f => ({...f, unitSize: e.target.value}))} className={inputClass} /></FormRow>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                        <FormRow label="Cost Price (VAT Incl.)"><input type="number" step="any" value={formData.costPrice || ''} onChange={e => setFormData(f => ({...f, costPrice: parseFloat(e.target.value) || 0}))} className={inputClass} /></FormRow>
                        <FormRow label="Selling Price (VAT Incl.)"><input type="number" step="any" value={formData.sellingPrice || ''} onChange={e => setFormData(f => ({...f, sellingPrice: parseFloat(e.target.value) || 0}))} className={inputClass} /></FormRow>
                        <FormRow label="Markup (%)"><input type="text" value={formData.markup ? `${formData.markup}%` : '0%'} readOnly className="w-full bg-gray-700 p-2 rounded-lg text-white" /></FormRow>
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <FormRow label="Quantity In Stock"><input type="number" step="any" value={formData.quantityInStock || ''} onChange={e => setFormData(f => ({...f, quantityInStock: parseFloat(e.target.value) || 0}))} className={inputClass} /></FormRow>
                        <FormRow label="Re-order Level"><input type="number" step="any" value={formData.reorderLevel || ''} onChange={e => setFormData(f => ({...f, reorderLevel: parseFloat(e.target.value) || 0}))} className={inputClass} /></FormRow>
                     </div>
                     <div className="grid grid-cols-2 gap-4">
                        <FormRow label="Supplier">
                            <select value={formData.supplierId} onChange={e => setFormData(f => ({...f, supplierId: e.target.value}))} className={inputClass}>
                                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </FormRow>
                        <FormRow label="Storage Location"><input type="text" value={formData.storageLocation || ''} onChange={e => setFormData(f => ({...f, storageLocation: e.target.value}))} className={inputClass} /></FormRow>
                     </div>
                 </div>
                 <div className="flex justify-end gap-3 pt-4 mt-2 border-t border-gray-700">
                     <button onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                     <button onClick={handleSave} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Save</button>
                 </div>
            </div>
        </div>
    );
};

const AdjustStockModal: React.FC<{
    item: InventoryItem;
    onClose: () => void;
    onAdjust: (itemId: string, adjustment: number) => void;
}> = ({ item, onClose, onAdjust }) => {
    const [adjustment, setAdjustment] = useState(0);

    return (
         <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-sm">
                <h2 className="text-white text-xl font-bold mb-4">Adjust Stock</h2>
                <p>Adjusting stock for: {item.name}</p>
                <p>Current stock: {item.quantityInStock} {item.unitOfMeasure}</p>
                <input type="number" step="any" placeholder="Enter adjustment (e.g. -5 or 10)" value={adjustment || ''} onChange={e => setAdjustment(Number(e.target.value))} className="w-full bg-gray-900 p-2 rounded-lg text-white mt-4" />
                 <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-gray-700">
                     <button onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                     <button onClick={() => { onAdjust(item.id, adjustment); onClose(); }} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Apply Adjustment</button>
                 </div>
            </div>
        </div>
    );
};

const RecordPurchaseModal: React.FC<{
    item: InventoryItem;
    onClose: () => void;
    onConfirm: (itemId: string, purchase: InventoryPurchase) => void;
    companyDetails: CompanyDetails;
}> = ({ item, onClose, onConfirm, companyDetails }) => {
    const [quantity, setQuantity] = useState(0);
    const [totalCost, setTotalCost] = useState(0);

    const handleConfirm = () => {
        if (quantity <= 0 || totalCost <= 0) {
            toast.error("Please enter valid quantity and cost.");
            return;
        }
        onConfirm(item.id, { date: Date.now(), quantity, totalCost });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-sm">
                 <h2 className="text-white text-xl font-bold mb-4">Record Purchase</h2>
                 <p>Recording purchase for: {item.name}</p>
                 <input type="number" step="any" placeholder="Quantity Purchased" value={quantity || ''} onChange={e => setQuantity(Number(e.target.value))} className="w-full bg-gray-900 p-2 rounded-lg text-white mt-4" />
                 <input type="number" step="any" placeholder={`Total Cost (${companyDetails.currencySymbol}, VAT Incl.)`} value={totalCost || ''} onChange={e => setTotalCost(Number(e.target.value))} className="w-full bg-gray-900 p-2 rounded-lg text-white mt-2" />
                 <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-gray-700">
                     <button onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                     <button onClick={handleConfirm} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Record</button>
                 </div>
            </div>
        </div>
    );
};

const ClientEditorModal: React.FC<{
    client: Client | 'new' | null;
    employees: Employee[];
    onSave: (client: Client) => void;
    onClose: () => void;
}> = ({ client, employees, onSave, onClose }) => {
    const isNew = client === 'new';
    const [formData, setFormData] = useState<Partial<Client>>(isNew ? { name: '', email: '' } : client || {});
    
    const handleSave = () => {
        if (!formData.name || !formData.email) {
            toast.error("Name and Email are required.");
            return;
        }
        onSave(formData as Client);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-800 p-6 rounded-2xl w-full max-w-lg">
                <h2 className="text-white text-xl font-bold mb-4">{isNew ? 'Create' : 'Edit'} Client</h2>
                <div className="space-y-4">
                    <input type="text" placeholder="Full Name" value={formData.name || ''} onChange={e => setFormData(f => ({...f, name: e.target.value}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" />
                    <input type="email" placeholder="Email" value={formData.email || ''} onChange={e => setFormData(f => ({...f, email: e.target.value}))} className="w-full bg-gray-900 p-2 rounded-lg text-white" />
                    <FormRow label="Brought In By (Optional)" tooltip="If an employee referred this client, select them here to track commissions.">
                        <select
                            value={formData.broughtInByEmployeeId || ''}
                            onChange={e => setFormData(f => ({ ...f, broughtInByEmployeeId: e.target.value }))}
                            className="w-full bg-gray-900 p-2 rounded-lg text-white"
                        >
                            <option value="">None</option>
                            {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                        </select>
                    </FormRow>
                </div>
                <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-gray-700">
                    <button onClick={onClose} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                    <button onClick={handleSave} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Save</button>
                </div>
            </div>
        </div>
    );
};

// Main Dashboard Component
interface AdminDashboardProps {
  onLogout: () => void;
  companyDetails: CompanyDetails;
  onUpdateDetails: (newDetails: CompanyDetails) => void;
  showcaseItems: ShowcaseItem[];
  onUpdateShowcase: (newItems: ShowcaseItem[]) => void;
  features: Feature[];
  onUpdateFeatures: (newFeatures: Feature[]) => void;
  sponsorships: Sponsorship[];
  onUpdateSponsorships: (newSponsorships: Sponsorship[]) => void;
  currentUser: Employee;
  allEmployees: Employee[];
  onUpdateEmployees: (employees: Employee[]) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  onLogout, 
  companyDetails,
  onUpdateDetails,
  showcaseItems,
  onUpdateShowcase,
  features,
  onUpdateFeatures,
  sponsorships,
  onUpdateSponsorships,
  currentUser,
  allEmployees,
  onUpdateEmployees,
}) => {
  const [activeView, setActiveView] = useState('Jobs');
  const [jobs, setJobs] = useState<Job[]>(mockJobs);
  const [quotes, setQuotes] = useState<Quote[]>(mockQuotes);
  const [jobTemplates, setJobTemplates] = useState<JobTemplate[]>(mockJobTemplates);
  const [services, setServices] = useState<Service[]>(initialServices);
  const [inventory, setInventory] = useState<InventoryItem[]>(mockInventoryItems);
  const [inventoryCategories, setInventoryCategories] = useState<string[]>(mockInventoryCategories);
  const [suppliers, setSuppliers] = useState<Supplier[]>(mockSuppliers);
  const [expenses, setExpenses] = useState<Expense[]>(mockExpenses);
  const [sponsorshipRequests, setSponsorshipRequests] = useState<SponsorshipRequest[]>(mockSponsorshipRequests);
  const [clients, setClients] = useState<Client[]>(mockClients);
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(mockActivityLogs);
  const [payslips, setPayslips] = useState<Payslip[]>(mockPayslips);

  
  // State for quote/form creation flow
  const [isEditingQuote, setIsEditingQuote] = useState(false);
  const [quoteToEdit, setQuoteToEdit] = useState<Quote | null>(null);

  // State for modals
  const [acceptingQuote, setAcceptingQuote] = useState<Quote | null>(null);
  const [editingService, setEditingService] = useState<Service | 'new' | null>(null);
  const [editingShowcase, setEditingShowcase] = useState<ShowcaseItem | 'new' | null>(null);
  const [editingEmployee, setEditingEmployee] = useState<Employee | 'new' | null>(null);
  const [editingInventoryItem, setEditingInventoryItem] = useState<InventoryItem | 'new' | null>(null);
  const [adjustingStockItem, setAdjustingStockItem] = useState<InventoryItem | null>(null);
  const [recordingPurchaseItem, setRecordingPurchaseItem] = useState<InventoryItem | null>(null);
  const [payingForJob, setPayingForJob] = useState<Job | null>(null);
  const [jobToPrint, setJobToPrint] = useState<Job | null>(null);
  const [quoteToView, setQuoteToView] = useState<{ quote: Quote, client: Client } | null>(null);
  const [invoiceToPrint, setInvoiceToPrint] = useState<Invoice | null>(null);
  const [jobToInvoice, setJobToInvoice] = useState<Job | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | 'new' | null>(null);
  const [editingSponsorship, setEditingSponsorship] = useState<Sponsorship | 'new' | null>(null);
  const [viewingRequest, setViewingRequest] = useState<SponsorshipRequest | null>(null);
  const [completingJob, setCompletingJob] = useState<Job | null>(null);
  const [editingClient, setEditingClient] = useState<Client | 'new' | null>(null);
  const [qrPrintData, setQrPrintData] = useState<{ steps: JobStep[], clientName: string, identifier: string } | null>(null);
  const [jobSummaryQr, setJobSummaryQr] = useState<Job | null>(null);
  const [payslipToPrint, setPayslipToPrint] = useState<Payslip | null>(null);


  const logActivity = (action: string, description: string) => {
    const newLog: ActivityLog = {
        id: `log-${Date.now()}`,
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatarUrl: currentUser.avatarUrl,
        timestamp: Date.now(),
        action,
        description,
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };


  const handleUpdateJobStatus = (jobId: string, status: JobStatus) => {
    setJobs(prevJobs => prevJobs.map(job => {
      if (job.id === jobId) {
          logActivity('UPDATE_JOB_STATUS', `Updated job #${job.id} for ${job.clientName} to ${status}.`);
          return { ...job, status };
      }
      return job;
    }));
    toast.success(`Job status updated!`);
  };

  const handleCompleteJobWithInventory = (jobId: string, usedInventory: JobInventoryItem[]) => {
      setJobs(prevJobs => prevJobs.map(job => {
          if (job.id === jobId) {
              toast.success('Inventory usage logged and job completed!');
              logActivity('COMPLETE_JOB', `Completed job #${job.id} for ${job.clientName} with inventory usage.`);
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

  const handleMarkAsPaid = (jobId: string, paymentMethod: 'CASH' | 'CARD' | 'EFT') => {
    setJobs(prevJobs => prevJobs.map(job => {
      if (job.id === jobId) {
          logActivity('MARK_AS_PAID', `Marked job #${job.id} for ${job.clientName} as PAID via ${paymentMethod}.`);
          return { ...job, paymentStatus: PaymentStatus.PAID, paymentMethod };
      }
      return job;
    }));
    setInvoices(prevInvoices => prevInvoices.map(inv => inv.jobId === jobId ? { ...inv, paymentStatus: PaymentStatus.PAID } : inv));
    toast.success(`Job & Invoice marked as paid.`);
    setPayingForJob(null);
  }

  const handleAddCheckpoint = (jobId: string, checkpoint: Checkpoint) => {
    setJobs(prevJobs => prevJobs.map(job => 
        job.id === jobId 
            ? { ...job, checkpoints: [checkpoint, ...(job.checkpoints || [])] } 
            : job
    ));
    toast.success('Checkpoint added!');
  };
  
  const handleStartNewInspection = () => {
    setQuoteToEdit(null);
    setIsEditingQuote(true);
  };
  
  const handleGenerateQuoteFromInspection = (inspection: Quote) => {
    setQuoteToEdit(inspection);
    setIsEditingQuote(true);
  }

  const handleSaveQuoteForm = (form: Quote) => {
    const isUpdating = quotes.some(q => q.id === form.id);
    let client = clients.find(c => c.id === form.clientId);

    if (isUpdating) {
        // This means we are generating a quote from an inspection form
        const updatedQuote = { 
            ...form, 
            status: QuoteStatus.SENT,
            quoteNumber: `Q-${new Date().getFullYear()}-${String(quotes.filter(q=>q.quoteNumber.startsWith("Q-")).length + 1).padStart(3, '0')}` 
        };
        setQuotes(prev => prev.map(q => q.id === form.id ? updatedQuote : q));
        toast.success(`Quote #${updatedQuote.quoteNumber} generated.`);
        logActivity('GENERATE_QUOTE', `Generated Quote #${updatedQuote.quoteNumber} from inspection for ${form.clientName}.`);
        if (client) {
            setQuoteToView({ quote: updatedQuote, client }); // Trigger printable quote preview
        }
    } else {
        // This is a new inspection form, we need to create or find the client
        client = clients.find(c => c.email.toLowerCase() === form.clientEmail.toLowerCase());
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
                createdAt: Date.now()
            };
            setClients(prev => [newClient, ...prev]);
            newClientId = newClient.id;
            toast.success(`New client "${newClient.name}" created.`);
            logActivity('CREATE_CLIENT', `Created new client: ${newClient.name}.`);
        }
        
        const newForm = { ...form, clientId: newClientId! };
        setQuotes(prev => [newForm, ...prev]);
        toast.success(`Inspection Form #${newForm.quoteNumber} created.`);
        logActivity('CREATE_INSPECTION_FORM', `Created new inspection form for ${newForm.clientName}.`);
    }
    setIsEditingQuote(false);
    setQuoteToEdit(null);
  };

  const handleSaveInvoice = (invoice: Invoice) => {
    setInvoices(prev => [invoice, ...prev]);
    setJobs(prev => prev.map(job => job.id === invoice.jobId 
        ? { ...job, status: JobStatus.INVOICED, invoiceId: invoice.id, nextServiceDate: invoice.nextServiceDate }
        : job
    ));
    setJobToInvoice(null);
    setInvoiceToPrint(invoice);
    toast.success(`Invoice #${invoice.invoiceNumber} generated.`);
    logActivity('GENERATE_INVOICE', `Generated invoice #${invoice.invoiceNumber} for job #${invoice.jobId}.`);
  };

  const handleSaveTemplate = (template: JobTemplate) => {
    const isExisting = jobTemplates.some(t => t.id === template.id);
    if (isExisting) {
        setJobTemplates(prev => prev.map(t => t.id === template.id ? template : t));
        toast.success(`Template "${template.name}" updated.`);
    } else {
        setJobTemplates(prev => [...prev, template]);
        toast.success(`Template "${template.name}" created.`);
    }
  };

  const handleDuplicateTemplate = (templateId: string) => {
    const templateToCopy = jobTemplates.find(t => t.id === templateId);
    if (templateToCopy) {
        const newTemplate = {
            ...templateToCopy,
            id: `template-${Date.now()}`,
            name: `${templateToCopy.name} - Copy`
        };
        setJobTemplates(prev => [...prev, newTemplate]);
        toast.success(`Template "${templateToCopy.name}" duplicated.`);
    }
  };

  const handleDeleteTemplate = (templateId: string) => {
    if (window.confirm("Are you sure you want to delete this template?")) {
        setJobTemplates(prev => prev.filter(t => t.id !== templateId));
        toast.success("Template deleted.");
    }
  };

  const handleAcceptQuote = (details: { employeeId: string, scheduledAt: number }) => {
    if (!acceptingQuote) return;
    const client = clients.find(c => c.id === acceptingQuote.clientId);
    let commissionPercentage;
    if (client?.broughtInByEmployeeId) {
        const bringingEmployee = allEmployees.find(e => e.id === client.broughtInByEmployeeId);
        commissionPercentage = bringingEmployee?.commissionPercentage;
    }


    const isAllEmployees = details.employeeId === 'all';
    const employee = isAllEmployees ? null : allEmployees.find(e => e.id === details.employeeId);
    
    const serviceTotal = acceptingQuote.jobPlan.reduce((acc, step) => acc + (step.cost || 0), 0);
    const inventoryTotal = acceptingQuote.quotedItems.reduce((acc, item) => acc + (item.quantity * item.sellingPrice), 0);
    const jobTotal = serviceTotal + inventoryTotal;

    const newJob: Job = {
        id: `job-${Date.now()}`,
        clientId: acceptingQuote.clientId,
        pestType: `Service for ${acceptingQuote.clientName}`,
        clientName: acceptingQuote.clientName,
        clientEmail: acceptingQuote.clientEmail,
        clientAddress: acceptingQuote.clientAddress,
        clientPhone: acceptingQuote.clientPhone,
        companyName: acceptingQuote.companyName,
        scheduledAt: details.scheduledAt,
        status: JobStatus.DRAFT,
        jobPlan: acceptingQuote.jobPlan,
        inventoryItems: acceptingQuote.quotedItems.map(item => ({
            ...item,
            plannedQuantity: item.quantity,
            actualQuantity: item.quantity,
            costPriceSnapshot: inventory.find(i => i.id === item.inventoryItemId)?.costPrice || item.costPrice
        })),
        employeeId: details.employeeId,
        employeeName: isAllEmployees ? 'All Employees' : employee?.name,
        checkpoints: [],
        paymentStatus: PaymentStatus.UNPAID,
        totalCharged: jobTotal,
        employeeCommissionPercentage: commissionPercentage,
    };
    setJobs(prev => [newJob, ...prev]);
    setJobToPrint(newJob);
    logActivity('CREATE_JOB', `Created job #${newJob.id} from quote #${acceptingQuote.quoteNumber}.`);

    setQuotes(prev => prev.map(q => q.id === acceptingQuote.id ? { ...q, status: QuoteStatus.ACCEPTED } : q));
    
    toast.success(`Job created for quote #${acceptingQuote.quoteNumber}`);
    setAcceptingQuote(null);
  };
  
  const handleSaveService = (service: Service) => {
    if (editingService === 'new') {
        const newService = { ...service, id: `service-${Date.now()}`};
        setServices(prev => [...prev, newService]);
        toast.success(`Service "${service.name}" created.`);
    } else {
        setServices(prev => prev.map(s => s.id === service.id ? service : s));
        toast.success(`Service "${service.name}" updated.`);
    }
    setEditingService(null);
  };
  
  const handleDeleteService = (serviceId: string) => {
    setServices(prev => prev.filter(s => s.id !== serviceId));
    toast.success("Service deleted.");
  }
  
  const handleSaveShowcase = (item: ShowcaseItem) => {
    let newItems;
    if (editingShowcase === 'new') {
        const newItem = { ...item, id: `showcase-${Date.now()}`};
        newItems = [...showcaseItems, newItem];
        toast.success(`Showcase "${item.title}" created.`);
    } else {
        newItems = showcaseItems.map(i => i.id === item.id ? item : i);
        toast.success(`Showcase "${item.title}" updated.`);
    }
    onUpdateShowcase(newItems);
    setEditingShowcase(null);
  };

  const handleDeleteShowcase = (itemId: string) => {
    onUpdateShowcase(showcaseItems.filter(i => i.id !== itemId));
    toast.success("Showcase item deleted.");
  };

  const handleSaveEmployee = (employee: Employee) => {
    if (editingEmployee === 'new') {
        const newEmployee = { ...employee, id: `emp-${Date.now()}` };
        if (!newEmployee.avatarUrl) {
            newEmployee.avatarUrl = `data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iI2NkY2RjZCI+PHBhdGggZD0iTTEyIDJDNi40OCAyIDIgNi40OCAyIDEyczQuNDggMTAgMTAgMTAgMTAtNC40OCAxMC0xMFMxNy41MiAyIDEyIDJ6bTAgM2MxLjY2IDAgMyAxLjM0IDMgMyAwIDEuNjYtMS4zNCAzLTMgMy0xLjY2IDAtMy0xLjM0LTMtMyAwLTEuNjYgMS4zNC0zIDMtM3ptMCAxNC4yYy0yLjUgMC00LjcxLTEuMjgtNi0zLjIyLjAzLTEuOTkgNC0zLjA4IDYtMy4wOHM1Ljk7IDEuMDkgNiAzLjA4Yy0xLjI5IDEuOTQtMy41IDMuMjItNiAzLjIyeiIvPjwvc3ZnPg==`;
        }
        onUpdateEmployees([...allEmployees, newEmployee]);
        toast.success(`Employee "${employee.name}" created.`);
        logActivity('CREATE_EMPLOYEE', `Created new employee: ${employee.name}.`);
    } else {
        onUpdateEmployees(allEmployees.map(e => e.id === employee.id ? employee : e));
        toast.success(`Employee "${employee.name}" updated.`);
        logActivity('UPDATE_EMPLOYEE', `Updated details for employee: ${employee.name}.`);
    }
    setEditingEmployee(null);
  };

  const handleDeleteEmployee = (employeeId: string) => {
    if (window.confirm("Are you sure you want to delete this employee? This action cannot be undone.")) {
        onUpdateEmployees(allEmployees.filter(e => e.id !== employeeId));
        toast.success("Employee deleted.");
    }
  };
  
  const handleSaveInventoryItem = (item: InventoryItem) => {
    const isNewCategory = !inventoryCategories.some(c => c.toLowerCase() === item.category.toLowerCase());
    if (isNewCategory) {
        setInventoryCategories(prev => [...prev, item.category]);
        toast.success(`New category "${item.category}" added.`);
    }

    if (editingInventoryItem === 'new') {
        const newItem = { ...item, id: `inv-${Date.now()}`, purchaseHistory: [] };
        setInventory(prev => [newItem, ...prev]);
        toast.success(`Item "${item.name}" created.`);
    } else {
        setInventory(prev => prev.map(i => i.id === item.id ? item : i));
        toast.success(`Item "${item.name}" updated.`);
    }
    setEditingInventoryItem(null);
  };
  
  const handleAdjustStock = (itemId: string, adjustment: number) => {
    let itemName = '';
    setInventory(prev => prev.map(i => {
        if (i.id === itemId) {
            itemName = i.name;
            return { ...i, quantityInStock: i.quantityInStock + adjustment };
        }
        return i;
    }));
    toast.success(`Stock for "${itemName}" adjusted by ${adjustment}.`);
  };

  const handleRecordPurchase = (itemId: string, purchase: InventoryPurchase) => {
    setInventory(prev => prev.map(item => {
        if (item.id === itemId) {
            const oldHistory = item.purchaseHistory || [];
            const newHistory = [...oldHistory, purchase];
            
            const oldQty = item.quantityInStock;
            const oldAvgCost = item.costPrice;
            const newQty = purchase.quantity;
            const newCostPerUnit = purchase.totalCost / newQty;

            const newTotalQty = oldQty + newQty;
            const newAvgCost = newTotalQty > 0 ? ((oldQty * oldAvgCost) + (purchase.totalCost)) / newTotalQty : newCostPerUnit;

            toast.success(`Purchase recorded for ${item.name}. New average cost is ${companyDetails.currencySymbol}${newAvgCost.toFixed(2)}.`);

            return {
                ...item,
                quantityInStock: newTotalQty,
                costPrice: parseFloat(newAvgCost.toFixed(2)),
                purchaseHistory: newHistory
            };
        }
        return item;
    }));
    setRecordingPurchaseItem(null);
  };


  const handleResetPassword = (employee: Employee) => {
    toast.success(`A password reset link has been sent to ${employee.email}.`);
  };

    const handleSaveExpense = (expense: Expense) => {
        if (editingExpense === 'new') {
            setExpenses(prev => [{...expense, id: `exp-${Date.now()}`}, ...prev]);
            toast.success(`Expense "${expense.description}" added.`);
        } else {
            setExpenses(prev => prev.map(e => e.id === expense.id ? expense : e));
            toast.success(`Expense "${expense.description}" updated.`);
        }
        setEditingExpense(null);
    };

    const handleDeleteExpense = (expenseId: string) => {
        if (window.confirm("Are you sure you want to delete this expense record?")) {
            setExpenses(prev => prev.filter(e => e.id !== expenseId));
            toast.success("Expense deleted.");
        }
    };

    const handleSaveSponsorship = (sponsorship: Sponsorship) => {
        let newSponsorships;
        if (editingSponsorship === 'new') {
            newSponsorships = [...sponsorships, { ...sponsorship, id: `spon-${Date.now()}` }];
            toast.success(`Sponsorship "${sponsorship.title}" created.`);
        } else {
            newSponsorships = sponsorships.map(s => s.id === sponsorship.id ? sponsorship : s);
            toast.success(`Sponsorship "${sponsorship.title}" updated.`);
        }
        onUpdateSponsorships(newSponsorships);
        setEditingSponsorship(null);
    };

    const handleDeleteSponsorship = (sponsorshipId: string) => {
        if (window.confirm("Are you sure you want to delete this sponsorship?")) {
            onUpdateSponsorships(sponsorships.filter(s => s.id !== sponsorshipId));
            toast.success("Sponsorship deleted.");
        }
    };

    const handleUpdateRequestStatus = (requestId: string, status: SponsorshipRequest['status']) => {
        setSponsorshipRequests(prev => prev.map(r => r.id === requestId ? { ...r, status } : r));
        toast.success("Request status updated.");
    };

    const handleSaveClient = (client: Client) => {
        if (editingClient === 'new') {
            const newClient = { ...client, id: `client-${Date.now()}`, createdAt: Date.now() };
            setClients(prev => [newClient, ...prev]);
            toast.success(`Client "${client.name}" created.`);
            logActivity('CREATE_CLIENT', `Created new client: ${client.name}.`);
        } else {
            setClients(prev => prev.map(c => c.id === client.id ? client : c));
            toast.success(`Client "${client.name}" updated.`);
            logActivity('UPDATE_CLIENT', `Updated client: ${client.name}.`);
        }
        setEditingClient(null);
    };

  const nextServiceReminders = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 86400000);
    
    return jobs.filter(job => job.nextServiceDate && job.nextServiceDate > today.getTime() && job.nextServiceDate <= thirtyDaysFromNow.getTime());
  }, [jobs]);


  const renderActiveView = () => {
    switch (activeView) {
      case 'Jobs': return <JobsView jobs={jobs} reminders={nextServiceReminders} onUpdateJobStatus={handleUpdateJobStatus} onAddCheckpoint={handleAddCheckpoint} onGenerateInvoiceClick={setJobToInvoice} onMarkAsPaidClick={(job) => setPayingForJob(job)} companyDetails={companyDetails} onAdminCompleteClick={setCompletingJob} onShowSummaryQR={setJobSummaryQr} onPrintJobQRCodes={(steps, client, id) => setQrPrintData({ steps, clientName: client, identifier: id})} />;
      case 'Quotes': return <QuotesView quotes={quotes} clients={clients} onCreateInspection={handleStartNewInspection} onAcceptQuote={(q) => setAcceptingQuote(q)} onGenerateQuote={handleGenerateQuoteFromInspection} companyDetails={companyDetails} onViewQuote={(q, c) => setQuoteToView({quote: q, client: c})} onPrintQRCodes={(steps, client, id) => setQrPrintData({ steps, clientName: client, identifier: id})} />;
      case 'Clients': return <ClientsView clients={clients} jobs={jobs} quotes={quotes} invoices={invoices} companyDetails={companyDetails} onPrintJob={setJobToPrint} onViewQuote={(q, c) => setQuoteToView({ quote: q, client: c })} onPrintInvoice={setInvoiceToPrint} onEditClient={(c) => setEditingClient(c || 'new')} />;
      case 'Templates': return <TemplatesView templates={jobTemplates} onSaveTemplate={handleSaveTemplate} onDuplicateTemplate={handleDuplicateTemplate} onDeleteTemplate={handleDeleteTemplate} companyDetails={companyDetails} />;
      case 'Employees': return <EmployeesView employees={allEmployees} onUpdateEmployees={onUpdateEmployees} jobs={jobs} onEdit={(e) => setEditingEmployee(e || 'new')} onDelete={handleDeleteEmployee} onResetPassword={handleResetPassword} logActivity={logActivity} activityLogs={activityLogs} />;
      case 'Inventory': return <InventoryView items={inventory} suppliers={suppliers} onEditItem={(i) => setEditingInventoryItem(i || 'new')} onAdjustStockClick={setAdjustingStockItem} onRecordPurchaseClick={setRecordingPurchaseItem} companyDetails={companyDetails} />;
      case 'Website': return <WebsiteView 
        companyDetails={companyDetails} 
        onUpdateDetails={onUpdateDetails}
        services={services}
        onSaveService={handleSaveService}
        onDeleteService={handleDeleteService}
        onEditService={(s) => setEditingService(s || 'new')}
        showcaseItems={showcaseItems}
        onEditShowcase={(i) => setEditingShowcase(i || 'new')}
        onDeleteShowcase={handleDeleteShowcase}
        features={features}
        onUpdateFeatures={onUpdateFeatures}
      />;
      case 'Finance': return <FinanceView expenses={expenses} jobs={jobs} allEmployees={allEmployees} payslips={payslips} companyDetails={companyDetails} onEditExpense={(e) => setEditingExpense(e || 'new')} onDeleteExpense={handleDeleteExpense} onPrintPayslip={setPayslipToPrint} />;
      case 'Sponsorships': return <SponsorshipsView 
        sponsorships={sponsorships} 
        requests={sponsorshipRequests} 
        onEditSponsorship={(s) => setEditingSponsorship(s || 'new')} 
        onDeleteSponsorship={handleDeleteSponsorship}
        onViewRequest={setViewingRequest}
        onUpdateSponsorshipRequestStatus={handleUpdateRequestStatus}
      />;
      case 'Analytics': return <AnalyticsView jobs={jobs} quotes={quotes} employees={allEmployees} inventory={inventory} companyDetails={companyDetails} expenses={expenses} />;
      case 'System Guide': return <SystemGuideView />;
      default: return null;
    }
  };
  
  return (
    <div className="min-h-screen flex flex-col bg-gray-900 text-gray-200">
      <header className="bg-gray-800/80 backdrop-blur-sm p-4 border-b border-gray-700 flex justify-between items-center sticky top-0 z-20">
            <div className="flex items-center space-x-3">
                <img src={companyDetails.logoUrl} alt="Logo" className="h-10 w-10 rounded-full object-cover shadow-lg" />
                <h1 className="text-lg font-bold text-white whitespace-nowrap">{companyDetails.companyName}</h1>
                <span className="text-xs font-medium capitalize bg-accent text-white px-3 py-1 rounded-full">Admin</span>
            </div>
            <button
                onClick={onLogout}
                className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold hover:bg-gray-500 transition duration-300 shadow-lg active:shadow-inner text-sm"
            >
                Logout
            </button>
      </header>
      
      <div className="bg-gray-800/80 backdrop-blur-sm p-2 sticky top-[73px] z-10">
        <nav className="max-w-7xl mx-auto flex items-center space-x-2 overflow-x-auto">
            <NavButton active={activeView === 'Jobs'} onClick={() => setActiveView('Jobs')}>Jobs</NavButton>
            <NavButton active={activeView === 'Quotes'} onClick={() => setActiveView('Quotes')}>Inspections & Quotes</NavButton>
            <NavButton active={activeView === 'Clients'} onClick={() => setActiveView('Clients')}>Clients</NavButton>
            <NavButton active={activeView === 'Website'} onClick={() => setActiveView('Website')}>Website</NavButton>
            <NavButton active={activeView === 'Templates'} onClick={() => setActiveView('Templates')}>Templates</NavButton>
            <NavButton active={activeView === 'Employees'} onClick={() => setActiveView('Employees')}>Employees</NavButton>
            <NavButton active={activeView === 'Inventory'} onClick={() => setActiveView('Inventory')}>Inventory</NavButton>
            <NavButton active={activeView === 'Finance'} onClick={() => setActiveView('Finance')}>Finance</NavButton>
            <NavButton active={activeView === 'Sponsorships'} onClick={() => setActiveView('Sponsorships')}>Sponsorships</NavButton>
            <NavButton active={activeView === 'Analytics'} onClick={() => setActiveView('Analytics')}>Analytics</NavButton>
            <NavButton active={activeView === 'System Guide'} onClick={() => setActiveView('System Guide')}>System Guide</NavButton>
        </nav>
      </div>

      <main className="p-3 md:p-4 flex-grow">
        <div className="max-w-7xl mx-auto">
            {renderActiveView()}
        </div>
      </main>
      
      {isEditingQuote && (
        <QuoteEditor
            mode={quoteToEdit?.quoteNumber.startsWith('FORM-') ? 'quote' : 'form'}
            existingQuote={quoteToEdit}
            onSave={handleSaveQuoteForm}
            onCancel={() => { setIsEditingQuote(false); setQuoteToEdit(null); }}
            templates={jobTemplates}
            companyDetails={companyDetails}
            inventory={inventory}
        />
      )}

      {acceptingQuote && (
          <AcceptQuoteModal 
            quote={acceptingQuote}
            employees={allEmployees}
            onAccept={handleAcceptQuote}
            onClose={() => setAcceptingQuote(null)}
          />
      )}
      {editingShowcase && (
          <ShowcaseEditor
            item={editingShowcase}
            onSave={handleSaveShowcase}
            onClose={() => setEditingShowcase(null)}
          />
      )}
      {editingEmployee && (
        <EmployeeEditorModal
            employee={editingEmployee}
            onSave={handleSaveEmployee}
            onClose={() => setEditingEmployee(null)}
        />
      )}
      {editingInventoryItem && (
        <InventoryEditorModal
            item={editingInventoryItem}
            suppliers={suppliers}
            categories={inventoryCategories}
            onSave={handleSaveInventoryItem}
            onClose={() => setEditingInventoryItem(null)}
        />
      )}
      {adjustingStockItem && (
        <AdjustStockModal
            item={adjustingStockItem}
            onClose={() => setAdjustingStockItem(null)}
            onAdjust={handleAdjustStock}
        />
      )}
       {recordingPurchaseItem && (
        <RecordPurchaseModal
            item={recordingPurchaseItem}
            onClose={() => setRecordingPurchaseItem(null)}
            onConfirm={handleRecordPurchase}
            companyDetails={companyDetails}
        />
      )}
      {jobToPrint && <PrintableJobCard job={jobToPrint} companyDetails={companyDetails} onClose={() => setJobToPrint(null)} onPrintQRCodes={(steps, client, id) => setQrPrintData({ steps, clientName: client, identifier: id})} />}
      {quoteToView && <PrintableQuote quote={quoteToView.quote} client={clients.find(c => c.id === quoteToView.quote.clientId)!} companyDetails={companyDetails} onClose={() => setQuoteToView(null)} />}
      {invoiceToPrint && <PrintableInvoice invoice={invoiceToPrint} client={clients.find(c => c.id === invoiceToPrint.clientId)!} companyDetails={companyDetails} onClose={() => setInvoiceToPrint(null)} />}
      {payslipToPrint && <PrintablePayslip payslip={payslipToPrint} onClose={() => setPayslipToPrint(null)} />}


      {jobToInvoice && <InvoiceEditorModal job={jobToInvoice} companyDetails={companyDetails} onSave={handleSaveInvoice} onClose={() => setJobToInvoice(null)} />}
       
       {payingForJob && (
        <MarkAsPaidModal
            job={payingForJob}
            onClose={() => setPayingForJob(null)}
            onConfirm={handleMarkAsPaid}
            companyDetails={companyDetails}
        />
      )}
       {editingExpense && (
        <ExpenseEditorModal
            expense={editingExpense}
            suppliers={suppliers}
            onSave={handleSaveExpense}
            onClose={() => setEditingExpense(null)}
        />
      )}
       {editingService && <ServiceEditor service={editingService} onSave={handleSaveService} onClose={() => setEditingService(null)} />}
      {editingSponsorship && (
        <SponsorshipEditorModal
            sponsorship={editingSponsorship}
            onSave={handleSaveSponsorship}
            onClose={() => setEditingSponsorship(null)}
        />
      )}
      {viewingRequest && (
        <SponsorshipRequestViewerModal
            request={viewingRequest}
            onClose={() => setViewingRequest(null)}
            onUpdateStatus={handleUpdateRequestStatus}
        />
      )}
       {completingJob && (
        <CompleteJobModal
            job={completingJob}
            inventory={inventory}
            onClose={() => setCompletingJob(null)}
            onConfirm={handleCompleteJobWithInventory}
        />
      )}
      {editingClient && (
          <ClientEditorModal
            client={editingClient}
            employees={allEmployees}
            onSave={handleSaveClient}
            onClose={() => setEditingClient(null)}
           />
      )}
      {qrPrintData && (
        <PrintableQRCodes 
            steps={qrPrintData.steps}
            clientName={qrPrintData.clientName}
            identifier={qrPrintData.identifier}
            onClose={() => setQrPrintData(null)}
        />
      )}
      {jobSummaryQr && (
        <JobSummaryQRModal job={jobSummaryQr} onClose={() => setJobSummaryQr(null)} />
      )}
    </div>
  );
};


// --- SVG Icon Components ---
const RevenueIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8v1m0 8v1m-4-6h.01M16 12h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const JobsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
const ConversionIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>;
const PerformerIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>;
const LifecycleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h5M20 20v-5h-5M4 4l16 16" /></svg>;
const WebsiteIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9V3m0 18a9 9 0 009-9M3 12a9 9 0 019-9m-9 9h18" /></svg>;
const PermissionsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>;
const QrCodeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h-1m-1-6v1m-1-1h.01M6 12h1m-1 6h1m6-1v1m-1-1h.01M12 6h.01M12 18h.01M12 2a10 10 0 100 20 10 10 0 000-20zm0 16a6 6 0 100-12 6 6 0 000 12z" /></svg>;

// Sub-components for different views
const JobsView: React.FC<{
  jobs: Job[], 
  reminders: Job[],
  onUpdateJobStatus: (id: string, status: JobStatus) => void, 
  onAddCheckpoint: (id: string, cp: Checkpoint) => void,
  onGenerateInvoiceClick: (job: Job) => void,
  onMarkAsPaidClick: (job: Job) => void,
  companyDetails: CompanyDetails,
  onAdminCompleteClick: (job: Job) => void,
  onShowSummaryQR: (job: Job) => void,
  onPrintJobQRCodes: (steps: JobStep[], clientName: string, identifier: string) => void,
}> = ({ jobs, reminders, onUpdateJobStatus, onAddCheckpoint, onGenerateInvoiceClick, onMarkAsPaidClick, companyDetails, onAdminCompleteClick, onShowSummaryQR }) => {
  const [activeTab, setActiveTab] = useState('In Progress');

  const filteredJobs = useMemo(() => {
    switch (activeTab) {
      case 'In Progress':
        return jobs.filter(j => j.status === JobStatus.IN_PROGRESS || j.status === JobStatus.DRAFT);
      case 'Completed':
        return jobs.filter(j => j.status === JobStatus.COMPLETED);
      case 'Invoiced':
         return jobs.filter(j => j.status === JobStatus.INVOICED && j.paymentStatus === PaymentStatus.UNPAID);
      case 'Paid':
        return jobs.filter(j => j.paymentStatus === PaymentStatus.PAID);
      default:
        return jobs;
    }
  }, [jobs, activeTab]);
  
  const TabButton: React.FC<{tabName: string}> = ({ tabName }) => (
    <button
      onClick={() => setActiveTab(tabName)}
      className={`px-4 py-2 text-sm font-semibold rounded-full transition-colors ${
        activeTab === tabName
          ? 'bg-white text-gray-900 shadow-md'
          : 'bg-gray-700 text-gray-200 hover:bg-gray-600'
      }`}
    >
      {tabName}
    </button>
  );

  return (
    <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
            <h2 className="text-xl md:text-2xl font-bold text-white">All Jobs Overview</h2>
            <div className="p-1 bg-gray-700 rounded-full flex items-center gap-1 flex-wrap justify-center">
                <TabButton tabName="In Progress" />
                <TabButton tabName="Completed" />
                <TabButton tabName="Invoiced" />
                <TabButton tabName="Paid" />
            </div>
        </div>
        {reminders.length > 0 && (
            <div className="mb-6 bg-sky/20 border border-sky/50 p-4 rounded-2xl">
                <h3 className="font-bold text-sky-300">Upcoming Service Reminders</h3>
                <ul className="text-sm text-sky-200 mt-2">
                    {reminders.map(job => (
                        <li key={job.id}>- Follow up with {job.clientName} for service on {new Date(job.nextServiceDate!).toLocaleDateString()}.</li>
                    ))}
                </ul>
            </div>
        )}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {filteredJobs.length > 0 ? filteredJobs.map(job => (
            <div key={job.id} className="relative">
              <JobCard job={job} role={UserRole.ADMIN} onUpdateStatus={onUpdateJobStatus} onAddCheckpoint={onAddCheckpoint} onAdminCompleteClick={onAdminCompleteClick} onShowSummaryQR={onShowSummaryQR} />
               {activeTab === 'Completed' && (
                <button 
                  onClick={() => onGenerateInvoiceClick(job)}
                  className="absolute top-4 right-4 bg-sky text-white px-3 py-1.5 text-xs font-bold rounded-full shadow-lg hover:bg-sky-dark transition-transform hover:scale-105"
                >
                  Generate Invoice
                </button>
              )}
              {activeTab === 'Invoiced' && (
                <button 
                  onClick={() => onMarkAsPaidClick(job)}
                  className="absolute top-4 right-4 bg-accent text-white px-3 py-1.5 text-xs font-bold rounded-full shadow-lg hover:bg-accent-dark transition-transform hover:scale-105"
                >
                  Mark as Paid
                </button>
              )}
               {activeTab === 'Paid' && job.totalCharged && (
                 <div className="absolute top-4 right-4 bg-primary text-white px-3 py-1.5 text-xs font-bold rounded-full flex items-center gap-2">
                   <span>{companyDetails.currencySymbol}{job.totalCharged.toFixed(2)}</span>
                   <span className="font-normal opacity-80">({job.paymentMethod})</span>
                 </div>
              )}
            </div>
        )) : <p className="text-center text-gray-500 py-8 xl:col-span-2">No jobs found in this category.</p>}
        </div>
    </div>
  );
};

const QuotesView: React.FC<{quotes: Quote[], clients: Client[], onCreateInspection: () => void, onAcceptQuote: (quote: Quote) => void, onGenerateQuote: (quote: Quote) => void, onViewQuote: (quote: Quote, client: Client) => void, companyDetails: CompanyDetails, onPrintQRCodes: (steps: JobStep[], clientName: string, identifier: string) => void}> = ({ quotes, clients, onCreateInspection, onAcceptQuote, onGenerateQuote, onViewQuote, companyDetails, onPrintQRCodes }) => {
    const inspections = useMemo(() => quotes.filter(q => q.status === QuoteStatus.DRAFT), [quotes]);
    const sentQuotes = useMemo(() => quotes.filter(q => q.status !== QuoteStatus.DRAFT), [quotes]);
    
    const getStatusColor = (status: QuoteStatus) => {
        switch (status) {
            case QuoteStatus.DRAFT: return 'bg-gray-500';
            case QuoteStatus.SENT: return 'bg-sky';
            case QuoteStatus.ACCEPTED: return 'bg-primary';
            case QuoteStatus.REJECTED: return 'bg-red-600';
        }
    };
    return (
    <div className="max-w-7xl mx-auto space-y-8">
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl md:text-2xl font-bold text-white">New Onsite Inspections</h2>
                <button onClick={onCreateInspection} className="bg-sky text-white px-4 py-2 rounded-full font-semibold hover:bg-sky-dark transition duration-300 shadow-md active:shadow-inner text-sm">
                    + Create Onsite Inspection
                </button>
            </div>
            {inspections.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {inspections.map(q => (
                        <div key={q.id} className="bg-gray-800 rounded-2xl shadow-lg p-4 flex flex-col justify-between">
                            <div>
                                <p className="text-xs text-accent font-bold uppercase">Inspection</p>
                                <h3 className="font-bold text-white text-lg">{q.clientName}</h3>
                                <p className="text-sm text-gray-400 font-mono">{q.quoteNumber}</p>
                                <p className="text-xs text-gray-500 mt-2">Created: {new Date(q.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div className="flex justify-end gap-2 mt-4">
                                <button onClick={() => onPrintQRCodes(q.jobPlan, q.clientName, q.quoteNumber)} className="text-sm text-sky-400 font-semibold">Print QRs</button>
                                <button onClick={() => onGenerateQuote(q)} className="bg-primary text-white px-3 py-1.5 text-xs rounded-full font-semibold">Generate Quote</button>
                            </div>
                        </div>
                    ))}
                </div>
            ) : <p className="text-center text-gray-500 py-8 bg-gray-800 rounded-2xl">No pending inspections.</p>}
        </div>

        <div>
            <h2 className="text-xl md:text-2xl font-bold text-white mb-4">Generated Quotes</h2>
             {sentQuotes.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {sentQuotes.map(q => {
                        const serviceTotal = q.jobPlan.reduce((acc, step) => acc + (step.cost || 0), 0);
                        const inventoryTotal = q.quotedItems.reduce((acc, item) => acc + (item.quantity * item.sellingPrice), 0);
                        const total = serviceTotal + inventoryTotal;
                        const client = clients.find(c => c.id === q.clientId);
                        return (
                            <div key={q.id} className="bg-gray-800 rounded-2xl shadow-lg p-4 flex flex-col justify-between">
                                <div>
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="text-xs text-primary font-bold uppercase">Quote</p>
                                            <h3 className="font-bold text-white text-lg">{q.clientName}</h3>
                                        </div>
                                        <span className={`px-2 py-1 text-xs font-bold text-white rounded-full ${getStatusColor(q.status)}`}>{q.status}</span>
                                    </div>
                                    <p className="text-sm text-gray-400 font-mono">{q.quoteNumber}</p>
                                    <p className="text-2xl font-bold text-white mt-2">{companyDetails.currencySymbol}{total.toFixed(2)}</p>
                                    <p className="text-xs text-gray-500">Created: {new Date(q.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="flex justify-end gap-2 mt-4">
                                    {client && <button onClick={() => onViewQuote(q, client)} className="text-sm text-sky-400 font-semibold">View</button>}
                                    {(q.status === QuoteStatus.SENT) && (
                                        <button onClick={() => onAcceptQuote(q)} className="bg-primary text-white px-3 py-1.5 text-xs rounded-full font-semibold">Accept &amp; Create Job</button>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            ) : <p className="text-center text-gray-500 py-8 bg-gray-800 rounded-2xl">No quotes generated yet.</p>}
        </div>
    </div>
)};

const ClientsView: React.FC<{
    clients: Client[],
    jobs: Job[],
    quotes: Quote[],
    invoices: Invoice[],
    companyDetails: CompanyDetails,
    onPrintJob: (job: Job) => void,
    onViewQuote: (quote: Quote, client: Client) => void,
    onPrintInvoice: (invoice: Invoice) => void,
    onEditClient: (client?: Client | 'new') => void,
}> = ({ clients, jobs, quotes, invoices, companyDetails, onPrintJob, onViewQuote, onPrintInvoice, onEditClient }) => {
    const [selectedClient, setSelectedClient] = useState<Client | null>(clients[0] || null);
    
    const clientHistory = useMemo(() => {
        if (!selectedClient) return [];
        const clientJobs = jobs.filter(j => j.clientId === selectedClient.id).map(j => ({ ...j, type: 'Job' as const, date: j.scheduledAt }));
        const clientQuotes = quotes.filter(q => q.clientId === selectedClient.id).map(q => ({ ...q, type: q.quoteNumber.startsWith('FORM-') ? 'Inspection' as const : 'Quote' as const, date: q.createdAt }));
        const clientInvoices = invoices.filter(i => i.clientId === selectedClient.id).map(i => ({...i, type: 'Invoice' as const, date: i.issuedAt }));

        return [...clientJobs, ...clientQuotes, ...clientInvoices].sort((a, b) => b.date - a.date);
    }, [selectedClient, jobs, quotes, invoices]);

    return (
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6 h-[80vh]">
            <div className="lg:col-span-1 bg-gray-800 rounded-2xl p-4 flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-white">All Clients</h2>
                    <button onClick={() => onEditClient('new')} className="bg-primary text-white px-3 py-1 rounded-full font-semibold text-xs">+ Add Client</button>
                </div>
                <div className="flex-grow overflow-y-auto space-y-2 pr-2">
                    {clients.map(client => (
                        <button key={client.id} onClick={() => setSelectedClient(client)}
                            className={`w-full text-left p-3 rounded-lg transition-colors ${selectedClient?.id === client.id ? 'bg-primary text-white' : 'bg-gray-700 hover:bg-gray-600'}`}>
                            <p className="font-semibold">{client.name}</p>
                            <p className="text-xs text-gray-300">{client.email}</p>
                        </button>
                    ))}
                </div>
            </div>
            <div className="lg:col-span-2 bg-gray-800 rounded-2xl p-4 flex flex-col">
                {selectedClient ? (
                    <>
                        <div className="flex-shrink-0 mb-4 p-4 bg-gray-900 rounded-lg">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h2 className="text-xl font-bold text-white">{selectedClient.companyName || selectedClient.name}</h2>
                                    {!selectedClient.companyName && <p className="text-sm text-gray-400">{selectedClient.name}</p>}
                                    <p className="text-sm text-gray-400">{selectedClient.address}</p>
                                    <p className="text-sm text-gray-400">{selectedClient.phone} | {selectedClient.email}</p>
                                    {selectedClient.vatNumber && <p className="text-xs text-gray-500 mt-1">VAT: {selectedClient.vatNumber}</p>}
                                    {selectedClient.registrationNumber && <p className="text-xs text-gray-500">Reg: {selectedClient.registrationNumber}</p>}
                                </div>
                                <button onClick={() => onEditClient(selectedClient)} className="text-primary hover:underline text-sm font-semibold">Edit</button>
                            </div>
                        </div>
                        <div className="flex-grow overflow-y-auto pr-2">
                            <h3 className="font-semibold text-white mb-2">History</h3>
                            <div className="space-y-3">
                                {clientHistory.map((item, index) => (
                                    <div key={index} className="bg-gray-900/70 p-3 rounded-lg flex justify-between items-center text-sm">
                                        <div>
                                            <p className="font-bold text-white">{item.type}</p>
                                            <p className="text-xs text-gray-400">{new Date(item.date).toLocaleString()}</p>
                                        </div>
                                        <div>
                                            {item.type === 'Job' && <button onClick={() => onPrintJob(item)} className="text-sky-400 text-xs font-semibold">Reprint Job Card</button>}
                                            {item.type === 'Quote' && <button onClick={() => onViewQuote(item, selectedClient)} className="text-sky-400 text-xs font-semibold">View Quote</button>}
                                            {item.type === 'Invoice' && <button onClick={() => onPrintInvoice(item)} className="text-sky-400 text-xs font-semibold">Reprint Invoice</button>}
                                        </div>
                                    </div>
                                ))}
                                {clientHistory.length === 0 && <p className="text-center text-gray-500 py-4">No history found for this client.</p>}
                            </div>
                        </div>
                    </>
                ) : <p className="text-center text-gray-500 m-auto">Select a client to view details.</p>}
            </div>
        </div>
    );
};


const TemplatesView: React.FC<{
    templates: JobTemplate[], 
    onSaveTemplate: (template: JobTemplate) => void,
    onDuplicateTemplate: (templateId: string) => void,
    onDeleteTemplate: (templateId: string) => void,
    companyDetails: CompanyDetails,
}> = ({ templates, onSaveTemplate, onDuplicateTemplate, onDeleteTemplate, companyDetails }) => {
    const [viewMode, setViewMode] = useState<'list' | 'editor'>('list');
    const [editingTemplate, setEditingTemplate] = useState<JobTemplate | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');

    const categories = useMemo(() => ['All', ...Array.from(new Set(templates.map(t => t.category)))], [templates]);

    const filteredTemplates = useMemo(() => {
        return templates.filter(t => 
            (selectedCategory === 'All' || t.category === selectedCategory) &&
            t.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [templates, searchTerm, selectedCategory]);

    const handleCreateNew = () => {
        setEditingTemplate(null);
        setViewMode('editor');
    };

    const handleEdit = (template: JobTemplate) => {
        setEditingTemplate(template);
        setViewMode('editor');
    };
    
    const handleSave = (template: JobTemplate) => {
        onSaveTemplate(template);
        setViewMode('list');
    };

    if (viewMode === 'editor') {
        return <TemplateEditor 
            template={editingTemplate} 
            onSave={handleSave} 
            onCancel={() => setViewMode('list')} 
            companyDetails={companyDetails}
            allCategories={categories.filter(c => c !== 'All')}
        />
    }

    return (
        <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                <h2 className="text-xl md:text-2xl font-bold text-white">Job Templates</h2>
                <div className="flex items-center gap-2">
                    <input type="search" placeholder="Search templates..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="bg-gray-800 p-2 rounded-full text-sm shadow-inner w-48" />
                    <button onClick={handleCreateNew} className="bg-primary text-white px-4 py-2 rounded-full font-semibold hover:bg-primary-dark transition duration-300 shadow-md active:shadow-inner text-sm whitespace-nowrap">
                        Create New Template
                    </button>
                </div>
            </div>
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-700 overflow-x-auto">
                {categories.map(cat => (
                    <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-3 py-1 text-sm font-semibold rounded-full transition-colors whitespace-nowrap ${selectedCategory === cat ? 'bg-white text-gray-900' : 'bg-gray-700 text-gray-200 hover:bg-gray-600'}`}>
                        {cat}
                    </button>
                ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredTemplates.map(t => {
                    const totalCost = t.steps.reduce((sum, step) => sum + (step.cost || 0), 0);
                    return (
                        <div key={t.id} className="bg-gray-800 rounded-2xl shadow-lg p-4 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1">
                            <div>
                                <p className="text-xs text-accent font-bold uppercase">{t.category}</p>
                                <h3 className="font-bold text-white text-lg">{t.name}</h3>
                                <div className="text-xs text-gray-400 mt-2 flex items-center gap-4">
                                    <span>{t.steps.length} steps</span>
                                    <span>{companyDetails.currencySymbol}{totalCost.toFixed(2)}</span>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-4">
                                <button onClick={() => onDuplicateTemplate(t.id)} className="text-sm text-sky-400 font-semibold">Duplicate</button>
                                <button onClick={() => handleEdit(t)} className="text-sm text-primary font-semibold">Edit</button>
                                <button onClick={() => onDeleteTemplate(t.id)} className="text-sm text-red-500 font-semibold">Delete</button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const TemplateEditor: React.FC<{
    template: JobTemplate | null,
    onSave: (template: JobTemplate) => void,
    onCancel: () => void,
    companyDetails: CompanyDetails,
    allCategories: string[],
}> = ({ template, onSave, onCancel, companyDetails, allCategories }) => {
    const [name, setName] = useState(template?.name || '');
    const [category, setCategory] = useState(template?.category || '');
    const [steps, setSteps] = useState<JobStep[]>(template ? JSON.parse(JSON.stringify(template.steps)) : []);

    const handleSave = () => {
        if (!name.trim() || !category.trim()) {
            toast.error("Template name and category are required.");
            return;
        }
        onSave({ id: template?.id || `template-${Date.now()}`, name, category, steps });
    };

    const handleStepChange = (index: number, field: keyof JobStep, value: any) => {
        const newSteps = [...steps];
        newSteps[index] = { ...newSteps[index], [field]: value };
        setSteps(newSteps);
    };
    const addStep = () => setSteps([...steps, { id: `new-step-${Date.now()}`, title: '', instructions: [''], action: JobStepAction.TEXT, cost: 0 }]);
    const removeStep = (index: number) => setSteps(steps.filter((_, i) => i !== index));

    const handleInstructionChange = (stepIndex: number, instIndex: number, value: string) => {
        const newSteps = [...steps];
        const newInstructions = [...newSteps[stepIndex].instructions];
        newInstructions[instIndex] = value;
        newSteps[stepIndex] = { ...newSteps[stepIndex], instructions: newInstructions };
        setSteps(newSteps);
    };
    
    const addInstruction = (stepIndex: number) => {
        const newSteps = [...steps];
        newSteps[stepIndex].instructions.push('');
        setSteps(newSteps);
    };

    const removeInstruction = (stepIndex: number, instIndex: number) => {
        const newSteps = [...steps];
        newSteps[stepIndex].instructions = newSteps[stepIndex].instructions.filter((_, i) => i !== instIndex);
        setSteps(newSteps);
    };

    return (
         <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl md:text-2xl font-bold text-white">{template ? 'Edit' : 'Create'} Template</h2>
            </div>
            <div className="bg-gray-800 p-4 rounded-2xl space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormRow label="Template Name"><input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-gray-900/70 p-2 rounded-lg" /></FormRow>
                    <FormRow label="Category">
                        <input list="template-categories" value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-gray-900/70 p-2 rounded-lg" />
                        <datalist id="template-categories">
                            {allCategories.map(cat => <option key={cat} value={cat}/>)}
                        </datalist>
                    </FormRow>
                </div>
                <h3 className="text-lg font-bold text-white pt-2 border-t border-gray-700">Service Steps</h3>
                <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2">
                     {steps.map((step, index) => (
                        <div key={step.id || index} className="bg-gray-900/70 p-3 rounded-lg space-y-3">
                           <div className="flex justify-between items-start">
                                <input type="text" placeholder="Step Title" value={step.title} onChange={e => handleStepChange(index, 'title', e.target.value)} className="w-full bg-gray-800 p-2 rounded-md text-white font-semibold" />
                                <button onClick={() => removeStep(index)} className="text-red-500 hover:text-red-400 font-bold text-2xl ml-4">&times;</button>
                            </div>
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
                           <FormRow label="Cost (VAT Incl.)"><div className="flex items-center"><span className="text-gray-400 mr-1">{companyDetails.currencySymbol}</span><input type="number" placeholder="Cost" value={step.cost || ''} onChange={e => handleStepChange(index, 'cost', parseFloat(e.target.value) || 0)} className="w-full bg-gray-800 p-2 rounded-md text-white" /></div></FormRow>
                        </div>
                    ))}
                    <button onClick={addStep} className="mt-4 bg-sky text-white px-3 py-1 rounded-full text-sm font-semibold">+ Add Service Step</button>
                </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-gray-700">
                <button type="button" onClick={onCancel} className="bg-gray-600 text-white px-4 py-2 rounded-full font-semibold">Cancel</button>
                <button type="button" onClick={handleSave} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">Save</button>
            </div>
         </div>
    );
};

// --- START OF FULLY IMPLEMENTED VIEWS ---

const EmployeesView: React.FC<{ employees: Employee[], onUpdateEmployees: (employees: Employee[]) => void, jobs: Job[], onEdit: (e?: Employee | 'new') => void, onDelete: (id: string) => void, onResetPassword: (e: Employee) => void, logActivity: (action: string, description: string) => void, activityLogs: ActivityLog[] }> = ({ employees, onUpdateEmployees, jobs, onEdit, onDelete, onResetPassword, logActivity, activityLogs }) => {
    const [activeTab, setActiveTab] = useState('List');
    const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);

    const handlePermissionsChange = (employeeId: string, permission: EmployeePermission, checked: boolean) => {
        const newEmployees = employees.map(emp => {
            if (emp.id === employeeId) {
                const newPermissions = checked
                    ? [...emp.permissions, permission]
                    : emp.permissions.filter(p => p !== permission);
                const updatedEmployee = { ...emp, permissions: newPermissions };
                setSelectedEmployee(updatedEmployee); // Update local state for immediate UI feedback
                return updatedEmployee;
            }
            return emp;
        });
        onUpdateEmployees(newEmployees);
        const empName = employees.find(e => e.id === employeeId)?.name;
        logActivity('UPDATE_PERMISSIONS', `Updated permissions for ${empName}. ${checked ? 'Granted' : 'Revoked'} ${permission}.`);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl md:text-2xl font-bold text-white">Employees & Activity</h2>
                <div className="flex items-center gap-2">
                    <button onClick={() => setActiveTab('List')} className={`px-4 py-2 text-sm font-semibold rounded-full ${activeTab === 'List' ? 'bg-white text-gray-900' : 'bg-gray-700'}`}>Employee List</button>
                    <button onClick={() => setActiveTab('Permissions')} className={`px-4 py-2 text-sm font-semibold rounded-full ${activeTab === 'Permissions' ? 'bg-white text-gray-900' : 'bg-gray-700'}`}>Permissions</button>
                    <button onClick={() => setActiveTab('Log')} className={`px-4 py-2 text-sm font-semibold rounded-full ${activeTab === 'Log' ? 'bg-white text-gray-900' : 'bg-gray-700'}`}>Activity Log</button>
                </div>
            </div>
            {activeTab === 'List' && (
                <>
                    <button onClick={() => onEdit('new')} className="bg-primary text-white px-4 py-2 rounded-full font-semibold mb-4">+ Add Employee</button>
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                        {employees.map(e => (
                             <div key={e.id} className="bg-gray-800 rounded-2xl shadow-lg p-4 flex flex-col">
                                <div className="flex items-center gap-4">
                                    <img src={e.avatarUrl} alt={e.name} className="w-16 h-16 rounded-full"/>
                                    <div>
                                        <p className="font-bold text-lg text-white">{e.name}</p>
                                        <p className="text-sm text-primary">{e.jobTitle || 'Technician'}</p>
                                    </div>
                                </div>
                                <div className="mt-4 space-y-2 text-sm text-gray-300 flex-grow">
                                    <p><strong>Email:</strong> {e.email}</p>
                                    <p><strong>Status:</strong> <span className="px-2 py-1 text-xs font-bold bg-green-700 text-green-200 rounded-full">{e.status}</span></p>
                                    <p><strong>Jobs Assigned:</strong> <span className="font-bold text-white">{jobs.filter(j => j.employeeId === e.id).length}</span></p>
                                </div>
                                <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-700">
                                    <button onClick={() => onEdit(e)} className="text-sm text-sky-400 font-semibold">Edit</button>
                                    <button onClick={() => onDelete(e.id)} className="text-sm text-red-500 font-semibold">Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}
            {activeTab === 'Permissions' && (
                 <div className="bg-gray-800 rounded-2xl shadow-lg p-4">
                    <h3 className="font-bold text-lg mb-2">Manage Employee Permissions</h3>
                    <p className="text-sm text-gray-400 mb-4">Select an employee to view and edit their permissions.</p>
                     <select onChange={e => setSelectedEmployee(employees.find(emp => emp.id === e.target.value) || null)} className="w-full md:w-1/2 bg-gray-700 p-2 rounded-lg mb-4">
                        <option value="">Select Employee...</option>
                        {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                    </select>
                    {selectedEmployee && (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {Object.values(EmployeePermission).map(p => (
                                <label key={p} className="flex items-center gap-2 p-2 bg-gray-900 rounded-lg cursor-pointer hover:bg-gray-700">
                                    <input type="checkbox" checked={selectedEmployee.permissions.includes(p)} onChange={e => handlePermissionsChange(selectedEmployee!.id, p, e.target.checked)} className="h-4 w-4 rounded border-gray-600 text-primary focus:ring-primary bg-transparent"/>
                                    <span className="text-sm capitalize">{p.replace(/_/g, ' ').toLowerCase()}</span>
                                </label>
                            ))}
                        </div>
                    )}
                </div>
            )}
            {activeTab === 'Log' && (
                <div className="bg-gray-800 rounded-2xl shadow-lg p-4 max-h-[60vh] overflow-y-auto">
                    {activityLogs.map(log => (
                        <div key={log.id} className="flex items-start gap-3 p-2 border-b border-gray-700 last:border-b-0">
                            <img src={log.userAvatarUrl} className="w-8 h-8 rounded-full mt-1"/>
                            <div>
                                <p className="text-sm"><span className="font-bold">{log.userName}</span> {log.description}</p>
                                <p className="text-xs text-gray-400">{new Date(log.timestamp).toLocaleString()}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const InventoryView: React.FC<{ items: InventoryItem[], suppliers: Supplier[], onEditItem: (i?: InventoryItem | 'new') => void, onAdjustStockClick: (item: InventoryItem) => void, onRecordPurchaseClick: (item: InventoryItem) => void, companyDetails: CompanyDetails }> = ({ items, suppliers, onEditItem, onAdjustStockClick, onRecordPurchaseClick, companyDetails }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    
    const categories = useMemo(() => ['All', ...Array.from(new Set(items.map(t => t.category)))], [items]);

    const filteredItems = useMemo(() => {
        return items.filter(t => 
            (selectedCategory === 'All' || t.category === selectedCategory) &&
            (t.name.toLowerCase().includes(searchTerm.toLowerCase()) || t.sku.toLowerCase().includes(searchTerm.toLowerCase()))
        );
    }, [items, searchTerm, selectedCategory]);

    return (
       <div>
           <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
                <h2 className="text-xl md:text-2xl font-bold text-white">Inventory Management</h2>
                <div className="flex items-center gap-2">
                    <input type="search" placeholder="Search by name or SKU..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="bg-gray-800 p-2 rounded-full text-sm shadow-inner w-48" />
                    <button onClick={() => onEditItem('new')} className="bg-primary text-white px-4 py-2 rounded-full font-semibold">+ Add Item</button>
                </div>
           </div>
           <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-700 overflow-x-auto">
                {categories.map(cat => (
                    <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-3 py-1 text-sm font-semibold rounded-full transition-colors whitespace-nowrap ${selectedCategory === cat ? 'bg-white text-gray-900' : 'bg-gray-700 text-gray-200 hover:bg-gray-600'}`}>
                        {cat}
                    </button>
                ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredItems.map((item) => {
                    const markup = item.costPrice > 0 ? ((item.sellingPrice - item.costPrice) / item.costPrice * 100) : 0;
                    const isLowStock = item.quantityInStock <= item.reorderLevel;
                    return (
                        <div key={item.id} className={`bg-gray-800 rounded-2xl shadow-lg p-4 flex flex-col border-t-4 ${isLowStock ? 'border-red-500' : 'border-gray-700'}`}>
                            <div className="flex-grow">
                                <p className="text-xs text-accent font-bold uppercase">{item.category}</p>
                                <h3 className="font-bold text-white text-lg">{item.name}</h3>
                                <p className="text-xs text-gray-400 font-mono">{item.sku}</p>
                                <div className={`my-2 p-2 rounded-lg text-center ${isLowStock ? 'bg-red-900/50' : 'bg-gray-900/50'}`}>
                                    <p className="text-2xl font-bold text-white">{item.quantityInStock} <span className="text-base font-normal text-gray-400">{item.unitOfMeasure}</span></p>
                                    <p className="text-xs text-gray-500">Re-order at {item.reorderLevel}</p>
                                </div>
                                <div className="text-xs space-y-1 text-gray-300">
                                    <p>Cost: <span className="font-semibold text-white">{companyDetails.currencySymbol}{item.costPrice.toFixed(2)}</span></p>
                                    <p>Sell: <span className="font-semibold text-white">{companyDetails.currencySymbol}{item.sellingPrice.toFixed(2)}</span></p>
                                    <p>Markup: <span className={`font-semibold ${markup < 20 ? 'text-red-400' : 'text-green-400'}`}>{markup.toFixed(1)}%</span></p>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-gray-700">
                                <button onClick={() => onRecordPurchaseClick(item)} className="text-sm text-green-400 font-semibold">Purchase</button>
                                <button onClick={() => onAdjustStockClick(item)} className="text-sm text-yellow-400 font-semibold">Adjust</button>
                                <button onClick={() => onEditItem(item)} className="text-sm text-sky-400 font-semibold">Edit</button>
                            </div>
                        </div>
                    )
                })}
            </div>
       </div>
   );
};

const WebsiteView: React.FC<{ 
    companyDetails: CompanyDetails, 
    onUpdateDetails: (d: CompanyDetails) => void, 
    services: Service[],
    onSaveService: (s: Service) => void,
    onDeleteService: (id: string) => void,
    onEditService: (s: Service | 'new') => void,
    showcaseItems: ShowcaseItem[],
    onEditShowcase: (i: ShowcaseItem | 'new') => void,
    onDeleteShowcase: (id: string) => void,
    features: Feature[],
    onUpdateFeatures: (f: Feature[]) => void,
}> = (props) => {
    const { companyDetails, onUpdateDetails, services, onSaveService, onDeleteService, onEditService, showcaseItems, onEditShowcase, onDeleteShowcase, features, onUpdateFeatures } = props;
    const [activeTab, setActiveTab] = useState('Details');
    const [details, setDetails] = useState<CompanyDetails>(companyDetails);
    const [logoPreview, setLogoPreview] = useState(companyDetails.logoUrl);

    useEffect(() => {
        setDetails(companyDetails);
        setLogoPreview(companyDetails.logoUrl);
    }, [companyDetails]);

    const handleDetailChange = (field: keyof CompanyDetails, value: any) => {
        setDetails(prev => ({ ...prev, [field]: value }));
    };

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => {
                const newUrl = reader.result as string;
                setLogoPreview(newUrl);
                handleDetailChange('logoUrl', newUrl);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSave = () => {
        onUpdateDetails(details);
        toast.success("Website details saved successfully!");
    };
    
    const inputClass = "w-full bg-gray-700 p-2 rounded-lg text-white";
    const subNavButton = (name: string) => (
        <button
            onClick={() => setActiveTab(name)}
            className={`px-3 py-1.5 text-sm font-semibold rounded-md ${activeTab === name ? 'bg-primary text-white' : 'text-gray-300 hover:bg-gray-600'}`}
        >
            {name}
        </button>
    );

    const renderContent = () => {
        switch(activeTab) {
            case 'Details':
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormRow label="Company Logo">
                            <div className="flex items-center gap-4">
                                <img src={logoPreview} alt="Logo Preview" className="w-16 h-16 rounded-full object-cover bg-gray-700"/>
                                <input type="file" accept="image/*" onChange={handleLogoChange} className="text-sm file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-gray-600 file:text-white"/>
                            </div>
                        </FormRow>
                        <FormRow label="Company Name"><input type="text" value={details.companyName} onChange={e => handleDetailChange('companyName', e.target.value)} className={inputClass} /></FormRow>
                        <FormRow label="Address"><input type="text" value={details.address} onChange={e => handleDetailChange('address', e.target.value)} className={inputClass} /></FormRow>
                        <FormRow label="Phone"><input type="text" value={details.phone} onChange={e => handleDetailChange('phone', e.target.value)} className={inputClass} /></FormRow>
                        <FormRow label="Email"><input type="email" value={details.email} onChange={e => handleDetailChange('email', e.target.value)} className={inputClass} /></FormRow>
                        <FormRow label="Currency Symbol"><input type="text" value={details.currencySymbol} onChange={e => handleDetailChange('currencySymbol', e.target.value)} className={inputClass} /></FormRow>
                        <FormRow label="VAT Rate (%)"><input type="number" value={details.vatRate} onChange={e => handleDetailChange('vatRate', Number(e.target.value))} className={inputClass} /></FormRow>
                        <FormRow label="Sponsorships Page">
                            <label className="flex items-center cursor-pointer">
                                <div className="relative"><input type="checkbox" checked={details.sponsorshipsEnabled} onChange={e => handleDetailChange('sponsorshipsEnabled', e.target.checked)} className="sr-only" /><div className="block bg-gray-600 w-14 h-8 rounded-full"></div><div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition ${details.sponsorshipsEnabled ? 'transform translate-x-full bg-primary' : ''}`}></div></div>
                                <div className="ml-3 text-gray-300 text-sm font-medium">Enable</div>
                            </label>
                        </FormRow>
                    </div>
                );
            case 'Hero':
                return (
                    <div className="space-y-4">
                        <FormRow label="Hero Title"><input type="text" value={details.heroTitle} onChange={e => handleDetailChange('heroTitle', e.target.value)} className={inputClass} /></FormRow>
                        <FormRow label="Hero Subtitle"><textarea value={details.heroSubtitle} onChange={e => handleDetailChange('heroSubtitle', e.target.value)} className={inputClass} rows={2} /></FormRow>
                        <div className="grid grid-cols-2 gap-4">
                            <FormRow label="Primary Button Text"><input type="text" value={details.heroCtaPrimary} onChange={e => handleDetailChange('heroCtaPrimary', e.target.value)} className={inputClass} /></FormRow>
                            <FormRow label="Secondary Button Text"><input type="text" value={details.heroCtaSecondary} onChange={e => handleDetailChange('heroCtaSecondary', e.target.value)} className={inputClass} /></FormRow>
                        </div>
                        <FormRow label="Hero Background Image URLs" tooltip="Enter multiple image URLs separated by a comma for a slideshow effect.">
                            <textarea
                                value={details.heroImageUrls.join(', ')}
                                onChange={e => handleDetailChange('heroImageUrls', e.target.value.split(',').map(s => s.trim()))}
                                className={inputClass}
                                rows={3}
                                placeholder="https://url/image1.jpg, https://url/image2.jpg"
                            />
                        </FormRow>
                    </div>
                );
            case 'Booking Form':
                 return (
                    <div className="space-y-4">
                        <FormRow label="Booking Title"><input type="text" value={details.bookingTitle} onChange={e => handleDetailChange('bookingTitle', e.target.value)} className={inputClass} /></FormRow>
                        <FormRow label="Booking Subtitle"><textarea value={details.bookingSubtitle} onChange={e => handleDetailChange('bookingSubtitle', e.target.value)} className={inputClass} rows={2} /></FormRow>
                        <div>
                            <h4 className="font-semibold mb-2">Customise Booking Form Fields</h4>
                            {details.bookingFormFields.map((field, index) => (
                               <div key={field.id} className="bg-gray-700 p-2 rounded-lg mb-2 flex items-center gap-2">
                                   <input value={field.label} className="flex-grow bg-gray-600 p-1 rounded"/>
                                   <select value={field.type} className="bg-gray-600 p-1 rounded">
                                        <option>text</option><option>textarea</option><option>email</option><option>tel</option>
                                   </select>
                                   <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={field.required} className="rounded"/> Required</label>
                                   <button className="text-red-500 font-bold">&times;</button>
                               </div>
                            ))}
                        </div>
                    </div>
                );
            default: return <p>Section under construction.</p>
        }
    }
    
    return (
        <div className="bg-gray-800 p-4 rounded-2xl">
            <div className="flex items-center justify-between mb-4 border-b border-gray-700 pb-4">
                <div className="flex items-center gap-2 flex-wrap">
                    {['Details', 'Hero', 'Features', 'Story', 'Services', 'Showcase', 'Booking Form', 'Footer'].map(name => subNavButton(name))}
                </div>
                <button onClick={handleSave} className="bg-primary text-white px-4 py-2 rounded-full font-semibold whitespace-nowrap">Save Changes</button>
            </div>
            <div className="p-4 bg-gray-900/50 rounded-lg min-h-[400px]">
                {renderContent()}
            </div>
        </div>
    );
};

const FinanceView: React.FC<{ expenses: Expense[], jobs: Job[], allEmployees: Employee[], payslips: Payslip[], companyDetails: CompanyDetails, onEditExpense: (e?: Expense | 'new') => void, onDeleteExpense: (id: string) => void, onPrintPayslip: (p: Payslip) => void }> = (props) => {
    const { expenses, jobs, allEmployees, payslips, companyDetails, onEditExpense, onDeleteExpense, onPrintPayslip } = props;
    const [activeTab, setActiveTab] = useState('Overview');
    
    const totalRevenue = useMemo(() => jobs.filter(j => j.paymentStatus === PaymentStatus.PAID).reduce((sum, job) => sum + (job.totalCharged || 0), 0), [jobs]);
    const costOfGoodsSold = useMemo(() => jobs.filter(j => j.paymentStatus === PaymentStatus.PAID && j.inventoryItems).flatMap(j => j.inventoryItems!).reduce((sum, item) => sum + ((item.costPriceSnapshot ?? item.costPrice) * (item.actualQuantity ?? item.plannedQuantity)), 0), [jobs]);
    const otherExpenses = useMemo(() => expenses.reduce((sum, exp) => sum + exp.amount, 0), [expenses]);
    const grossProfit = totalRevenue - costOfGoodsSold;
    const netProfit = grossProfit - otherExpenses;
    
    const StatCard: React.FC<{ title: string, value: string, color: string }> = ({ title, value, color }) => (
      <div className={`bg-${color}-800/50 p-4 rounded-lg text-center`}><p className={`text-sm text-${color}-300`}>{title}</p><p className="text-2xl font-bold">{value}</p></div>
    );
    
    const SubNavButton: React.FC<{ name: string }> = ({ name }) => (
        <button onClick={() => setActiveTab(name)} className={`px-4 py-1.5 text-sm font-semibold rounded-md ${activeTab === name ? 'bg-primary text-white' : 'text-gray-300 hover:bg-gray-600'}`}>{name}</button>
    );

    return (
        <div className="bg-gray-800 p-4 rounded-2xl">
            <div className="flex items-center gap-2 mb-4">
                <SubNavButton name="Overview"/>
                <SubNavButton name="Expenses"/>
                <SubNavButton name="Payroll"/>
            </div>
             <div className="p-4 bg-gray-900/50 rounded-lg min-h-[400px]">
                {activeTab === 'Overview' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <StatCard title="Total Revenue" value={`${companyDetails.currencySymbol}${totalRevenue.toFixed(2)}`} color="green" />
                            <StatCard title="Cost of Goods" value={`${companyDetails.currencySymbol}${costOfGoodsSold.toFixed(2)}`} color="yellow" />
                            <StatCard title="Other Expenses" value={`${companyDetails.currencySymbol}${otherExpenses.toFixed(2)}`} color="red" />
                            <StatCard title="Net Profit" value={`${companyDetails.currencySymbol}${netProfit.toFixed(2)}`} color="sky" />
                        </div>
                    </div>
                )}
                {activeTab === 'Expenses' && (
                     <div>
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-white">Expense Records</h3>
                            <button onClick={() => onEditExpense('new')} className="bg-primary text-white px-4 py-2 rounded-full font-semibold text-sm">+ Add Expense</button>
                        </div>
                        <div className="bg-gray-800 rounded-lg p-2">
                            {expenses.map((exp: Expense) => (
                                 <div key={exp.id} className="flex justify-between items-center p-2 border-b border-gray-700 last:border-b-0">
                                    <div><p className="font-bold text-white">{exp.description}</p><p className="text-sm text-gray-400">{exp.category} - {new Date(exp.date).toLocaleDateString()}</p></div>
                                    <div className="flex items-center"><p className="font-bold text-white mr-4">{companyDetails.currencySymbol}{exp.amount.toFixed(2)}</p><button onClick={() => onEditExpense(exp)} className="text-sm text-sky-400 font-semibold mr-2">Edit</button><button onClick={() => onDeleteExpense(exp.id)} className="text-sm text-red-500 font-semibold">Delete</button></div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                {activeTab === 'Payroll' && (
                    <div>
                        <h3 className="text-lg font-bold text-white mb-4">Payroll</h3>
                        <div className="bg-gray-800 rounded-lg p-2">
                             {allEmployees.map(emp => {
                                const payslip = payslips.find(p => p.employeeId === emp.id);
                                return (
                                <div key={emp.id} className="flex justify-between items-center p-2 border-b border-gray-700 last:border-b-0">
                                    <p className="font-bold text-white">{emp.name}</p>
                                    {payslip ? (
                                        <button onClick={() => onPrintPayslip(payslip)} className="bg-sky text-white px-3 py-1 rounded-full font-semibold text-xs">View Payslip</button>
                                    ) : (
                                        <button className="bg-gray-600 text-gray-400 px-3 py-1 rounded-full font-semibold text-xs cursor-not-allowed">Generate Payslip</button>
                                    )}
                                </div>
                                )
                             })}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

const SponsorshipsView: React.FC<{ sponsorships: Sponsorship[], requests: SponsorshipRequest[], onEditSponsorship: (s?: Sponsorship | 'new') => void, onDeleteSponsorship: (id: string) => void, onViewRequest: (r: SponsorshipRequest) => void, onUpdateSponsorshipRequestStatus: (id: string, status: SponsorshipRequest['status']) => void }> = (props) => {
    const { sponsorships, requests, onEditSponsorship, onDeleteSponsorship, onViewRequest } = props;
    const [activeTab, setActiveTab] = useState('Overview');

     const SubNavButton: React.FC<{ name: string }> = ({ name }) => (
        <button onClick={() => setActiveTab(name)} className={`px-4 py-1.5 text-sm font-semibold rounded-md ${activeTab === name ? 'bg-primary text-white' : 'text-gray-300 hover:bg-gray-600'}`}>{name}</button>
    );

    const StatCard: React.FC<{ title: string, value: number, color: string }> = ({ title, value, color }) => (
      <div className={`bg-gray-700 p-4 rounded-lg text-center border-t-4 border-${color}-500`}><p className={`text-3xl font-bold text-${color}-400`}>{value}</p><p className="text-sm text-gray-300 mt-1">{title}</p></div>
    );

    return (
        <div className="bg-gray-800 p-4 rounded-2xl">
            <div className="flex items-center gap-2 mb-4"><SubNavButton name="Overview"/><SubNavButton name="Sponsorships"/><SubNavButton name="Requests"/></div>
            <div className="p-4 bg-gray-900/50 rounded-lg min-h-[400px]">
                {activeTab === 'Overview' && (
                    <div className="grid grid-cols-3 gap-4">
                        <StatCard title="Active Sponsorships" value={sponsorships.length} color="primary" />
                        <StatCard title="Pending Requests" value={requests.filter(r => r.status === 'PENDING').length} color="yellow" />
                        <StatCard title="Total Approved" value={requests.filter(r => r.status === 'APPROVED').length} color="green" />
                    </div>
                )}
                {activeTab === 'Sponsorships' && (
                    <div>
                        <button onClick={() => onEditSponsorship('new')} className="bg-primary text-white px-3 py-1 rounded-full text-sm font-semibold mb-4">+ Add Sponsorship</button>
                         <div className="space-y-2">
                            {sponsorships.map((s: Sponsorship) => (
                                <div key={s.id} className="flex justify-between items-center p-2 bg-gray-700 rounded-lg">
                                    <div><p className="font-bold">{s.title}</p><p className="text-xs text-gray-400">{s.organization}</p></div>
                                    <div><button onClick={() => onEditSponsorship(s)} className="text-sm text-sky-400 font-semibold mr-2">Edit</button><button onClick={() => onDeleteSponsorship(s.id)} className="text-sm text-red-500 font-semibold">Delete</button></div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
                {activeTab === 'Requests' && (
                    <div className="space-y-2">
                        {requests.map((r: SponsorshipRequest) => (
                            <div key={r.id} className="flex justify-between items-center p-2 bg-gray-700 rounded-lg">
                                <div><p className="font-bold">{r.requestTitle}</p><p className="text-xs text-gray-400">{r.organization}</p></div>
                                <div className="flex items-center gap-4">
                                    <span className={`px-2 py-1 text-xs font-bold rounded-full ${r.status === 'PENDING' ? 'bg-yellow-700 text-yellow-200' : 'bg-gray-600'}`}>{r.status}</span>
                                    <button onClick={() => onViewRequest(r)} className="text-sm text-sky-400 font-semibold">View</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const AnalyticsView: React.FC<{ jobs: Job[], quotes: Quote[], employees: Employee[], inventory: InventoryItem[], expenses: Expense[], companyDetails: CompanyDetails }> = (props) => {
    const { jobs, quotes, employees, companyDetails } = props;

    const kpis = useMemo(() => {
        const paidJobs = jobs.filter(j => j.paymentStatus === 'PAID');
        const revenue = paidJobs.reduce((sum, j) => sum + (j.totalCharged || 0), 0);
        const topEmployee = employees.map(emp => ({ name: emp.name, count: jobs.filter(j => j.employeeId === emp.id && j.status === 'COMPLETED').length })).sort((a,b) => b.count - a.count)[0];
        const quoteConversion = quotes.filter(q => q.status === 'ACCEPTED').length / quotes.filter(q => q.status === 'SENT' || q.status === 'ACCEPTED').length * 100;

        return {
            revenue: `${companyDetails.currencySymbol}${revenue.toFixed(0)}`,
            newJobs: jobs.length,
            quoteConversion: `${isNaN(quoteConversion) ? '0.0' : quoteConversion.toFixed(1)}%`,
            topEmployee: topEmployee?.name || 'N/A'
        };
    }, [jobs, quotes, employees, companyDetails]);

    const StatCard: React.FC<{ title: string, value: string, icon: React.ReactNode }> = ({ title, value, icon }) => (
        <div className="bg-gray-800 p-4 rounded-lg flex items-center gap-4">
            <div className="text-3xl">{icon}</div>
            <div>
                <p className="text-2xl font-bold">{value}</p>
                <p className="text-sm text-gray-400">{title}</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-6">
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard title="Total Revenue" value={kpis.revenue} icon={<RevenueIcon />} />
                <StatCard title="Total Jobs" value={String(kpis.newJobs)} icon={<JobsIcon />} />
                <StatCard title="Quote Conversion" value={kpis.quoteConversion} icon={<ConversionIcon />} />
                <StatCard title="Top Performer" value={kpis.topEmployee} icon={<PerformerIcon />} />
             </div>
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gray-800 p-4 rounded-lg min-h-[200px]"><h3 className="font-bold mb-2">Jobs by Status</h3>{/* Chart Placeholder */}</div>
                <div className="bg-gray-800 p-4 rounded-lg min-h-[200px]"><h3 className="font-bold mb-2">Revenue vs Profit</h3>{/* Chart Placeholder */}</div>
             </div>
        </div>
    );
};

const SystemGuideView: React.FC = () => {
    const GuideCard: React.FC<{ title: string, icon: React.ReactNode, children: React.ReactNode }> = ({ title, icon, children }) => (
        <div className="bg-gray-800 p-4 rounded-lg">
            <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl text-primary">{icon}</span>
                <h3 className="font-bold text-lg text-white">{title}</h3>
            </div>
            <div className="text-sm text-gray-300 space-y-2 pl-10">{children}</div>
        </div>
    );
    return (
        <div className="max-w-4xl mx-auto space-y-4">
            <h2 className="text-2xl font-bold text-white text-center">System Guide & Workflows</h2>
            <GuideCard title="The Job Lifecycle" icon={<LifecycleIcon />}>
                <p><strong>1. Inspection:</strong> Go to 'Inspections & Quotes' to create a new form for an on-site visit.</p>
                <p><strong>2. Quote:</strong> From a saved inspection, generate a client-facing quote, adjusting costs and scope.</p>
                <p><strong>3. Job:</strong> Once a quote is accepted, a job is created. Find it in the 'Jobs' tab to be scheduled.</p>
                <p><strong>4. Invoice & Payment:</strong> After a job is complete, generate an invoice and mark it as paid once payment is received.</p>
            </GuideCard>
            <GuideCard title="Website Content Management (CMS)" icon={<WebsiteIcon />}>
                <p>Use the 'Website' tab to control everything your customers see. Each sub-tab corresponds to a section on your homepage. Make changes, then hit 'Save Changes' to update your live site.</p>
            </GuideCard>
            <GuideCard title="Employee Permissions & Payroll" icon={<PermissionsIcon />}>
                <p>In the 'Employees' tab, use the 'Permissions' view to control exactly what each staff member can see and do. Use the 'Finance' tab's Payroll section to generate monthly payslips.</p>
            </GuideCard>
             <GuideCard title="QR Code System" icon={<QrCodeIcon />}>
                <p>Print QR codes for job checkpoints from the quote/inspection view or the printable job card. This allows technicians to easily verify locations on-site using their dashboard scanner.</p>
            </GuideCard>
        </div>
    );
};

export default AdminDashboard;