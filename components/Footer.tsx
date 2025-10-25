import React, { useEffect, useRef } from 'react';
import { CompanyDetails } from '../types';

declare global {
  interface Window {
    lottie: any;
  }
}

interface FooterProps {
  onStaffPortalClick: () => void;
  companyDetails: CompanyDetails;
  onSponsorshipsClick?: () => void;
}

const Footer: React.FC<FooterProps> = ({ onStaffPortalClick, companyDetails, onSponsorshipsClick }) => {
  const animationContainer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (animationContainer.current && window.lottie) {
      const anim = window.lottie.loadAnimation({
        container: animationContainer.current,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: 'https://assets1.lottiefiles.com/packages/lf20_0y0l7s0o.json'
      });
      return () => anim.destroy();
    }
  }, []);

  return (
    <footer className="bg-dark text-gray-300 py-8 px-4">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
        {/* Company Info */}
        <div className="md:col-span-1">
          <h3 className="font-bold text-lg text-white mb-2">{companyDetails.companyName}</h3>
          <p className="text-sm">{companyDetails.address}</p>
        </div>

        {/* Contact & Links */}
        <div>
          <h3 className="font-bold text-lg text-white mb-2">Contact Us</h3>
          <ul className="space-y-1 text-sm">
            <li><a href={`tel:${companyDetails.phone}`} className="hover:text-primary">{companyDetails.phone}</a></li>
            <li><a href={`mailto:${companyDetails.email}`} className="hover:text-primary">{companyDetails.email}</a></li>
            {companyDetails.sponsorshipsEnabled && onSponsorshipsClick && (
              <li>
                <button onClick={onSponsorshipsClick} className="hover:text-primary">Sponsorships</button>
              </li>
            )}
            <li>
              <button onClick={onStaffPortalClick} className="text-primary hover:text-primary-light font-semibold transition duration-300">
                Staff Portal
              </button>
            </li>
          </ul>
        </div>

        {/* Social Media */}
        <div>
          <h3 className="font-bold text-lg text-white mb-2">Follow Us</h3>
          <div className="flex justify-center md:justify-start space-x-4">
            {companyDetails.socials.map(social => (
              <a 
                key={social.id}
                href={social.url} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="hover:opacity-80 transition-opacity"
                aria-label={social.name}
              >
                <img src={social.iconUrl} alt={social.name} className="w-6 h-6" />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="max-w-6xl mx-auto text-center border-t border-gray-700 mt-8 pt-6">
        <div className="flex flex-col sm:flex-row justify-center items-center gap-2 sm:gap-4">
          <div ref={animationContainer} className="w-16 h-16" />
          <div className="text-center sm:text-left">
            <p className="text-sm">&copy; {new Date().getFullYear()} {companyDetails.footerCopyrightText}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;