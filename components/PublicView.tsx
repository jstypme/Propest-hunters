

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { toast } from 'react-hot-toast';
import Spinner from './Spinner';
import Footer from './Footer';
import ServiceModal from './ServiceModal';
import ShowcaseModal from './ShowcaseModal';
import { Service, CompanyDetails, ShowcaseItem, Feature, Sponsorship, SponsorshipRequest } from '../types';
import { mockServices } from '../services/mockData';

// --- NEW & REFACTORED SPONSORSHIP COMPONENTS ---

const SponsorshipDetailModal: React.FC<{ item: Sponsorship; onClose: () => void }> = ({ item, onClose }) => {
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);

  useEffect(() => {
    if (item.imageUrls.length > 1) {
      const timer = setInterval(() => {
        setActiveGalleryIndex(prev => (prev + 1) % item.imageUrls.length);
      }, 4000);
      return () => clearInterval(timer);
    }
  }, [item.imageUrls.length]);


  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-dark/80 backdrop-blur-lg border border-gray-700/50 p-6 rounded-2xl shadow-3d-dark w-full max-w-6xl relative text-white max-h-[90vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 bg-black/50 rounded-full text-gray-300 hover:text-white text-4xl font-light z-20 leading-none p-1 w-10 h-10 flex items-center justify-center" aria-label="Close sponsorship details">&times;</button>
        <div className="text-center mb-4">
            <h2 className="text-3xl font-bold text-primary">{item.title}</h2>
            <p className="text-md font-semibold text-accent uppercase tracking-wider">{item.organization}</p>
        </div>
        <div className="flex-grow overflow-y-auto space-y-8 pr-2">
            {/* Section 1 */}
            {item.section1Text && item.section1ImageUrl && (
                <div className="grid md:grid-cols-2 gap-6 items-center">
                    <div className="text-gray-300"><p>{item.section1Text}</p></div>
                    <img src={item.section1ImageUrl} alt={`${item.title} section 1`} className="rounded-lg shadow-lg w-full h-64 object-cover" />
                </div>
            )}
             {/* Section 2 */}
            {item.section2Text && item.section2ImageUrl && (
                 <div className="grid md:grid-cols-2 gap-6 items-center">
                    <img src={item.section2ImageUrl} alt={`${item.title} section 2`} className="rounded-lg shadow-lg w-full h-64 object-cover md:order-1" />
                    <div className="text-gray-300 md:order-2"><p>{item.section2Text}</p></div>
                </div>
            )}
            {/* Section 3 */}
            <div className="grid md:grid-cols-2 gap-6 items-center">
                <div className="relative aspect-video w-full">
                    {item.imageUrls.map((url, index) => (
                        <img key={index} src={url} alt={`Gallery image ${index+1}`} className={`absolute inset-0 w-full h-full object-cover rounded-lg shadow-lg transition-opacity duration-1000 ${index === activeGalleryIndex ? 'opacity-100' : 'opacity-0'}`} />
                    ))}
                </div>
                {item.videoUrl && (
                    <div className="aspect-video">
                        <video src={item.videoUrl} controls className="w-full h-full rounded-lg shadow-lg" />
                    </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

const SponsorshipsView: React.FC<{ sponsorships: Sponsorship[], onBack: () => void }> = ({ sponsorships, onBack }) => {
  const [selectedSponsorship, setSelectedSponsorship] = useState<Sponsorship | null>(null);
  const [formState, setFormState] = useState<Omit<SponsorshipRequest, 'id' | 'createdAt' | 'status'>>({
      fullName: '', organization: '', requestTitle: '', description: '', email: '', phone: '', address: '', imageUrls: [], videoUrl: '', pdfUrl: ''
  });
  const [files, setFiles] = useState<{ images: File[], video: File | null, pdf: File | null }>({ images: [], video: null, pdf: null });
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'images' | 'video' | 'pdf') => {
      if (!e.target.files) return;
      if (type === 'images') {
          const newImages = Array.from(e.target.files).slice(0, 10);
          setFiles(f => ({ ...f, images: newImages }));
      } else if (type === 'video') {
          setFiles(f => ({ ...f, video: e.target.files![0] || null }));
      } else {
          setFiles(f => ({ ...f, pdf: e.target.files![0] || null }));
      }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);
      setTimeout(() => {
          console.log("Sponsorship Request Submitted:", { ...formState, files });
          toast.success("Your sponsorship request has been submitted!");
          setFormState({ fullName: '', organization: '', requestTitle: '', description: '', email: '', phone: '', address: '', imageUrls: [], videoUrl: '', pdfUrl: '' });
          setFiles({ images: [], video: null, pdf: null });
          setLoading(false);
      }, 1500);
  };

  const inputClass = "w-full bg-dark p-3 rounded-lg border-2 border-medium focus:border-accent shadow-inner-3d focus:outline-none focus:ring-0 transition-colors text-white placeholder-gray-400";
  const focusAreas = [
    { icon: '⚽', title: 'Youth Sports', text: 'Supporting local teams and athletics.'},
    { icon: '🎉', title: 'Local Events', text: 'Engaging with community festivals.'},
    { icon: '🎓', title: 'Education', text: 'Fostering learning and development.'},
    { icon: '🌿', title: 'Environment', text: 'Contributing to a greener tomorrow.'},
  ];

  return (
      <>
        <div className="bg-light dark:bg-dark text-dark dark:text-light pt-20">
          <header className="relative h-[50vh] min-h-[400px] flex items-center justify-center text-center text-white p-4">
            <button onClick={onBack} className="absolute top-6 left-6 text-white hover:text-accent font-semibold flex items-center gap-2 transition-colors bg-black/20 backdrop-blur-sm px-3 py-2 rounded-full z-20">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                Back to Home
            </button>
            <div className="absolute inset-0 bg-black z-0">
                <img src="https://images.unsplash.com/photo-1528605248644-14dd04022da1?q=80&w=2070&auto=format&fit=crop" alt="Community Event" className="w-full h-full object-cover opacity-30"/>
            </div>
            <div className="relative z-10">
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">Building Our Community, Together.</h1>
                <p className="mt-4 text-lg text-gray-200 max-w-3xl mx-auto">We are passionate about more than just pest control; we're dedicated to fostering a vibrant, healthy, and supportive community for everyone.</p>
            </div>
          </header>

          <div className="bg-white dark:bg-medium py-16 md:py-20" id="sponsorships">
              <section className="max-w-7xl mx-auto px-4">
                  <div className="text-center">
                    <h2 className="text-4xl font-bold text-dark dark:text-white mb-3">Our Partnerships</h2>
                    <p className="text-medium dark:text-gray-300 max-w-3xl mx-auto mb-12 text-lg">We're honored to have collaborated with incredible local organizations to make a positive impact. Explore some of our proudest moments.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      {sponsorships.map(item => (
                          <div key={item.id} onClick={() => setSelectedSponsorship(item)} className="group bg-gray-50 dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-2xl hover:shadow-primary/20 overflow-hidden transform hover:-translate-y-2 transition-all duration-300 cursor-pointer text-left">
                              <div className="overflow-hidden aspect-video relative">
                                  <img src={item.coverImageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-in-out" />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
                                     <div className="opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                                        <span className="font-semibold text-white text-sm bg-primary/80 px-3 py-1 rounded-full">View Details &rarr;</span>
                                     </div>
                                  </div>
                              </div>
                              <div className="p-5">
                                  <h3 className="font-bold text-xl mb-1 text-dark dark:text-white group-hover:text-primary transition-colors">{item.title}</h3>
                                  <p className="text-sm font-semibold text-accent uppercase tracking-wider mb-2">{item.organization}</p>
                              </div>
                          </div>
                      ))}
                  </div>
              </section>
          </div>
          
          <div className="bg-dark text-light py-16 md:py-20">
              <section className="max-w-6xl mx-auto px-4">
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 text-center">Partner With Us</h2>
                  <p className="text-gray-300 mb-12 text-lg text-center max-w-3xl mx-auto">If you're a local organization or event seeking support, we'd love to hear from you. Please fill out the form below with the details of your initiative.</p>
                  <div className="grid lg:grid-cols-2 gap-12 items-start">
                    <div className="bg-medium p-6 md:p-8 rounded-2xl shadow-3d-dark">
                        <h3 className="text-2xl font-bold text-white mb-6">Request a Sponsorship</h3>
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <input type="text" placeholder="Full Name" value={formState.fullName} onChange={e => setFormState(s => ({...s, fullName: e.target.value}))} className={inputClass} required />
                                <input type="text" placeholder="Organization" value={formState.organization} onChange={e => setFormState(s => ({...s, organization: e.target.value}))} className={inputClass} required />
                                <input type="email" placeholder="Email" value={formState.email} onChange={e => setFormState(s => ({...s, email: e.target.value}))} className={inputClass} required />
                                <input type="tel" placeholder="Phone Number" value={formState.phone} onChange={e => setFormState(s => ({...s, phone: e.target.value}))} className={inputClass} required />
                            </div>
                            <input type="text" placeholder="Sponsorship Request Title" value={formState.requestTitle} onChange={e => setFormState(s => ({...s, requestTitle: e.target.value}))} className={inputClass} required />
                            <textarea placeholder="Full description of your request..." value={formState.description} onChange={e => setFormState(s => ({...s, description: e.target.value}))} className={`${inputClass} min-h-[120px]`} rows={4} required />
                            <div>
                                <label className="block text-sm font-medium text-gray-300 mb-2">Supporting Documents (Optional)</label>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-dark/50 p-3 rounded-lg">
                                    <div><label className="text-xs text-gray-400">PDF Document</label><input type="file" accept=".pdf" onChange={e => handleFileChange(e, 'pdf')} className="w-full text-sm text-gray-400 file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-medium file:text-white" /></div>
                                    <div><label className="text-xs text-gray-400">Images (up to 10)</label><input type="file" accept="image/*" multiple onChange={e => handleFileChange(e, 'images')} className="w-full text-sm text-gray-400 file:mr-2 file:py-1 file:px-2 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-medium file:text-white" /></div>
                                </div>
                            </div>
                            <button type="submit" className="w-full bg-accent text-white py-3 rounded-lg text-lg font-bold hover:bg-accent-dark transition duration-300 shadow-3d active:shadow-inner-3d" disabled={loading}>
                                {loading ? <Spinner /> : 'Submit Request'}
                            </button>
                        </form>
                    </div>
                    <div className="pt-8">
                        <h3 className="text-2xl font-bold text-white mb-6">Our Focus</h3>
                        <div className="space-y-6">
                            {focusAreas.map(area => (
                                <div key={area.title} className="flex items-start gap-4">
                                    <div className="text-3xl bg-medium p-3 rounded-xl shadow-lg">{area.icon}</div>
                                    <div>
                                        <h4 className="font-bold text-white text-lg">{area.title}</h4>
                                        <p className="text-gray-400">{area.text}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                  </div>
              </section>
          </div>
          {selectedSponsorship && <SponsorshipDetailModal item={selectedSponsorship} onClose={() => setSelectedSponsorship(null)} />}
        </div>
      </>
  );
};

const SponsorshipBanner: React.FC<{ sponsorships: Sponsorship[], onViewMoreClick: () => void }> = ({ sponsorships, onViewMoreClick }) => {
  const [activeSponsorship, setActiveSponsorship] = useState<Sponsorship | null>(sponsorships[0] || null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  const allMedia = useMemo(() => {
    return sponsorships.flatMap(s => {
      const media = [];
      if (s.videoUrl) media.push({ sponsorshipId: s.id, url: s.videoUrl, type: 'video' });
      media.push(...s.imageUrls.map(url => ({ sponsorshipId: s.id, url, type: 'image' })));
      return media;
    });
  }, [sponsorships]);

  const repeatedMedia = useMemo(() => allMedia.length > 1 ? Array(5).fill(allMedia).flat() : allMedia, [allMedia]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const intersectingEntry = entries.find(entry => entry.isIntersecting);
        if (intersectingEntry) {
          const sponsorshipId = (intersectingEntry.target as HTMLElement).dataset.sponsorshipId;
          const newActive = sponsorships.find(s => s.id === sponsorshipId);
          if (newActive && newActive.id !== activeSponsorship?.id) {
            setActiveSponsorship(newActive);
          }
        }
      },
      { root: scrollerRef.current, threshold: 0.75 }
    );

    const currentRefs = itemRefs.current;
    currentRefs.forEach(ref => {
      if (ref) observer.observe(ref);
    });

    return () => {
      currentRefs.forEach(ref => {
        if (ref) observer.unobserve(ref);
      });
    };
  }, [repeatedMedia, sponsorships, activeSponsorship?.id]);

  const animationDuration = `${allMedia.length * 6}s`;

  return (
    <div className="bg-dark text-light py-12 md:py-16 relative overflow-hidden h-[50vh] min-h-[400px] flex items-center justify-center">
      <style>{`
        @keyframes scrollBanner {
          from { transform: translateX(0); }
          to { transform: translateX(-${100 / 5}%); }
        }
        .scrolling-banner-content {
          animation: scrollBanner linear infinite;
        }
      `}</style>
      <div className="absolute inset-0 z-0" ref={scrollerRef}>
        <div 
          className={`flex h-full ${allMedia.length > 1 ? 'scrolling-banner-content' : ''}`}
          style={{ animationDuration }}
        >
          {repeatedMedia.map((media, index) => (
            <div
              key={index}
              ref={el => { itemRefs.current[index] = el; }}
              data-sponsorship-id={media.sponsorshipId}
              className="w-[40vw] md:w-[25vw] h-full flex-shrink-0 relative"
            >
              {media.type === 'video' ? (
                <video src={media.url} autoPlay muted loop playsInline className="w-full h-full object-cover" />
              ) : (
                <img src={media.url} alt="" className="w-full h-full object-cover" />
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="absolute inset-0 bg-black/70 z-10" />
      <div className="relative z-20 text-center p-4">
        <div className="h-20">
          {activeSponsorship && (
            <div key={activeSponsorship.id} className="animate-[fadeIn_0.5s_ease-in-out]">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-2">{activeSponsorship.title}</h2>
              <p className="text-lg font-semibold text-accent uppercase tracking-wider">{activeSponsorship.organization}</p>
            </div>
          )}
        </div>
        <button onClick={onViewMoreClick} className="mt-8 bg-primary text-white px-6 py-3 rounded-lg font-bold text-sm hover:bg-primary-dark transition-all duration-300 shadow-lg hover:-translate-y-1 transform">
          View All Sponsorships
        </button>
      </div>
    </div>
  );
};


// --- END SPONSORSHIP COMPONENTS ---


const DanglingSpider = () => {
  const animationContainer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lottie = (window as any).lottie;
    if (animationContainer.current && lottie) {
      const anim = lottie.loadAnimation({
        container: animationContainer.current,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: 'https://assets3.lottiefiles.com/packages/lf20_joz93UR5aw.json'
      });
      return () => anim.destroy();
    }
  }, []);

  return (
    <div 
        ref={animationContainer} 
        className="absolute top-0 right-[20%] -mt-12 md:-mt-16 w-32 h-32 md:w-48 md:h-48 z-20 pointer-events-none"
        aria-hidden="true"
    />
  );
};

const AnimatedAnts = () => {
    const antSvg = (
        <svg width="25" height="15" viewBox="0 0 100 60" xmlns="http://www.w3.org/2000/svg" className="fill-current text-medium opacity-50">
            <ellipse cx="80" cy="30" rx="18" ry="12" />
            <ellipse cx="50" cy="30" rx="15" ry="13" />
            <ellipse cx="25" cy="30" rx="13" ry="10" transform="rotate(-15 25 30)" />
            <path d="M40 35 l -15 20" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
            <path d="M50 38 l 0 20" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
            <path d="M60 35 l 15 20" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
            <path d="M15 28 q 5 -20 20 -25" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round"/>
            <path d="M18 25 q 15 -20 25 -20" stroke="currentColor" strokeWidth="4" fill="none" strokeLinecap="round"/>
        </svg>
    );

    const ants = [
        { top: '10%', duration: '28s', delay: '0s' },
        { top: '20%', duration: '40s', delay: '-18s' },
        { top: '30%', duration: '35s', delay: '-5s' },
        { top: '45%', duration: '22s', delay: '-12s' },
        { top: '60%', duration: '40s', delay: '-20s' },
        { top: '75%', duration: '30s', delay: '-8s' },
        { top: '90%', duration: '25s', delay: '-15s' },
    ];

    return (
        <>
            <style>{`
                @keyframes realisticScurry {
                    0% { transform: translateX(-5vw) translateY(2px) rotate(-5deg) scale(0.9); }
                    10% { transform: translateX(5vw) translateY(-3px) rotate(3deg) scale(1); }
                    20% { transform: translateX(15vw) translateY(0px) rotate(-2deg) scale(0.95); }
                    28% { transform: translateX(23vw) translateY(4px) rotate(5deg) scale(1.05); }
                    35% { transform: translateX(30vw) translateY(-2px) rotate(-3deg) scale(0.9); }
                    45% { transform: translateX(42vw) translateY(1px) rotate(1deg) scale(1); }
                    55% { transform: translateX(55vw) translateY(-4px) rotate(4deg) scale(0.95); }
                    63% { transform: translateX(65vw) translateY(3px) rotate(-5deg) scale(1.05); }
                    75% { transform: translateX(78vw) translateY(-1px) rotate(2deg) scale(0.9); }
                    88% { transform: translateX(90vw) translateY(2px) rotate(-1deg) scale(1); }
                    100% { transform: translateX(105vw) translateY(0px) rotate(3deg) scale(0.95); }
                }
                .animate-realistic-scurry {
                    animation: realisticScurry linear infinite;
                }
            `}</style>
            <div className="fixed inset-0 overflow-hidden z-0 pointer-events-none">
                {ants.map((ant, i) => (
                    <div
                        key={i}
                        className="absolute animate-realistic-scurry"
                        style={{
                            top: ant.top,
                            animationDuration: ant.duration,
                            animationDelay: ant.delay,
                        }}
                    >
                        {antSvg}
                    </div>
                ))}
            </div>
        </>
    );
};

const GrassyDivider = () => (
    <div className="text-center py-8">
        <svg className="inline-block w-48 h-auto text-medium opacity-20" viewBox="0 0 200 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 10 C 40 20, 80 0, 120 10 C 160 20, 180 5, 200 12" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round"/>
        </svg>
    </div>
);

const CrawlingLadybug = () => {
  const animationContainer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lottie = (window as any).lottie;
    if (animationContainer.current && lottie) {
      const anim = lottie.loadAnimation({
        container: animationContainer.current,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: 'https://lottie.host/801a2f69-d779-45f8-8422-386f68c4e47a/P1Wv3R01sF.json',
      });
      return () => anim.destroy();
    }
  }, []);

  return (
    <div 
        ref={animationContainer} 
        className="ladybug"
        aria-hidden="true"
    />
  );
};

const FlutteringButterfly = () => {
  const animationContainer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const lottie = (window as any).lottie;
    if (animationContainer.current && lottie) {
      const anim = lottie.loadAnimation({
        container: animationContainer.current,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: 'https://assets9.lottiefiles.com/packages/lf20_25cqt352.json',
      });
      return () => anim.destroy();
    }
  }, []);

  return (
    <div 
        ref={animationContainer} 
        className="butterfly"
        aria-hidden="true"
    />
  );
};

interface ShowcaseBlockProps {
    item: ShowcaseItem;
    onClick: () => void;
}
const PlaceholderLogo = () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white/60 group-hover:text-white/80 transition-colors">
        <path d="M12 4L4 12L12 20L20 12L12 4Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M12 9L9 12L12 15L15 12L12 9Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);

const ShowcaseBlock: React.FC<ShowcaseBlockProps> = ({ item, onClick }) => {
    return (
        <div 
            onClick={onClick}
            style={{ backgroundColor: item.color || '#374151' }}
            className="group flex-shrink-0 w-48 h-72 mx-2 rounded-[28px] overflow-hidden relative cursor-pointer
                       flex flex-col items-center justify-center p-4 text-center text-white
                       shadow-2xl shadow-black/60 transition-transform duration-300 ease-out hover:scale-105"
        >
            <div style={{textShadow: '0 2px 8px rgba(0,0,0,0.5)'}}>
                <h3 className="text-3xl font-bold">
                    {item.title}
                </h3>
                {item.subtitle && (
                    <p className="mt-2 text-xs font-medium uppercase tracking-widest opacity-80">
                        {item.subtitle}
                    </p>
                )}
                <div className="mt-4 opacity-70 group-hover:opacity-100 transition-opacity">
                    <PlaceholderLogo />
                </div>
            </div>
        </div>
    );
};


interface PublicViewProps {
  onLogin: (auth: { email?: string; password?: string; username?: string; pin?: string }) => void;
  companyDetails: CompanyDetails;
  showcaseItems: ShowcaseItem[];
  features: Feature[];
  sponsorships: Sponsorship[];
}

const PublicView: React.FC<PublicViewProps> = ({ onLogin, companyDetails, showcaseItems, features, sponsorships }) => {
  const [page, setPage] = useState<'home' | 'sponsorships'>('home');
  const [authForm, setAuthForm] = useState({ username: '', pin: '', email: '', password: '' });
  const [bookingForm, setBookingForm] = useState<Record<string, string>>({});
  const [leadPhotos, setLeadPhotos] = useState<File[]>([]);
  const [isStaffLogin, setIsStaffLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [isStaffPortalOpen, setIsStaffPortalOpen] = useState(false);
  
  const [services] = useState<Service[]>(mockServices);
  const [servicesLoading] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedShowcase, setSelectedShowcase] = useState<ShowcaseItem | null>(null);
  
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);

  useEffect(() => {
    if (companyDetails.heroImageUrls.length > 1) {
        const timer = setInterval(() => {
            setCurrentHeroIndex(prevIndex => (prevIndex + 1) % companyDetails.heroImageUrls.length);
        }, 5000);
        return () => clearInterval(timer);
    }
  }, [companyDetails.heroImageUrls]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setTimeout(() => {
        try {
            if (isStaffLogin) {
                onLogin({ username: authForm.username, pin: authForm.pin });
            } else {
                onLogin({ email: authForm.email, password: authForm.password });
            }
            // Success toast is handled in App.tsx after validation
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setAuthLoading(false);
        }
    }, 500);
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
       if (files.length > 5) {
        toast.error('You can only upload a maximum of 5 images.');
        return;
      }
      setLeadPhotos(files);
    }
  };

  const handleRemovePhoto = (indexToRemove: number) => {
    setLeadPhotos(prevPhotos => prevPhotos.filter((_, index) => index !== indexToRemove));
  };


  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    // Validate required custom fields
    for (const field of companyDetails.bookingFormFields) {
        if (field.required && !bookingForm[field.id]) {
            toast.error(`Please fill out the "${field.label}" field.`);
            return;
        }
    }
    
    setLoading(true);
    setTimeout(() => {
        try {
            console.log("New Lead Submitted:", { ...bookingForm, photos: leadPhotos.map(p => p.name) });
            toast.success('Quote request sent! We will contact you shortly.');
            setBookingForm({});
            setLeadPhotos([]);
        } catch (error) {
            toast.error('Request failed. Please try again.');
            console.error("Error creating lead: ", error);
        } finally {
            setLoading(false);
        }
    }, 1000);
  };
  
  const handleBookingFormChange = (id: string, value: string) => {
    setBookingForm(prev => ({ ...prev, [id]: value }));
  }

  const CheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>;

  const scrollToBooking = () => {
    document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' });
  };
  
  const scrollDuration = useMemo(() => {
    const itemCount = showcaseItems.length;
    if (itemCount === 0) return 60;
    const itemWidthRem = 13; 
    const remToPx = 16;
    const speedPxPerSecond = 50; 
    const totalWidthOfOriginalItemsPx = itemCount * itemWidthRem * remToPx;
    const durationInSeconds = totalWidthOfOriginalItemsPx / speedPxPerSecond;
    return Math.max(durationInSeconds, 20); 
  }, [showcaseItems.length]);

  const repetitionCount = 5;
  const carouselItems = showcaseItems.length > 0 ? Array(repetitionCount).fill(showcaseItems).flat() : [];
  
  if (page === 'sponsorships') {
    return (
        <>
            <SponsorshipsView sponsorships={sponsorships} onBack={() => setPage('home')} />
            <Footer 
                onStaffPortalClick={() => setIsStaffPortalOpen(true)} 
                companyDetails={companyDetails}
                onSponsorshipsClick={() => setPage('sponsorships')}
            />
        </>
    );
  }

  return (
    <div className="bg-light text-dark relative z-10">
      <style>{`
        @keyframes scroll {
          from { transform: translateX(0); }
          to { transform: translateX(-${100 / repetitionCount}%); }
        }
        .scrolling-content {
          animation-name: scroll;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }
        .scrolling-container:hover .scrolling-content {
          animation-play-state: paused;
        }
        @keyframes fly-across {
          0% { transform: translateX(-10vw) translateY(10vh) rotate(-15deg) scale(0.8); opacity: 0; }
          10% { opacity: 1; }
          25% { transform: translateX(25vw) translateY(-5vh) rotate(20deg) scale(1); }
          50% { transform: translateX(50vw) translateY(8vh) rotate(-20deg) scale(0.9); }
          75% { transform: translateX(75vw) translateY(-10vh) rotate(15deg) scale(1.1); }
          90% { opacity: 1; }
          100% { transform: translateX(110vw) translateY(5vh) rotate(-10deg) scale(0.8); opacity: 0; }
        }
        .butterfly {
          position: fixed;
          top: 25%;
          left: 0;
          width: 120px;
          height: 120px;
          z-index: 30;
          pointer-events: none;
          animation: fly-across 25s ease-in-out infinite;
          animation-delay: 3s;
        }

        @keyframes crawl-up {
          from { transform: translateY(0); }
          to { transform: translateY(-95vh); }
        }
        .ladybug {
          position: fixed;
          bottom: -5vh;
          left: 2vw;
          width: 80px;
          height: 80px;
          z-index: 30;
          pointer-events: none;
          animation: crawl-up 40s linear infinite;
          animation-delay: 5s;
        }
      `}</style>

      <AnimatedAnts />
      <CrawlingLadybug />
      <FlutteringButterfly />
      
      {/* Hero Section */}
      <header className="text-light relative overflow-visible">
        <div className="absolute inset-0 z-0">
          {companyDetails.heroImageUrls.map((url, index) => (
            <div
              key={index}
              className="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
              style={{
                backgroundImage: `url(${url})`,
                opacity: index === currentHeroIndex ? 1 : 0,
              }}
            />
          ))}
        </div>
        
        <div className="relative z-10 bg-gradient-to-r from-[rgba(17,17,17,1)] via-[rgba(17,17,17,0.8)] to-transparent pt-20 pb-12 sm:pt-24 lg:pt-28 px-4 sm:px-6 lg:px-8">
            <div className="max-w-xl flex flex-col items-center sm:items-start text-center sm:text-left">
                <img src={companyDetails.logoUrl} alt={`${companyDetails.companyName} Logo`} className="w-24 h-24 md:w-32 md:h-32 mb-4 object-contain" />
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tighter text-white">
                    {companyDetails.heroTitle}
                </h1>
                <p className="mt-4 text-lg md:text-xl text-gray-300 max-w-lg">
                    {companyDetails.heroSubtitle}
                </p>
                <div className="mt-8 flex flex-col sm:flex-row gap-3">
                    <button onClick={scrollToBooking} className="inline-flex items-center justify-center w-full sm:w-auto bg-primary text-white px-6 py-3 rounded-lg font-bold text-sm hover:bg-primary-dark transition-all duration-300 shadow-lg hover:-translate-y-1 transform">
                        {companyDetails.heroCtaPrimary}
                    </button>
                    <button onClick={scrollToBooking} className="inline-flex items-center justify-center w-full sm:w-auto bg-transparent text-white border-2 border-white px-6 py-3 rounded-lg font-bold text-sm hover:bg-white hover:text-dark transition-all duration-300 shadow-lg hover:-translate-y-1 transform">
                        {companyDetails.heroCtaSecondary}
                    </button>
                </div>
            </div>

            <div className="mt-12 sm:mt-16 h-[350px] mb-[-120px] relative z-10">
                <div className="text-center mb-2">
                    <h2 className="text-xs font-light text-gray-400 tracking-[0.3em] uppercase">
                        {companyDetails.showcaseTitle}
                    </h2>
                </div>
                <div className="w-full h-full [perspective:1000px]">
                    <div 
                        className="py-4 overflow-hidden scrolling-container"
                        style={{
                            transformStyle: 'preserve-3d',
                            transform: 'rotateX(50deg) translateY(50px) translateZ(-120px)',
                        }}
                    >
                         <div 
                            className="flex scrolling-content"
                            style={{ animationDuration: `${scrollDuration}s` }}
                          >
                            {carouselItems.map((item, index) => (
                                <ShowcaseBlock key={`${item.id}-${index}`} item={item} onClick={() => setSelectedShowcase(item)} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </header>
      
        <section className="bg-white py-12 pt-48 border-b border-gray-200">
            <div className="max-w-6xl mx-auto px-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                    {features.map(feature => (
                        <div key={feature.id} className="flex flex-col items-center">
                            <img src={feature.iconUrl} alt={feature.name} className="h-12 w-12 mb-3 object-contain"/>
                            <h3 className="font-bold text-dark text-base md:text-lg">{feature.name}</h3>
                        </div>
                    ))}
                </div>
            </div>
        </section>

        <GrassyDivider />

      <main>
        <div className="bg-white py-16 md:py-20">
            <section id="story" className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-12 items-center">
                <div className="flex justify-center order-1 md:order-2">
                    <div className="relative p-2 border-2 border-accent rounded-3xl inline-block shadow-lg overflow-hidden">
                        <img src={companyDetails.storyImageUrl} alt="Company Owner" className="w-full max-w-xs md:max-w-sm rounded-2xl object-cover" />
                        <a href="https://ibb.co/pvg689Sv" target="_blank" rel="noopener noreferrer" className="absolute -bottom-8 md:-bottom-12 left-1/2 -translate-x-1/2 w-20 h-20 md:w-24 md:h-24 transform hover:scale-110 transition-transform duration-300">
                            <img src="https://i.ibb.co/gMGbpBxM/image.png" alt="100% Satisfaction Guaranteed Badge" />
                        </a>
                    </div>
                </div>
                <div className="text-left order-2 md:order-1 relative">
                    <img
                        src="https://i.ibb.co/9mkLTy9W/image-removebg-preview-1.png"
                        alt="Pest control services illustration"
                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-auto max-w-lg object-contain opacity-10 dark:opacity-5 pointer-events-none"
                        aria-hidden="true"
                    />
                     <img
                        src="https://i.ibb.co/TqJ0VSn9/image-removebg-preview-2.png"
                        alt="Cockroach illustration"
                        className="absolute bottom-0 right-0 -mb-5 -mr-5 w-32 h-auto object-contain opacity-20 dark:opacity-10 pointer-events-none transform -rotate-12"
                        aria-hidden="true"
                    />
                    <div className="relative">
                        <h2 className="text-2xl md:text-3xl font-bold text-black mb-4">{companyDetails.storyTitle}</h2>
                        <p className="text-black leading-relaxed text-sm md:text-base">{companyDetails.storyContent}</p>
                    </div>
                </div>
            </section>
        </div>
          
        <GrassyDivider />
          
        <div id="services" className="bg-light py-16 md:py-20 relative">
            <DanglingSpider />
            <section className="max-w-6xl mx-auto text-center px-4">
                <h2 className="text-4xl font-bold text-dark mb-3">{companyDetails.servicesTitle}</h2>
                <p className="text-medium max-w-3xl mx-auto mb-12 text-lg">{companyDetails.servicesSubtitle}</p>
                {servicesLoading ? <Spinner/> : (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
                      {services.map(service => (
                          <div key={service.id} onClick={() => setSelectedService(service)} className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl overflow-hidden transform hover:-translate-y-2 transition-all duration-300 cursor-pointer text-left">
                              <div className="overflow-hidden">
                                <img src={service.imageUrl} alt={service.name} className="w-full h-24 md:h-48 object-cover group-hover:scale-105 transition-transform duration-500 ease-in-out" />
                              </div>
                              <div className="p-3 md:p-5">
                                <h3 className="font-bold text-base md:text-xl mb-1 md:mb-2 text-dark">{service.name}</h3>
                                <p className="text-medium text-xs md:text-sm line-clamp-2 md:line-clamp-3 mb-2 md:mb-4">{service.description}</p>
                                <span className="font-semibold text-primary group-hover:text-accent transition-colors text-xs md:text-sm">View Details &rarr;</span>
                              </div>
                          </div>
                      ))}
                  </div>
                )}
            </section>
        </div>
        
        <GrassyDivider />

        <div id="booking-form" className="bg-dark text-light py-16 md:py-20" style={{backgroundImage: 'linear-gradient(rgba(255,255,255,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.02) 1px, transparent 1px)', backgroundSize: '2rem 2rem'}}>
            <section className="max-w-6xl mx-auto px-4 grid md:grid-cols-2 gap-12 items-center">
              <div className="text-center md:text-left">
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">{companyDetails.bookingTitle}</h2>
                  <p className="text-gray-300 mb-6 text-lg">{companyDetails.bookingSubtitle}</p>
                  <ul className="space-y-3 text-left inline-block">
                    <li className="flex items-center text-gray-200"><CheckIcon/> No-obligation quotes</li>
                    <li className="flex items-center text-gray-200"><CheckIcon/> Fast, friendly service</li>
                    <li className="flex items-center text-gray-200"><CheckIcon/> 100% satisfaction guaranteed</li>
                  </ul>
              </div>
              <div className="bg-medium p-6 md:p-8 rounded-2xl shadow-3d-dark">
                  <form onSubmit={handleBooking} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* --- DYNAMIC FORM FIELDS START --- */}
                       {(companyDetails.bookingFormFields || []).map(field => {
                            const className = "w-full bg-dark p-3 rounded-lg border-2 border-medium focus:border-accent shadow-inner-3d focus:outline-none focus:ring-0 transition-colors text-white placeholder-gray-400";
                            const commonProps = {
                                id: field.id,
                                name: field.id,
                                value: bookingForm[field.id] || '',
                                onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => handleBookingFormChange(field.id, e.target.value),
                                required: field.required,
                                className,
                            };
                            
                            if (field.type === 'textarea') {
                                return (
                                    <div key={field.id} className="col-span-1 md:col-span-2">
                                        <textarea {...commonProps} placeholder={field.label} rows={4} className={`${className} min-h-[100px]`} />
                                    </div>
                                );
                            }

                            if (field.type === 'select') {
                               return (
                                 <div key={field.id} className="col-span-1 md:col-span-2">
                                    <label className="block text-sm font-medium mb-1">{field.label}</label>
                                    <select {...commonProps}>
                                        <option value="" disabled>{`Select ${field.label}`}</option>
                                        {field.options?.split(',').map(opt => <option key={opt.trim()} value={opt.trim()}>{opt.trim()}</option>)}
                                    </select>
                                 </div>
                               );
                            }

                            // Default to a text-like input
                            return (
                                <div key={field.id} className={field.type === 'text' && field.label.includes('Address') ? 'col-span-1 md:col-span-2' : 'col-span-1'}>
                                    <input type={field.type} {...commonProps} placeholder={field.label} />
                                </div>
                            );
                        })}
                       <div className="col-span-1 md:col-span-2">
                          <label className="block text-sm font-medium text-gray-300 mb-2">Attach Photos (Optional, max 5)</label>
                          <div className="bg-dark p-3 rounded-lg border-2 border-dashed border-medium">
                              <input type="file" multiple accept="image/*" onChange={handleFileChange} className="w-full text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:font-semibold file:bg-medium file:text-white"/>
                              <div className="flex flex-wrap gap-2 mt-2">
                                  {leadPhotos.map((file, index) => (
                                      <div key={index} className="relative">
                                          <img src={URL.createObjectURL(file)} alt={`preview ${index}`} className="h-16 w-16 object-cover rounded"/>
                                          <button type="button" onClick={() => handleRemovePhoto(index)} className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full h-5 w-5 text-xs flex items-center justify-center font-bold">&times;</button>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      </div>
                      <button type="submit" disabled={loading} className="col-span-1 md:col-span-2 bg-accent text-white py-3 rounded-lg text-lg font-bold hover:bg-accent-dark transition duration-300 shadow-3d active:shadow-inner-3d">
                          {loading ? <Spinner /> : 'Send Request'}
                      </button>
                  </form>
              </div>
            </section>
        </div>
      </main>

      <Footer 
          onStaffPortalClick={() => setIsStaffPortalOpen(true)} 
          companyDetails={companyDetails}
          onSponsorshipsClick={() => setPage('sponsorships')}
      />
      
      {isStaffPortalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-dark/80 backdrop-blur-lg border border-gray-700/50 p-6 rounded-2xl shadow-3d-dark w-full max-w-sm relative text-white">
             <button onClick={() => setIsStaffPortalOpen(false)} className="absolute top-3 right-3 text-gray-400 hover:text-white text-3xl font-light">&times;</button>
             <h2 className="text-2xl font-bold text-center mb-4">{isStaffLogin ? 'Staff Portal' : 'Admin Login'}</h2>
             <form onSubmit={handleAuth} className="space-y-4">
                {isStaffLogin ? (
                  <>
                    <input type="text" placeholder="Username" value={authForm.username} onChange={e => setAuthForm(f => ({...f, username: e.target.value.toUpperCase()}))} className="w-full bg-medium p-3 rounded-lg border-2 border-dark focus:border-accent shadow-inner-3d" required />
                    <input type="password" placeholder="4-Digit PIN" value={authForm.pin} onChange={e => setAuthForm(f => ({...f, pin: e.target.value}))} className="w-full bg-medium p-3 rounded-lg border-2 border-dark focus:border-accent shadow-inner-3d" required maxLength={4} />
                  </>
                ) : (
                  <>
                    <input type="email" placeholder="Email" value={authForm.email} onChange={e => setAuthForm(f => ({...f, email: e.target.value}))} className="w-full bg-medium p-3 rounded-lg border-2 border-dark focus:border-accent shadow-inner-3d" required />
                    <input type="password" placeholder="Password" value={authForm.password} onChange={e => setAuthForm(f => ({...f, password: e.target.value}))} className="w-full bg-medium p-3 rounded-lg border-2 border-dark focus:border-accent shadow-inner-3d" required />
                  </>
                )}
                <button type="submit" className="w-full bg-primary text-white py-3 rounded-lg font-bold hover:bg-primary-dark transition-colors" disabled={authLoading}>
                    {authLoading ? <Spinner /> : 'Login'}
                </button>
             </form>
             <button onClick={() => setIsStaffLogin(!isStaffLogin)} className="text-center w-full mt-4 text-sm text-sky-400 hover:underline">
                Switch to {isStaffLogin ? 'Admin' : 'Staff'} Login
             </button>
          </div>
        </div>
      )}

      {selectedService && <ServiceModal service={selectedService} onClose={() => setSelectedService(null)} />}
      {selectedShowcase && <ShowcaseModal item={selectedShowcase} onClose={() => setSelectedShowcase(null)} />}
    </div>
  );
};

export default PublicView;