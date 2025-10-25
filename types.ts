// Fix: Create type definitions to resolve module not found errors.
export enum UserRole {
  UNKNOWN = 'UNKNOWN',
  ADMIN = 'ADMIN',
  EMPLOYEE = 'EMPLOYEE',
}

export enum JobStatus {
  DRAFT = 'DRAFT',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  INVOICED = 'INVOICED',
}

export enum QuoteStatus {
  DRAFT = 'DRAFT', // This will now represent an "Onsite Inspection"
  SENT = 'SENT',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

export enum JobStepAction {
  VERIFY_CODE = 'VERIFY_CODE',
  UPLOAD_IMAGE = 'UPLOAD_IMAGE',
  DATA_ENTRY = 'DATA_ENTRY',
  TEXT = 'TEXT',
}

export enum PaymentStatus {
  UNPAID = 'UNPAID',
  PAID = 'PAID',
}

// New enum for granular employee permissions
export enum EmployeePermission {
  CREATE_INSPECTION_FORM = 'CREATE_INSPECTION_FORM',
  MANAGE_JOBS = 'MANAGE_JOBS',
  MANAGE_QUOTES = 'MANAGE_QUOTES',
  MANAGE_CLIENTS = 'MANAGE_CLIENTS',
  MANAGE_TEMPLATES = 'MANAGE_TEMPLATES',
  MANAGE_EMPLOYEES = 'MANAGE_EMPLOYEES',
  MANAGE_INVENTORY = 'MANAGE_INVENTORY',
  MANAGE_WEBSITE_CONTENT = 'MANAGE_WEBSITE_CONTENT',
  MANAGE_FINANCES = 'MANAGE_FINANCES',
  MANAGE_SPONSORSHIPS = 'MANAGE_SPONSORSHIPS',
  VIEW_ANALYTICS = 'VIEW_ANALYTICS',
  MANAGE_PERMISSIONS = 'MANAGE_PERMISSIONS',
  VIEW_ACTIVITY_LOG = 'VIEW_ACTIVITY_LOG',
  VIEW_EARNINGS = 'VIEW_EARNINGS',
}

// New interface for user activity auditing
export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userAvatarUrl?: string;
  timestamp: number;
  action: string; // e.g., 'UPDATE_JOB_STATUS'
  description: string; // e.g., 'Updated Job #job2 to COMPLETED'
}

export interface Client {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    companyName?: string;
    vatNumber?: string;
    registrationNumber?: string;
    createdAt: number;
    broughtInByEmployeeId?: string;
}


export interface Checkpoint {
  id: string;
  stepId: string;
  timestamp: number;
  note: string;
}

export interface JobStep {
  id: string;
  title: string;
  instructions: string[];
  action: JobStepAction;
  checkpointCode?: string;
  qrCodeUrl?: string; // Data URL for the generated QR code
  location?: string;
  cost?: number; // VAT Inclusive
  linkedInventory?: {
      inventoryItemId: string;
      name: string;
      quantity: number;
  }[];
}

export interface Job {
  id: string;
  clientId: string;
  pestType: string;
  clientName: string;
  clientEmail: string;
  clientAddress?: string;
  clientPhone?: string;
  companyName?: string;
  scheduledAt: number;
  status: JobStatus;
  checkpoints?: Checkpoint[];
  jobPlan?: JobStep[];
  inventoryItems?: JobInventoryItem[];
  employeeId?: string;
  employeeName?: string;
  startedAt?: number;
  completedAt?: number;
  rating?: number; // 1-5 stars
  clientFeedback?: string;
  paymentStatus: PaymentStatus;
  paymentMethod?: 'CASH' | 'CARD' | 'EFT';
  totalCharged?: number; // VAT Inclusive
  // New Payroll/Commission Fields
  employeeCommissionPercentage?: number; 
  createdByEmployeeId?: string;
  // New Invoice/Reminder Fields
  invoiceId?: string;
  nextServiceDate?: number;
}

export interface Quote {
  id:string;
  clientId: string;
  quoteNumber: string; // Will start with FORM- for inspections, Q- for quotes
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientAddress: string;
  companyName?: string;
  vatNumber?: string;
  registrationNumber?: string;
  createdAt: number;
  status: QuoteStatus;
  jobPlan: JobStep[];
  quotedItems: QuotedInventoryItem[];
  reportIntro?: string; // What will be done and why
  notes?: string; // For terms, conditions, or internal notes
  // New Payroll/Commission Fields
  employeeId?: string;
  employeeCommissionPercentage?: number;
  createdByEmployeeId?: string;
}

export interface Invoice {
    id: string;
    invoiceNumber: string;
    jobId: string;
    clientId: string;
    issuedAt: number;
    dueDate: number;
    serviceItems: {
        id: string;
        description: string;
        amount: number;
    }[];
    materialItems: QuotedInventoryItem[];
    subtotal: number;
    vatAmount: number;
    total: number;
    paymentStatus: PaymentStatus;
    reportSummary?: string; // What was done and why
    nextServiceDate?: number;
    notes?: string;
}

export interface JobTemplate {
  id: string;
  name: string;
  category: string;
  steps: JobStep[];
}

export interface Employee {
    id: string;
    name: string;
    email: string;
    avatarUrl: string;
    // New login & identification fields
    username: string;
    pin: string; // 4-digit PIN
    employeeCode: string; // e.g., "001", "002"
    phone?: string;
    specializations?: string[];
    status: 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED';
    emergencyContact?: {
        name: string;
        phone: string;
    };
    idNumber?: string;
    address?: string;
    jobTitle?: string;
    // New permissions field
    permissions: EmployeePermission[];
    // New Payroll Fields
    salaryType?: 'MONTHLY' | 'HOURLY';
    salaryAmount?: number;
    taxNumber?: string;
    uifContribution?: boolean;
    commissionPercentage?: number;
}

export interface SocialLink {
  id: string;
  name: string;
  url: string;
  iconUrl: string;
}

export interface CustomFormField {
    id: string;
    label: string;
    type: 'text' | 'textarea' | 'select' | 'date' | 'email' | 'tel';
    // Storing options as a comma-separated string for simplicity in the UI
    options?: string; 
    required: boolean;
}


export interface CompanyDetails {
  companyName: string;
  logoUrl: string;
  address: string;
  phone: string;
  email: string;
  currencySymbol: string;
  vatRate: number;
  vatNumber?: string;
  sponsorshipsEnabled: boolean;
  // Hero Section
  heroImageUrls: string[];
  heroTitle: string;
  heroSubtitle: string;
  heroCtaPrimary: string;
  heroCtaSecondary: string;
  // Story Section
  storyImageUrl: string;
  storyTitle: string;
  storyContent: string;
  // Services Section
  servicesTitle: string;
  servicesSubtitle: string;
  // Showcase Section
  showcaseTitle: string;
  // Booking Section
  bookingTitle: string;
  bookingSubtitle: string;
  bookingFormFields: CustomFormField[];
  // Footer Section
  socials: SocialLink[];
  footerCopyrightText: string;
  // New Payroll/Payslip Settings
  companyRegistrationNumber?: string;
  companyPayeNumber?: string;
  companyUifNumber?: string;
  payrollSettings: {
    uifRateEmployee: number;
    uifRateCompany: number;
    uifCeiling: number; // The earnings ceiling for UIF contributions
    simplePayeRate: number; // Simplified PAYE rate for demonstration
    payslipFooterNote?: string;
  };
  bankingDetails: {
    accountHolder: string;
    bankName: string;
    accountNumber: string;
    branchCode: string;
    referenceInstructions?: string;
  };
}

export interface Feature {
  id: string;
  name: string;
  iconUrl: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  features: string[];
}

export interface ShowcaseItem {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  color: string;
  imageUrls: string[];
  videoUrl: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
}

export interface InventoryPurchase {
  date: number;
  quantity: number;
  // The total cost for the quantity purchased, VAT inclusive
  totalCost: number; 
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  description: string;
  sku: string;
  unitOfMeasure: 'units' | 'ml' | 'l' | 'g' | 'kg';
  unitSize: string;
  quantityInStock: number;
  reorderLevel: number;
  supplierId: string;
  // Weighted average cost price, VAT inclusive
  costPrice: number; 
  // VAT inclusive selling price
  sellingPrice: number;
  markup?: number;
  storageLocation: string;
  expiryDate?: number;
  safetyNotes?: string;
  purchaseHistory?: InventoryPurchase[];
  mixRatio?: string;
  diluent?: string;
}

export interface QuotedInventoryItem {
  inventoryItemId: string;
  name: string;
  quantity: number;
  unitOfMeasure: InventoryItem['unitOfMeasure'];
  unitSize: string;
  costPrice: number; // VAT Inclusive
  sellingPrice: number; // VAT Inclusive
}

export interface JobInventoryItem {
  inventoryItemId: string;
  name: string;
  plannedQuantity: number;
  actualQuantity?: number;
  unitOfMeasure: InventoryItem['unitOfMeasure'];
  unitSize: string;
  costPrice: number; // VAT Inclusive
  sellingPrice: number; // VAT Inclusive
  costPriceSnapshot?: number; 
}

export interface Expense {
    id: string;
    description: string;
    category: 'SUPPLIES' | 'MARKETING' | 'FUEL' | 'SALARIES' | 'RENT' | 'OTHER';
    amount: number; // VAT Inclusive
    date: number;
    supplierId?: string;
    paymentMethod: 'CASH' | 'CARD' | 'EFT';
    receiptUrl?: string;
}

export interface Sponsorship {
  id: string;
  title: string;
  organization: string;
  description: string;
  coverImageUrl: string;
  imageUrls: string[]; // This will be the gallery
  videoUrl?: string;   // This will be the video for section 3
  section1Text?: string;
  section1ImageUrl?: string;
  section2Text?: string;
  section2ImageUrl?: string;
}


export interface SponsorshipRequest {
  id: string;
  fullName: string;
  organization: string;
  requestTitle: string;
  description: string;
  pdfUrl?: string;
  email: string;
  phone: string;
  address: string;
  imageUrls: string[];
  videoUrl?: string;
  createdAt: number;
  status: 'PENDING' | 'REVIEWED' | 'APPROVED' | 'REJECTED';
}

// New Payroll Types
export interface Payslip {
    id: string;
    employeeId: string;
    payPeriod: string; // e.g., "August 2024"
    generatedAt: number;
    // Earnings
    grossSalary: number;
    commissionEarned: number;
    totalEarnings: number;
    // Deductions
    deductions: {
        paye: number;
        uif: number;
        other: { description: string, amount: number }[];
    };
    totalDeductions: number;
    // Final
    netPay: number;
    // Snapshots for record keeping
    companyDetailsSnapshot: {
        companyName: string;
        logoUrl: string;
        address: string;
        companyRegistrationNumber?: string;
        companyPayeNumber?: string;
        companyUifNumber?: string;
    };
    employeeDetailsSnapshot: {
        name: string;
        idNumber?: string;
        jobTitle?: string;
        taxNumber?: string;
    };
}


// ---- Marketing Types (can be removed if not used) ----

export interface AdPlatform {
  id: string;
  name: string;
}

export interface Campaign {
  id: string;
  name: string;
  platformId: string;
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED';
  budget: number;
  spend: number;
  clicks: number;
  conversions: number;
  startDate: number;
  endDate: number;
}

export interface BlogPost {
  id: string;
  title: string;
  author: string;
  content: string;
  featuredImageUrl?: string;
  createdAt: number;
}