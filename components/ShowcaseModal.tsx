import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ShowcaseItem } from '../types';

interface ShowcaseModalProps {
  item: ShowcaseItem;
  onClose: () => void;
}

const ShowcaseModal: React.FC<ShowcaseModalProps> = ({ item, onClose }) => {
  const allMedia = useMemo(() => {
    const media = [...item.imageUrls];
    if (item.videoUrl) {
      media.unshift(item.videoUrl); // Video comes first
    }
    return media;
  }, [item]);

  const [activeIndex, setActiveIndex] = useState(0);
  const descriptionRef = useRef<HTMLParagraphElement>(null);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);

  const activeMediaUrl = allMedia[activeIndex];
  const isVideo = item.videoUrl && activeIndex === 0;

  const handleScroll = () => {
    const el = descriptionRef.current;
    if (el) {
      const isAtTop = el.scrollTop <= 0;
      const isAtBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 1;
      setCanScrollUp(!isAtTop);
      setCanScrollDown(!isAtBottom);
    }
  };
  
  const scroll = (amount: number) => {
    descriptionRef.current?.scrollBy({ top: amount, behavior: 'smooth' });
  };

  useEffect(() => {
    const el = descriptionRef.current;
    if (el) {
        setTimeout(() => {
            const hasOverflow = el.scrollHeight > el.clientHeight;
            setCanScrollUp(el.scrollTop > 0);
            setCanScrollDown(hasOverflow && (el.scrollTop < el.scrollHeight - el.clientHeight));
        }, 100);
    }
  }, [item]);

  const UpArrow = ({ disabled }: { disabled: boolean }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={disabled ? 'text-gray-600' : 'text-gray-300'}>
      <path d="M12 5L6 11L7.41 12.41L12 7.83L16.59 12.41L18 11L12 5Z" fill="currentColor"/>
    </svg>
  );

  const DownArrow = ({ disabled }: { disabled: boolean }) => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={disabled ? 'text-gray-600' : 'text-gray-300'}>
      <path d="M12 19L18 13L16.59 11.59L12 16.17L7.41 11.59L6 13L12 19Z" fill="currentColor"/>
    </svg>
  );

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-70 backdrop-blur-sm flex items-center justify-center z-50 p-4 transition-opacity duration-300"
      onClick={onClose}
    >
      <div 
        className="bg-dark/80 backdrop-blur-lg border border-gray-700/50 p-4 rounded-2xl shadow-3d-dark w-full max-w-5xl relative text-white max-h-[90vh] flex flex-col md:flex-row gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 bg-black/50 rounded-full text-gray-300 hover:text-white text-4xl font-light z-20 leading-none p-1 w-10 h-10 flex items-center justify-center"
          aria-label="Close showcase details"
        >
            &times;
        </button>

        {/* Main Media Display */}
        <div className="flex-grow w-full md:w-[60%] bg-black/20 rounded-xl flex items-center justify-center overflow-hidden aspect-square md:aspect-auto">
          {isVideo ? (
            <video key={activeMediaUrl} src={activeMediaUrl} controls autoPlay className="max-w-full max-h-full object-contain" />
          ) : (
            <img src={activeMediaUrl} alt={`Showcase view ${activeIndex + 1}`} className="max-w-full max-h-full object-contain" />
          )}
        </div>

        {/* Details and Thumbnails */}
        <div className="w-full md:w-[40%] flex flex-col space-y-4">
            <div>
                <h2 className="text-2xl font-bold text-primary mb-1 pr-10">{item.title}</h2>
                <p className="text-sm font-semibold text-accent uppercase tracking-wider">{item.subtitle}</p>
            </div>
          
            <div className="flex-grow flex items-stretch min-h-0">
                <p ref={descriptionRef} onScroll={handleScroll} className="flex-grow text-gray-300 text-sm leading-relaxed overflow-y-auto pr-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    {item.description}
                </p>
                <div className="flex-shrink-0 w-8 flex flex-col items-center">
                    <div className="bg-black/30 rounded-full p-1 flex flex-col items-center space-y-1">
                        <button onClick={() => scroll(-60)} disabled={!canScrollUp} className="p-1 disabled:opacity-50 transition-opacity">
                            <UpArrow disabled={!canScrollUp}/>
                        </button>
                        <div className="w-[1px] h-16 bg-gray-700"></div>
                        <button onClick={() => scroll(60)} disabled={!canScrollDown} className="p-1 disabled:opacity-50 transition-opacity">
                            <DownArrow disabled={!canScrollDown}/>
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex-shrink-0 grid grid-cols-3 gap-2 pr-2">
            {allMedia.map((mediaUrl, index) => {
                const isThisVideo = item.videoUrl && index === 0;
                return (
                    <button 
                        key={index}
                        onClick={() => setActiveIndex(index)}
                        className={`aspect-square rounded-lg overflow-hidden relative border-2 transition-all ${activeIndex === index ? 'border-primary shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'} focus:outline-none focus:ring-2 ring-offset-2 ring-offset-dark focus:ring-primary`}
                    >
                    {isThisVideo ? (
                        <div className="w-full h-full bg-black flex items-center justify-center">
                            <svg className="w-8 h-8 text-white opacity-70" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"></path></svg>
                        </div>
                    ) : (
                        <img src={mediaUrl} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-cover" />
                    )}
                     <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                    </button>
                )
            })}
            </div>
        </div>
      </div>
    </div>
  );
};

export default ShowcaseModal;