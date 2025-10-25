import React, { useState, useEffect } from 'react';
import { UserRole, CompanyDetails, ShowcaseItem, Employee, Feature, Sponsorship, EmployeePermission } from './types';
import AdminDashboard from './components/AdminDashboard';
import EmployeeDashboard from './components/EmployeeDashboard';
import PublicView from './components/PublicView';
import Spinner from './components/Spinner';
import { Toaster } from 'react-hot-toast';
import { mockCompanyDetails, mockShowcaseItems, mockEmployees, mockFeatures, mockSponsorships } from './services/mockData';
import { toast } from 'react-hot-toast';

const App: React.FC = () => {
  const [role, setRole] = useState<UserRole>(UserRole.UNKNOWN);
  const [currentUser, setCurrentUser] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(false);
  const [companyDetails, setCompanyDetails] = useState<CompanyDetails>(mockCompanyDetails);
  const [showcaseItems, setShowcaseItems] = useState<ShowcaseItem[]>(mockShowcaseItems);
  const [features, setFeatures] = useState<Feature[]>(mockFeatures);
  const [sponsorships, setSponsorships] = useState<Sponsorship[]>(mockSponsorships);

  // In a real app, this would be managed in a global state or fetched from an API
  const [employees, setEmployees] = useState<Employee[]>(mockEmployees);

  const handleLogin = (auth: { email?: string; password?: string; username?: string; pin?: string }) => {
    if (auth.email && auth.password) { // Admin Login
        if (auth.email.toLowerCase() === 'propesthunters@gmail.com' && auth.password === 'Ruaan001') {
            const adminUser: Employee = {
                id: 'admin', 
                name: 'Admin User', 
                email: 'propesthunters@gmail.com', 
                avatarUrl: 'https://i.pravatar.cc/150?u=admin', 
                status: 'ACTIVE',
                // FIX: EmployeePermission was not defined. It is now imported from types.ts.
                permissions: Object.values(EmployeePermission), // Admin has all permissions
                username: 'ADMIN',
                pin: '0000',
                employeeCode: '000',
            };
            setRole(UserRole.ADMIN);
            setCurrentUser(adminUser);
            toast.success('Admin login successful!');
        } else {
            toast.error('Invalid admin credentials.');
        }
    } else if (auth.username && auth.pin) { // Employee Login
        const employee = employees.find(e => 
            e.username.toLowerCase() === auth.username!.toLowerCase() && 
            e.pin === auth.pin
        );

        if (employee) {
            setRole(UserRole.EMPLOYEE);
            setCurrentUser(employee);
            toast.success(`Welcome back, ${employee.name}!`);
        } else {
            toast.error('Invalid username or PIN.');
        }
    }
  };
  
  const handleUpdateCompanyDetails = (newDetails: CompanyDetails) => {
    setCompanyDetails(newDetails);
    toast.success("Company details updated!");
    // Persist to local storage or API in a real app
  };

  const handleUpdateShowcaseItems = (newItems: ShowcaseItem[]) => {
    setShowcaseItems(newItems);
  };
  
  const handleUpdateFeatures = (newFeatures: Feature[]) => {
    setFeatures(newFeatures);
  };
  
  const handleUpdateSponsorships = (newSponsorships: Sponsorship[]) => {
    setSponsorships(newSponsorships);
  };

  const handleLogout = () => {
    setRole(UserRole.UNKNOWN);
    setCurrentUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-light dark:bg-dark flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  const renderContent = () => {
    switch (role) {
      case UserRole.ADMIN:
        return <AdminDashboard 
            onLogout={handleLogout} 
            companyDetails={companyDetails} 
            onUpdateDetails={handleUpdateCompanyDetails} 
            showcaseItems={showcaseItems} 
            onUpdateShowcase={handleUpdateShowcaseItems}
            features={features}
            onUpdateFeatures={handleUpdateFeatures}
            sponsorships={sponsorships}
            onUpdateSponsorships={handleUpdateSponsorships}
            currentUser={currentUser!}
            allEmployees={employees} 
            onUpdateEmployees={setEmployees}
        />;
      case UserRole.EMPLOYEE:
        return <EmployeeDashboard onLogout={handleLogout} companyDetails={companyDetails} employee={currentUser!} />;
      default:
        return <PublicView onLogin={handleLogin} companyDetails={companyDetails} showcaseItems={showcaseItems} features={features} sponsorships={sponsorships} />;
    }
  };

  return (
    <main>
      <Toaster 
        position="top-center"
        toastOptions={{
          style: {
            background: '#4E423A',
            color: '#FBF8F3',
            borderRadius: '9999px',
            boxShadow: '0 5px 15px rgba(0, 0, 0, 0.3)',
          },
        }}
      />
      {renderContent()}
    </main>
  );
};

export default App;