import React from 'react';
import { Service } from '../types';

interface ServiceModalProps {
  service: Service;
  onClose: () => void;
}

const ServiceModal: React.FC<ServiceModalProps> = ({ service, onClose }) => {
  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-dark/80 backdrop-blur-lg border border-gray-700/50 p-4 rounded-2xl shadow-3d-dark w-full max-w-4xl relative text-white max-h-[90vh] flex flex-col md:flex-row gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 bg-black/50 rounded-full text-gray-300 hover:text-white text-4xl font-light z-20 leading-none p-1 w-10 h-10 flex items-center justify-center"
          aria-label="Close service details"
        >
            &times;
        </button>

        <img 
            src={service.imageUrl} 
            alt={service.name} 
            className="w-full md:w-1/2 h-48 md:h-auto object-cover rounded-xl shadow-lg"
        />
        
        <div className="w-full md:w-1/2 flex flex-col py-2">
            <h2 className="text-2xl md:text-3xl font-bold text-primary mb-2">{service.name}</h2>
            
            <p className="text-gray-300 mb-4 flex-grow overflow-y-auto pr-2">{service.description}</p>
            
            {service.features && service.features.length > 0 && (
              <div className="flex-shrink-0">
                <h3 className="text-lg font-bold text-white mb-2">Key Features:</h3>
                <ul className="space-y-2">
                  {service.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <svg className="w-5 h-5 text-primary mr-2 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ServiceModal;