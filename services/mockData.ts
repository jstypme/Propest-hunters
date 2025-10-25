import { CompanyDetails, Service, Job, JobStatus, JobStepAction, ShowcaseItem, Quote, QuoteStatus, JobTemplate, Employee, Feature, SocialLink, Supplier, InventoryItem, PaymentStatus, Expense, JobInventoryItem, Sponsorship, SponsorshipRequest, JobStep, Client, Invoice, EmployeePermission, ActivityLog, Payslip } from '../types';

export const mockCompanyDetails: CompanyDetails = {
  companyName: "Pro Pest Hunters",
  logoUrl: "https://i.imgur.com/R3x3f3b.png",
  heroImageUrls: [
      "https://images.unsplash.com/photo-1521790797524-1248c89c6d36?q=80&w=2070",
      "https://images.unsplash.com/photo-1574132494883-7d721399c7b95?q=80&w=2070",
      "https://images.unsplash.com/photo-1588821321524-8a4b4f0393c8?q=80&w=2070"
  ],
  heroTitle: "Protecting Your Peace of Mind.",
  heroSubtitle: "Pro Pest Hunters: Your trusted, local experts in comprehensive pest control solutions.",
  heroCtaPrimary: "Book a Quote Request",
  heroCtaSecondary: "Book Service Now",
  storyImageUrl: "https://images.unsplash.com/photo-1556742059-e970b8a3455d?q=80&w=800",
  storyTitle: "Our Family's Commitment to Yours",
  storyContent: "Founded by our family, Pro Pest Hunters has been protecting homes and businesses for over a decade. We're a family-owned business built on trust, integrity, and a deep commitment to our community. We treat every property like it's our own, ensuring your peace of mind.",
  servicesTitle: "Our Expertise",
  servicesSubtitle: "We offer a complete range of services to tackle any pest problem, big or small.",
  showcaseTitle: "Explore Our Work",
  bookingTitle: "Ready to Reclaim Your Space?",
  bookingSubtitle: "Get a free, no-obligation quote from our certified experts. We'll assess your situation and provide a tailored plan to effectively and safely remove pests.",
  bookingFormFields: [
      { id: 'field-name', label: 'Full Name', type: 'text', options: '', required: true },
      { id: 'field-company', label: 'Company Name (Optional)', type: 'text', options: '', required: false },
      { id: 'field-email', label: 'Email Address', type: 'email', options: '', required: true },
      { id: 'field-phone', label: 'Phone Number', type: 'tel', options: '', required: true },
      { id: 'field-address', label: 'Full Address', type: 'text', options: '', required: true },
      { id: 'field-description', label: 'Description of Pest Problem', type: 'textarea', options: '', required: true },
  ],
  address: "123 Pest Free Lane, Bugsville, 12345",
  phone: "555-123-4567",
  email: "contact@propesthunters.com",
  currencySymbol: "R",
  vatRate: 15,
  vatNumber: "4123456789",
  sponsorshipsEnabled: true,
  socials: [
    { id: 'soc1', name: 'Facebook', url: 'https://facebook.com', iconUrl: 'https://img.icons8.com/fluent/48/000000/facebook-new.png' },
    { id: 'soc2', name: 'Twitter', url: 'https://twitter.com', iconUrl: 'https://img.icons8.com/fluent/48/000000/twitter.png' }
  ],
  footerCopyrightText: "Pro Pest Hunters. All Rights Reserved.",
  companyRegistrationNumber: "2024/123456/07",
  companyPayeNumber: "7123456789",
  companyUifNumber: "1234567/8",
  payrollSettings: {
    uifRateEmployee: 1.0, // 1%
    uifRateCompany: 1.0, // 1%
    uifCeiling: 17712.00, // Monthly ceiling as of 2024
    simplePayeRate: 25.0, // A simplified flat rate for PAYE calculation
    payslipFooterNote: "This payslip is computer-generated and requires no signature."
  },
  bankingDetails: {
    accountHolder: "Pro Pest Hunters (Pty) Ltd",
    bankName: "First National Bank",
    accountNumber: "62812345678",
    branchCode: "250655",
    referenceInstructions: "Please use Quote/Invoice # as reference.",
  }
};

export const mockClients: Client[] = [
    { id: 'client-1', name: 'Alice Johnson', email: 'alice@example.com', phone: '555-123-7890', address: '123 Maple St, Bugsville', createdAt: Date.now() - 86400000 * 10, companyName: 'Alice\'s Eatery', vatNumber: '4123456789', registrationNumber: '2020/123456/07', broughtInByEmployeeId: 'emp-2' },
    { id: 'client-2', name: 'Bob Williams', email: 'bob@example.com', phone: '555-987-6543', address: '456 Oak Ave, Bugsville', createdAt: Date.now() - 86400000 * 5 },
    { id: 'client-3', name: 'Charlie Brown', email: 'charlie@example.com', phone: '555-456-1234', address: '789 Pine Ln, Bugsville', createdAt: Date.now() - 86400000 * 3, companyName: 'Good Grief Graphics', vatNumber: '4987654321' },
    { id: 'client-4', name: 'David Miller', email: 'david@example.com', phone: '555-555-5555', address: '123 Main St', createdAt: Date.now() - 86400000 * 3 },
    { id: 'client-5', name: 'Emily Clark', email: 'emily@example.com', phone: '555-555-5556', address: '456 Oak Ave', createdAt: Date.now() - 86400000 },
    { id: 'client-6', name: 'Frank\'s Fine Foods', email: 'frank@finefoods.com', phone: '555-666-7777', address: '101 Gourmet Plaza', createdAt: Date.now() - 86400000 * 20, companyName: 'Frank\'s Fine Foods', vatNumber: '4555666777' },
    { id: 'client-7', name: 'Grace Holloway', email: 'grace.h@webmail.com', phone: '555-888-9999', address: '222 Birchwood Estate', createdAt: Date.now() - 86400000 * 15 },
];

export const mockFeatures: Feature[] = [
    { id: 'feat1', name: 'Certified & Registered', iconUrl: 'https://img.icons8.com/ios/50/4A7C59/verified-account.png' },
    { id: 'feat2', name: 'Safe for Pets & Kids', iconUrl: 'https://img.icons8.com/ios/50/4A7C59/dog-heart.png' },
    { id: 'feat3', name: '24/7 Emergency Response', iconUrl: 'https://img.icons8.com/ios/50/4A7C59/24-hour-support.png' },
    { id: 'feat4', name: 'Locally Based Experts', iconUrl: 'https://img.icons8.com/ios/50/4A7C59/map-marker.png' },
];

export const mockEmployees: Employee[] = [
    { 
        id: 'emp-1', 
        name: 'John Davis', 
        email: 'john.davis@example.com', 
        avatarUrl: 'https://i.pravatar.cc/150?u=emp1',
        username: 'JDAVIS',
        pin: '1234',
        employeeCode: '001',
        phone: '555-111-2222',
        specializations: ['Termite Certified', 'Residential Specialist'],
        status: 'ACTIVE',
        emergencyContact: { name: 'Jane Davis', phone: '555-111-2223' },
        idNumber: '8501015000080',
        address: '42 Wallaby Way, Sydney',
        jobTitle: 'Senior Technician',
        permissions: [EmployeePermission.CREATE_INSPECTION_FORM, EmployeePermission.MANAGE_JOBS, EmployeePermission.VIEW_EARNINGS, EmployeePermission.MANAGE_CLIENTS, EmployeePermission.MANAGE_PERMISSIONS],
        salaryType: 'MONTHLY',
        salaryAmount: 35000,
        taxNumber: '1234567890',
        uifContribution: true,
        commissionPercentage: 5.0,
    },
    { 
        id: 'emp-2', 
        name: 'Maria Garcia', 
        email: 'maria.garcia@example.com', 
        avatarUrl: 'https://i.pravatar.cc/150?u=emp2',
        username: 'MGARCIA',
        pin: '5678',
        employeeCode: '002',
        phone: '555-333-4444',
        specializations: ['Rodent Control', 'Commercial Properties'],
        status: 'ACTIVE',
        emergencyContact: { name: 'Carlos Garcia', phone: '555-333-4445' },
        idNumber: '9003155001081',
        address: '10 Market Street, Johannesburg',
        jobTitle: 'Commercial Specialist',
        permissions: [EmployeePermission.MANAGE_JOBS, EmployeePermission.VIEW_EARNINGS],
        salaryType: 'MONTHLY',
        salaryAmount: 32000,
        taxNumber: '0987654321',
        uifContribution: true,
        commissionPercentage: 7.5,
    },
];

export const mockServices: Service[] = [
  { id: 'serv1', name: 'Rodent Control', description: 'Comprehensive solutions for rats and mice infestations in residential and commercial properties.', imageUrl: 'https://images.unsplash.com/photo-1599429948609-15e818a73a3f?q=80&w=800&auto=format&fit=crop', features: ['Inspection', 'Exclusion', 'Baiting & Trapping'] },
  { id: 'serv2', name: 'Ant Extermination', description: 'Effective treatments for all common ant species, ensuring they don\'t come back.', imageUrl: 'https://images.unsplash.com/photo-1622532722813-252b33947477?q=80&w=800&auto=format&fit=crop', features: ['Nest Location', 'Baiting Systems', 'Perimeter Spray'] },
  { id: 'serv3', name: 'Cockroach Removal', description: 'Fast and thorough cockroach removal services for a healthier environment.', imageUrl: 'https://images.unsplash.com/photo-1617257412625-9f43f07be58a?q=80&w=800&auto=format&fit=crop', features: ['Gel Baiting', 'Growth Regulators', 'Sanitation Advice'] },
  { id: 'serv4', name: 'Termite Treatment', description: 'Protect your biggest investment from wood-destroying termites.', imageUrl: 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?q=80&w=800&auto=format&fit=crop', features: ['Liquid Barriers', 'Bait Stations', 'Annual Inspections'] },
];

export const mockShowcaseItems: ShowcaseItem[] = [
  {
    id: 'show1',
    title: 'Restaurant Safety',
    subtitle: 'Commercial Kitchen',
    description: 'A full kitchen treatment for a local restaurant, ensuring health code compliance and a pest-free dining experience for patrons. We used a combination of gel baits and insect growth regulators for long-term control.',
    color: '#1E3A8A',
    imageUrls: ['https://i.imgur.com/3YQ5J0j.png'],
    videoUrl: ''
  },
  {
    id: 'show2',
    title: 'Home Protection',
    subtitle: 'Suburban Residence',
    description: 'A comprehensive pest barrier treatment for a family home, protecting against seasonal invaders like spiders and ants. Our pet-safe formulas provide peace of mind for the whole family.',
    color: '#991B1B',
    imageUrls: ['https://i.imgur.com/3YQ5J0j.png'],
    videoUrl: ''
  },
];

export const mockSponsorships: Sponsorship[] = [
  {
    id: 'spon1',
    title: 'Local Youth Soccer League',
    organization: 'Bugsville United FC',
    description: 'We are proud sponsors of the Bugsville United FC, supporting local youth sports and community engagement. Go Scorpions!',
    coverImageUrl: 'https://images.unsplash.com/photo-1551958214-2d5e23a3c26c?q=80&w=800&auto=format&fit=crop',
    imageUrls: [
        'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=800',
        'https://images.unsplash.com/photo-1553778263-73a83bab9b0c?q=80&w=800',
        'https://images.unsplash.com/photo-1628891884335-f4e938912543?q=80&w=800'
    ],
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    section1Text: "Kicking off a great season! We believe in the power of sports to bring communities together. That's why we're thrilled to support the young athletes of Bugsville United, providing them with the resources they need to succeed on and off the field.",
    section1ImageUrl: "https://images.unsplash.com/photo-1521422421338-348d42397db1?q=80&w=800",
    section2Text: "From new jerseys to equipment upgrades, our sponsorship helps ensure that every child has the opportunity to play, learn, and grow. We're committed to investing in the next generation and fostering a healthy, active lifestyle for all.",
    section2ImageUrl: "https://images.unsplash.com/photo-1593341642344-93796d1490ca?q=80&w=800"
  }
];

export const mockSponsorshipRequests: SponsorshipRequest[] = [
  {
    id: 'req1',
    fullName: 'Jane Smith',
    organization: 'Community Garden Project',
    requestTitle: 'Annual Spring Planting Event',
    description: 'We are seeking sponsors for our annual spring planting event. Funds will be used to purchase soil, seeds, and tools for community members.',
    email: 'jane.smith@communitygarden.com',
    phone: '555-987-6543',
    address: '456 Garden Way, Bugsville',
    imageUrls: [],
    createdAt: Date.now() - 86400000 * 5, // 5 days ago
    status: 'PENDING',
  },
  {
    id: 'req2',
    fullName: 'Mike Lee',
    organization: 'Bugsville Annual Fair',
    requestTitle: 'Main Stage Sponsor',
    description: 'We are looking for a main stage sponsor for this year\'s annual fair, which attracts over 5,000 visitors. Great exposure opportunity.',
    email: 'mike.lee@bugsvillefair.com',
    phone: '555-111-2222',
    address: '1 Fairground Rd, Bugsville',
    imageUrls: [],
    createdAt: Date.now() - 86400000 * 2, // 2 days ago
    status: 'APPROVED',
  },
];

export const mockSuppliers: Supplier[] = [
  { id: 'sup1', name: 'PestChem Inc.', email: 'sales@pestchem.com', phone: '555-CHEM-INC' },
  { id: 'sup2', name: 'TrapMasters Co.', email: 'orders@trapmasters.com', phone: '555-TRAP-CO' },
];

export const mockInventoryCategories: string[] = ['Insecticide-Liquid', 'Insecticide-Gel', 'Insecticide-Dust', 'Rodenticide', 'Traps', 'Safety Gear', 'General'];

export const mockInventoryItems: InventoryItem[] = [
  // Insecticides
  { id: 'inv1', name: 'MaxForce Gel Bait', category: 'Insecticide-Gel', description: 'High-performance cockroach gel bait.', sku: 'MFG-001', unitOfMeasure: 'units', unitSize: '30g Tube', quantityInStock: 50, reorderLevel: 10, supplierId: 'sup1', costPrice: 150, sellingPrice: 350, storageLocation: 'Shelf A1', purchaseHistory: [] },
  { id: 'inv3', name: 'Phantom Termiticide', category: 'Insecticide-Liquid', description: 'Non-repellent termiticide concentrate.', sku: 'PTC-2.5L', unitOfMeasure: 'l', unitSize: '2.5L Bottle', quantityInStock: 10.0, reorderLevel: 2.5, supplierId: 'sup1', costPrice: 2500, sellingPrice: 5000, storageLocation: 'Shelf A2', purchaseHistory: [] },
  { id: 'inv4', name: 'Cypermethrin 25EC', category: 'Insecticide-Liquid', description: 'General purpose insecticide concentrate.', sku: 'CYP-1L', unitOfMeasure: 'l', unitSize: '1L Bottle', quantityInStock: 5.5, reorderLevel: 2, supplierId: 'sup1', costPrice: 450, sellingPrice: 900, storageLocation: 'Shelf A3' },
  { id: 'inv5', name: 'Delta Dust', category: 'Insecticide-Dust', description: 'Waterproof insecticidal dust for voids and cracks.', sku: 'DD-500G', unitOfMeasure: 'g', unitSize: '500g Bottle', quantityInStock: 2500, reorderLevel: 1000, supplierId: 'sup1', costPrice: 300, sellingPrice: 650, storageLocation: 'Shelf A4' },
  { id: 'inv6', name: 'Advion Ant Gel', category: 'Insecticide-Gel', description: 'High-attractant ant gel bait.', sku: 'AAG-001', unitOfMeasure: 'units', unitSize: '4x30g Tubes', quantityInStock: 32, reorderLevel: 10, supplierId: 'sup1', costPrice: 400, sellingPrice: 800, storageLocation: 'Shelf A1' },

  // Rodenticides
  { id: 'inv2', name: 'Contrac Blox', category: 'Rodenticide', description: 'All-weather rodenticide blocks.', sku: 'CB-4KG', unitOfMeasure: 'kg', unitSize: '4kg Tub', quantityInStock: 20, reorderLevel: 5, supplierId: 'sup1', costPrice: 800, sellingPrice: 1500, storageLocation: 'Shelf B2', purchaseHistory: [] },
  { id: 'inv7', name: 'Talon Pellets', category: 'Rodenticide', description: 'Loose grain pellets for rodent control.', sku: 'TP-2KG', unitOfMeasure: 'kg', unitSize: '2kg Bag', quantityInStock: 8.5, reorderLevel: 4, supplierId: 'sup1', costPrice: 350, sellingPrice: 700, storageLocation: 'Shelf B3' },
  
  // Traps
  { id: 'inv8', name: 'Rat Snap Trap', category: 'Traps', description: 'Heavy-duty plastic snap trap for rats.', sku: 'RST-01', unitOfMeasure: 'units', unitSize: '1 Unit', quantityInStock: 100, reorderLevel: 25, supplierId: 'sup2', costPrice: 25, sellingPrice: 60, storageLocation: 'Bin C1' },
  { id: 'inv9', name: 'Mouse Glue Board', category: 'Traps', description: 'Disposable glue board for mice.', sku: 'MGB-72', unitOfMeasure: 'units', unitSize: 'Box of 72', quantityInStock: 5, reorderLevel: 2, supplierId: 'sup2', costPrice: 250, sellingPrice: 500, storageLocation: 'Bin C2' },
  { id: 'inv10', name: 'Tamper-Resistant Rat Bait Station', category: 'Traps', description: 'Lockable bait station for exterior use.', sku: 'TRBS-01', unitOfMeasure: 'units', unitSize: '1 Unit', quantityInStock: 45, reorderLevel: 15, supplierId: 'sup2', costPrice: 80, sellingPrice: 200, storageLocation: 'Bin C3' },
  { id: 'inv11', name: 'Cockroach Sticky Trap', category: 'Traps', description: 'Monitors with pheromone attractant.', sku: 'CST-100', unitOfMeasure: 'units', unitSize: 'Pack of 100', quantityInStock: 3, reorderLevel: 1, supplierId: 'sup2', costPrice: 300, sellingPrice: 600, storageLocation: 'Bin C2' },

  // Safety Gear
  { id: 'inv12', name: 'Nitrile Gloves', category: 'Safety Gear', description: 'Disposable nitrile gloves.', sku: 'NG-100', unitOfMeasure: 'units', unitSize: 'Box of 100', quantityInStock: 15, reorderLevel: 5, supplierId: 'sup2', costPrice: 90, sellingPrice: 150, storageLocation: 'Cabinet S1' },
  { id: 'inv13', name: 'Half-Mask Respirator', category: 'Safety Gear', description: 'Reusable respirator for dusts and mists.', sku: 'HMR-01', unitOfMeasure: 'units', unitSize: '1 Unit', quantityInStock: 8, reorderLevel: 3, supplierId: 'sup2', costPrice: 350, sellingPrice: 600, storageLocation: 'Cabinet S1' },
  { id: 'inv14', name: 'P2 Filter Cartridge', category: 'Safety Gear', description: 'Replacement filters for half-mask respirator.', sku: 'P2F-02', unitOfMeasure: 'units', unitSize: 'Pair of 2', quantityInStock: 20, reorderLevel: 10, supplierId: 'sup2', costPrice: 120, sellingPrice: 250, storageLocation: 'Cabinet S1' },
  { id: 'inv15', name: 'Disposable Coveralls', category: 'Safety Gear', description: 'Lightweight disposable coveralls.', sku: 'DC-XL', unitOfMeasure: 'units', unitSize: '1 Unit', quantityInStock: 50, reorderLevel: 20, supplierId: 'sup2', costPrice: 40, sellingPrice: 80, storageLocation: 'Cabinet S2' },

  // General
  { id: 'inv16', name: 'B&G Sprayer 1 Gallon', category: 'General', description: 'Professional pest control sprayer.', sku: 'BGS-1G', unitOfMeasure: 'units', unitSize: '1 Unit', quantityInStock: 4, reorderLevel: 1, supplierId: 'sup2', costPrice: 2800, sellingPrice: 4500, storageLocation: 'Vehicle' },
  { id: 'inv17', name: 'Sprayer Service Kit', category: 'General', description: 'Repair kit for B&G Sprayers.', sku: 'SSK-01', unitOfMeasure: 'units', unitSize: '1 Kit', quantityInStock: 6, reorderLevel: 2, supplierId: 'sup2', costPrice: 400, sellingPrice: 800, storageLocation: 'Workshop' },
  { id: 'inv18', name: 'Bird Spikes', category: 'General', description: 'Stainless steel bird spikes.', sku: 'BS-10M', unitOfMeasure: 'units', unitSize: '10m Box', quantityInStock: 5, reorderLevel: 2, supplierId: 'sup2', costPrice: 600, sellingPrice: 1200, storageLocation: 'Warehouse' },
  { id: 'inv19', name: 'Pyrethrin Aerosol', category: 'Insecticide-Liquid', description: 'Flushing agent and contact spray.', sku: 'PA-500ML', unitOfMeasure: 'ml', unitSize: '500ml Can', quantityInStock: 24000, reorderLevel: 12000, supplierId: 'sup1', costPrice: 95, sellingPrice: 200, storageLocation: 'Shelf A5' },
  { id: 'inv20', name: 'Boric Acid Powder', category: 'Insecticide-Dust', description: 'General purpose insecticidal powder.', sku: 'BAP-1KG', unitOfMeasure: 'kg', unitSize: '1kg Tub', quantityInStock: 3.2, reorderLevel: 1, supplierId: 'sup1', costPrice: 120, sellingPrice: 250, storageLocation: 'Shelf A4' },
];

const mockJobPlan_CommercialKitchen: JobStep[] = [
    { id: 'step-ck1', title: 'Initial Inspection & Monitoring', instructions: ['Inspect kitchen for activity signs (droppings, egg cases).', 'Place sticky trap monitors under sinks and equipment.'], action: JobStepAction.TEXT, cost: 350.00, location: 'Kitchen Area' },
    { id: 'step-ck2', title: 'Gel Bait Application', instructions: ['Apply MaxForce Gel in cracks, crevices, and behind equipment.', 'Focus on warm, dark areas like motor housings.'], action: JobStepAction.VERIFY_CODE, checkpointCode: 'KITCH-GEL', cost: 450.00, location: 'Food Prep & Cooking Line', linkedInventory: [{ inventoryItemId: 'inv1', name: 'MaxForce Gel Bait', quantity: 2 }] },
    { id: 'step-ck3', title: 'Insect Growth Regulator (IGR) Misting', instructions: ['Apply IGR mist into voids and drains to disrupt breeding cycle.'], action: JobStepAction.TEXT, cost: 300.00, location: 'Drains & Voids' },
    { id: 'step-ck4', title: 'Dust Application in Voids', instructions: ['Apply Delta Dust in electrical outlets and wall voids.'], action: JobStepAction.DATA_ENTRY, cost: 250.00, location: 'Wall Voids', linkedInventory: [{ inventoryItemId: 'inv5', name: 'Delta Dust', quantity: 0.2 }] },
];

const mockJobPlan_TermiteTreatment: JobStep[] = [
    { id: 'step-tt1', title: 'Trenching and Drilling', instructions: ['Dig a 6x6 inch trench around the foundation.', 'Drill into concrete slabs (patios, garages) every 12 inches.'], action: JobStepAction.TEXT, cost: 2500.00, location: 'Exterior Perimeter' },
    { id: 'step-tt2', title: 'Termiticide Application', instructions: ['Apply Phantom Termiticide to trenches and drill holes at the specified rate.', 'Ensure even distribution for a complete barrier.'], action: JobStepAction.VERIFY_CODE, checkpointCode: 'CHEM-APP', cost: 1500.00, location: 'Perimeter', linkedInventory: [{ inventoryItemId: 'inv3', name: 'Phantom Termiticide', quantity: 2.5 }] },
    { id: 'step-tt3', title: 'Backfilling and Patching', instructions: ['Backfill trenches with the removed soil.', 'Patch drill holes in concrete with appropriate sealant.'], action: JobStepAction.TEXT, cost: 500.00, location: 'Exterior Perimeter' }
];

// FIX: Hoisted mockJobTemplates definition before its usage in mockQuotes to resolve "used before declaration" error.
export const mockJobTemplates: JobTemplate[] = [
  { 
    id: 'template-roach-1', 
    name: 'Residential Roach Inspection', 
    category: 'Cockroach', 
    steps: [
      { id: 'step-r1', title: 'Exterior Perimeter Check', instructions: ['Inspect foundation for cracks and entry points.', 'Check for water sources (leaky taps, pooling water).', 'Note any harborage areas (wood piles, debris).'], action: JobStepAction.TEXT, cost: 250, location: 'Exterior' },
      { id: 'step-r2', title: 'Kitchen Inspection & Treatment', instructions: ['Inspect under sink and behind appliances (fridge, dishwasher).', 'Check inside cabinets and pantry for signs of activity.', 'Apply gel bait in cracks and crevices away from food prep areas.', 'Place sticky trap monitors under sink and fridge.'], action: JobStepAction.VERIFY_CODE, cost: 400, location: 'Kitchen', checkpointCode: 'KITCH-01', linkedInventory: [{ inventoryItemId: 'inv1', name: 'MaxForce Gel Bait', quantity: 0.5 }, { inventoryItemId: 'inv11', name: 'Cockroach Sticky Trap', quantity: 2 }] },
      { id: 'step-r3', title: 'Bathroom Inspection & Treatment', instructions: ['Inspect under sink and behind toilet.', 'Check vanity and medicine cabinet.', 'Apply small amounts of gel bait in pipe penetrations.'], action: JobStepAction.DATA_ENTRY, cost: 200, location: 'Bathrooms' },
      { id: 'step-r4', title: 'Client Debrief', instructions: ['Explain findings to the client.', 'Provide sanitation recommendations.', 'Schedule follow-up appointment if necessary.'], action: JobStepAction.TEXT, cost: 0, location: 'Client Facing' },
    ] 
  },
  { 
    id: 'template-rodent-1', 
    name: 'Commercial Rodent Assessment', 
    category: 'Rodent', 
    steps: [
      { id: 'step-m1', title: 'Exterior Site Survey', instructions: ['Walk the full perimeter, noting potential entry points (gaps under doors, pipe penetrations).', 'Identify and map existing bait stations.', 'Check for rodent burrows or runways near the building.'], action: JobStepAction.TEXT, cost: 350, location: 'Building Exterior' },
      { id: 'step-m2', title: 'Warehouse/Storage Area Inspection', instructions: ['Inspect along walls for droppings or rub marks.', 'Check pallets and stored goods for signs of nesting or gnawing.', 'Note locations of high activity for trap/bait placement.'], action: JobStepAction.DATA_ENTRY, cost: 450, location: 'Warehouse/Storage' },
      { id: 'step-m3', title: 'Interior Trap Placement', instructions: ['Place snap traps along identified runways inside.', 'Place tamper-resistant bait stations on the exterior near entry points.'], action: JobStepAction.VERIFY_CODE, cost: 150, location: 'Interior & Exterior', checkpointCode: 'SETUP-RD', linkedInventory: [{ inventoryItemId: 'inv8', name: 'Rat Snap Trap', quantity: 10 }, { inventoryItemId: 'inv10', name: 'Tamper-Resistant Rat Bait Station', quantity: 5 }] },
    ] 
  },
  { 
    id: 'template-wdi-1', 
    name: 'Wood-Destroying Insect (WDI) Survey', 
    category: 'Termite', 
    steps: [
      { id: 'step-w1', title: 'Foundation & Exterior Walls', instructions: ['Visually inspect the entire foundation for mud tubes.', 'Probe any suspect wood trim or siding for damage.', 'Note any areas with wood-to-ground contact.'], action: JobStepAction.UPLOAD_IMAGE, cost: 0, location: 'Exterior Foundation' },
      { id: 'step-w2', title: 'Crawlspace/Basement Inspection', instructions: ['Inspect sill plates, floor joists, and support beams.', 'Look for mud tubes, damaged wood, and live insects.', 'Note any moisture issues or leaks.'], action: JobStepAction.UPLOAD_IMAGE, cost: 0, location: 'Sub-structure' },
      { id: 'step-w3', title: 'Attic Inspection', instructions: ['Inspect roof trusses and rafters for signs of damage.', 'Check for termite wings (evidence of swarmers).'], action: JobStepAction.UPLOAD_IMAGE, cost: 0, location: 'Attic' },
      { id: 'step-w4', title: 'Report Findings', instructions: ['Document all findings, including areas with no activity.', 'Take photos of any evidence found.', 'Prepare a detailed graph/map of the structure for the quote.'], action: JobStepAction.TEXT, cost: 0, location: 'Documentation' },
    ] 
  },
];

export const mockJobs: Job[] = [
  {
    id: 'job1', clientId: 'client-1', pestType: 'Rodent', clientName: 'Alice Johnson', clientEmail: 'alice@example.com',
    scheduledAt: Date.now() + 86400000, status: JobStatus.DRAFT, employeeId: 'emp-1', employeeName: 'John Davis',
    jobPlan: [], 
    inventoryItems: [
        { inventoryItemId: 'inv10', name: 'Tamper-Resistant Rat Bait Station', plannedQuantity: 5, unitOfMeasure: 'units', unitSize: '1 Unit', costPrice: 80, sellingPrice: 200 },
        { inventoryItemId: 'inv2', name: 'Contrac Blox', plannedQuantity: 0.5, unitOfMeasure: 'kg', unitSize: '4kg Tub', costPrice: 800, sellingPrice: 1500 }
    ],
    paymentStatus: PaymentStatus.UNPAID, totalCharged: 1750, employeeCommissionPercentage: 7.5,
  },
  {
    id: 'job2', clientId: 'client-2', pestType: 'Ants', clientName: 'Bob Williams', clientEmail: 'bob@example.com',
    scheduledAt: Date.now() - 86400000, status: JobStatus.IN_PROGRESS, employeeId: 'emp-2', employeeName: 'Maria Garcia',
    jobPlan: [{ id: 'stepA', title: 'Perimeter Spray', instructions: ['Apply insecticide spray around foundation.'], action: JobStepAction.TEXT, cost: 600 }],
    paymentStatus: PaymentStatus.UNPAID, totalCharged: 600, startedAt: Date.now() - 3600000, employeeCommissionPercentage: 12.5,
  },
  {
    id: 'job3', clientId: 'client-3', pestType: 'Cockroach', clientName: 'Charlie Brown', clientEmail: 'charlie@example.com',
    scheduledAt: Date.now() - 86400000 * 2, status: JobStatus.COMPLETED, employeeId: 'emp-1', employeeName: 'John Davis',
    jobPlan: [{ id: 'stepB', title: 'Gel Bait Application', instructions: ['Apply gel bait in kitchen and bathrooms.'], action: JobStepAction.TEXT, cost: 800 }],
    inventoryItems: [
        { inventoryItemId: 'inv1', name: 'MaxForce Gel Bait', plannedQuantity: 1, actualQuantity: 0.9, unitOfMeasure: 'units', unitSize: '30g Tube', costPrice: 150, sellingPrice: 350 }
    ],
    paymentStatus: PaymentStatus.PAID, totalCharged: 1150, startedAt: Date.now() - 86400000 * 2, completedAt: Date.now() - (86400000 * 2 - 7200000), paymentMethod: 'CARD', rating: 5, clientFeedback: 'Great job!', employeeCommissionPercentage: 15,
  },
  {
    id: 'job4', clientId: 'client-2', pestType: 'General Pest Control', clientName: 'Bob Williams', clientEmail: 'bob@example.com',
    scheduledAt: Date.now() + 86400000 * 3, status: JobStatus.DRAFT, employeeId: 'all', employeeName: 'All Employees',
    jobPlan: [{ id: 'stepC', title: 'Quarterly Maintenance Spray', instructions: ['Perform standard exterior and interior spray.'], action: JobStepAction.TEXT, cost: 950 }],
    paymentStatus: PaymentStatus.UNPAID, totalCharged: 950,
  },
  {
    id: 'job-franks-1', clientId: 'client-6', pestType: 'Commercial Cockroach Control', clientName: 'Frank\'s Fine Foods', clientEmail: 'frank@finefoods.com',
    scheduledAt: Date.now() + 86400000 * 5, status: JobStatus.DRAFT, employeeId: 'emp-2', employeeName: 'Maria Garcia',
    jobPlan: mockJobPlan_CommercialKitchen,
    inventoryItems: [
        { inventoryItemId: 'inv1', name: 'MaxForce Gel Bait', plannedQuantity: 2, unitOfMeasure: 'units', unitSize: '30g Tube', costPrice: 150, sellingPrice: 350 },
        { inventoryItemId: 'inv5', name: 'Delta Dust', plannedQuantity: 0.2, unitOfMeasure: 'kg', unitSize: '500g Bottle', costPrice: 300, sellingPrice: 650 },
    ],
    paymentStatus: PaymentStatus.UNPAID, totalCharged: 1350 + (2*350) + (0.2* (650/0.5))
  },
  {
    id: 'job-grace-1', clientId: 'client-7', pestType: 'Subterranean Termite Treatment', clientName: 'Grace Holloway', clientEmail: 'grace.h@webmail.com',
    scheduledAt: Date.now() - 86400000 * 1, status: JobStatus.COMPLETED, employeeId: 'emp-1', employeeName: 'John Davis',
    jobPlan: mockJobPlan_TermiteTreatment,
    inventoryItems: [
        { inventoryItemId: 'inv3', name: 'Phantom Termiticide', plannedQuantity: 2.5, actualQuantity: 2.5, unitOfMeasure: 'l', unitSize: '2.5L Bottle', costPrice: 2500, sellingPrice: 5000 }
    ],
    paymentStatus: PaymentStatus.UNPAID, totalCharged: 4500 + 5000, startedAt: Date.now() - 86400000, completedAt: Date.now() - (86400000 - 14400000)
  },
];

export const mockQuotes: Quote[] = [
  {
    id: 'quote1', clientId: 'client-4', quoteNumber: 'Q-2024-001', clientName: 'David Miller', clientEmail: 'david@example.com',
    clientPhone: '555-555-5555', clientAddress: '123 Main St', createdAt: Date.now() - 86400000 * 3,
    status: QuoteStatus.SENT, 
    jobPlan: [{ id: 'step-q1', title: 'General Pest Spray', instructions: ['Exterior and interior spray for common pests.'], action: JobStepAction.TEXT, cost: 850 }], 
    quotedItems: [], 
    notes: 'Quote valid for 30 days.', employeeId: 'emp-1', employeeCommissionPercentage: 10,
  },
  {
    id: 'quote2', clientId: 'client-5', quoteNumber: 'FORM-1234', clientName: 'Emily Clark', clientEmail: 'emily@example.com',
    clientPhone: '555-555-5556', clientAddress: '456 Oak Ave', createdAt: Date.now() - 86400000,
    status: QuoteStatus.DRAFT, jobPlan: [], quotedItems: [], notes: '',
  },
  {
    id: 'quote-franks-1', clientId: 'client-6', quoteNumber: 'FORM-5678', clientName: 'Frank\'s Fine Foods', clientEmail: 'frank@finefoods.com',
    clientPhone: '555-666-7777', clientAddress: '101 Gourmet Plaza', createdAt: Date.now() - 86400000 * 10,
    status: QuoteStatus.DRAFT,
    jobPlan: mockJobPlan_CommercialKitchen.map(s => ({...s, cost: 0})), // Inspection has no cost
    quotedItems: [],
    reportIntro: 'Initial inspection for German Cockroach activity in commercial kitchen. Found evidence of activity behind cooking line and under prep sinks. Recommend a full flush-out and treatment program.',
    notes: 'Technician: Maria Garcia'
  },
  {
    id: 'quote-franks-2', clientId: 'client-6', quoteNumber: 'Q-2024-002', clientName: 'Frank\'s Fine Foods', clientEmail: 'frank@finefoods.com',
    clientPhone: '555-666-7777', clientAddress: '101 Gourmet Plaza', createdAt: Date.now() - 86400000 * 8,
    status: QuoteStatus.ACCEPTED,
    jobPlan: mockJobPlan_CommercialKitchen,
    quotedItems: [
      { inventoryItemId: 'inv1', name: 'MaxForce Gel Bait', quantity: 2, unitOfMeasure: 'units', unitSize: '30g Tube', costPrice: 150, sellingPrice: 350 },
      { inventoryItemId: 'inv5', name: 'Delta Dust', quantity: 0.2, unitOfMeasure: 'kg', unitSize: '500g Bottle', costPrice: 300, sellingPrice: 650 },
    ],
    reportIntro: 'This quote outlines a comprehensive treatment plan for the German Cockroach infestation identified at your premises. The plan includes a multi-faceted approach for rapid knockdown and long-term control.',
    notes: 'Treatment includes a 30-day follow-up inspection.'
  },
  {
    id: 'quote-grace-1', clientId: 'client-7', quoteNumber: 'FORM-9101', clientName: 'Grace Holloway', clientEmail: 'grace.h@webmail.com',
    clientPhone: '555-888-9999', clientAddress: '222 Birchwood Estate', createdAt: Date.now() - 86400000 * 4,
    status: QuoteStatus.DRAFT,
    jobPlan: mockJobTemplates.find(t => t.id === 'template-wdi-1')!.steps,
    quotedItems: [],
    reportIntro: 'Full Wood-Destroying Insect (WDI) survey requested by homeowner. Checking for termites and other wood-boring insects.',
    notes: 'Technician: John Davis'
  },
];

export const mockInvoices: Invoice[] = [
    {
        id: 'inv-1',
        invoiceNumber: 'INV-001',
        jobId: 'job3',
        clientId: 'client-3',
        issuedAt: Date.now() - (86400000 * 2 - 7000000),
        dueDate: Date.now() - (86400000 * 2 - 7000000) + (86400000 * 7), // Due in 7 days
        serviceItems: [
            { id: 'li-1', description: 'Cockroach Gel Bait Application', amount: 800 }
        ],
        materialItems: [
            { inventoryItemId: 'inv1', name: 'MaxForce Gel Bait', quantity: 0.9, unitOfMeasure: 'units', unitSize: '30g Tube', costPrice: 150, sellingPrice: 350 }
        ],
        subtotal: 970.00,
        vatAmount: 145.50,
        total: 1115.50,
        paymentStatus: PaymentStatus.PAID,
    }
];

export const mockExpenses: Expense[] = [
  {
    id: 'exp1', description: 'Fuel for truck', category: 'FUEL', amount: 500, date: Date.now() - 86400000,
    paymentMethod: 'CARD'
  },
  {
    id: 'exp2', description: 'Contrac Blox Order', category: 'SUPPLIES', amount: 2400, date: Date.now() - 86400000 * 3,
    supplierId: 'sup1', paymentMethod: 'EFT'
  },
  {
    id: 'exp3', description: 'Office Rent - Aug', category: 'RENT', amount: 8500, date: Date.now() - 86400000 * 5,
    paymentMethod: 'EFT'
  },
  {
    id: 'exp4', description: 'Facebook Ad Campaign', category: 'MARKETING', amount: 1200, date: Date.now() - 86400000 * 10,
    paymentMethod: 'CARD'
  },
];

export const mockActivityLogs: ActivityLog[] = [
  {
    id: `log-${Date.now() - 10000}`,
    userId: 'emp-1',
    userName: 'John Davis',
    userAvatarUrl: 'https://i.pravatar.cc/150?u=emp1',
    timestamp: Date.now() - 3600000,
    action: 'COMPLETE_JOB',
    description: 'Completed job #job3 (Cockroach) for client Charlie Brown.'
  },
  {
    id: `log-${Date.now() - 20000}`,
    userId: 'admin',
    userName: 'Admin User',
    userAvatarUrl: 'https://i.pravatar.cc/150?u=admin',
    timestamp: Date.now() - 7200000,
    action: 'CREATE_QUOTE',
    description: 'Generated Quote #Q-2024-001 for client David Miller.'
  },
   {
    id: `log-${Date.now() - 30000}`,
    userId: 'emp-2',
    userName: 'Maria Garcia',
    userAvatarUrl: 'https://i.pravatar.cc/150?u=emp2',
    timestamp: Date.now() - 86400000,
    action: 'START_JOB',
    description: 'Started job #job2 (Ants) for client Bob Williams.'
  }
];

export const mockPayslips: Payslip[] = [
    {
        id: 'pay-emp1-aug24',
        employeeId: 'emp-1',
        payPeriod: 'August 2024',
        generatedAt: Date.now(),
        grossSalary: 35000.00,
        commissionEarned: 172.50, // 15% of job3 (1150)
        totalEarnings: 35172.50,
        deductions: {
            paye: 8793.13, // Simplified 25% of total
            uif: 177.12, // Capped at 1% of 17712
            other: []
        },
        totalDeductions: 8970.25,
        netPay: 26202.25,
        companyDetailsSnapshot: {
            companyName: mockCompanyDetails.companyName,
            logoUrl: mockCompanyDetails.logoUrl,
            address: mockCompanyDetails.address,
            companyPayeNumber: mockCompanyDetails.companyPayeNumber,
            companyRegistrationNumber: mockCompanyDetails.companyRegistrationNumber,
            companyUifNumber: mockCompanyDetails.companyUifNumber
        },
        employeeDetailsSnapshot: {
            name: 'John Davis',
            idNumber: '8501015000080',
            jobTitle: 'Senior Technician',
            taxNumber: '1234567890'
        }
    }
]
