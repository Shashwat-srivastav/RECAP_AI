
import React, { useRef, useState } from 'react';
import { RecapData, ThemeId } from '../types';
import { THEMES } from '../constants';
import { MinimalTemplate, CyberpunkTemplate, JournalTemplate, CorporateTemplate } from './RecapTemplates';
import InstagramThemeRenderer from './InstagramThemes';
import { encodeState } from '../utils/urlState';
import { RefreshCw, Printer, Check, Link as LinkIcon, Download, Image as ImageIcon, Loader2 } from 'lucide-react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';

interface Props {
  data: RecapData;
  theme: ThemeId;
  onReset: () => void;
  onBack: () => void;
}

const RecapView: React.FC<Props> = ({ data, theme, onReset, onBack }) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [generatingAction, setGeneratingAction] = useState<'images' | 'pdf' | null>(null);

  const currentThemeConfig = THEMES.find(t => t.id === theme);
  const isInstagram = currentThemeConfig?.isInstagramStyle;

  const getTemplate = () => {
    if (isInstagram) {
      return <InstagramThemeRenderer data={data} themeId={theme} />;
    }

    switch (theme) {
      case 'minimal': return <MinimalTemplate data={data} />;
      case 'cyberpunk': return <CyberpunkTemplate data={data} />;
      case 'journal': return <JournalTemplate data={data} />;
      case 'corporate': return <CorporateTemplate data={data} />;
      default: return <MinimalTemplate data={data} />;
    }
  };

  const generateSlideImages = async () => {
    if (!printRef.current) return [];
    
    // Ensure fonts are loaded
    await document.fonts.ready;

    if (isInstagram) {
      // OPTIMIZATION: Render the entire container once, then crop.
      // This avoids re-rendering and re-embedding fonts for every single slide (O(1) vs O(N)).
      const fullDataUrl = await toPng(printRef.current, { 
        cacheBust: true, 
        pixelRatio: 2,
      });
      
      const img = new Image();
      img.src = fullDataUrl;
      await new Promise((resolve) => { img.onload = resolve; });
      
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas context not available');
      
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      const slides = Array.from(printRef.current.querySelectorAll('.slide')) as HTMLElement[];
      const containerRect = printRef.current.getBoundingClientRect();
      
      return slides.map(slide => {
        const rect = slide.getBoundingClientRect();
        // Calculate relative position accounting for pixelRatio
        const x = (rect.left - containerRect.left) * 2;
        const y = (rect.top - containerRect.top) * 2;
        const w = rect.width * 2;
        const h = rect.height * 2;
        
        const slideCanvas = document.createElement('canvas');
        slideCanvas.width = w;
        slideCanvas.height = h;
        const slideCtx = slideCanvas.getContext('2d');
        if (!slideCtx) return '';
        
        slideCtx.drawImage(canvas, x, y, w, h, 0, 0, w, h);
        return slideCanvas.toDataURL('image/png');
      });
    } else {
      const dataUrl = await toPng(printRef.current, { cacheBust: true, pixelRatio: 2 });
      return [dataUrl];
    }
  };

  const handleDownloadImages = async () => {
    if (!printRef.current) return;
    setGeneratingAction('images');
    try {
      const zip = new JSZip();
      const images = await generateSlideImages();
      
      images.forEach((dataUrl, i) => {
        if (!dataUrl) return;
        const base64Data = dataUrl.replace(/^data:image\/png;base64,/, "");
        const fileName = isInstagram ? `slide-${i + 1}.png` : 'recap.png';
        zip.file(fileName, base64Data, { base64: true });
      });

      const content = await zip.generateAsync({ type: "blob" });
      const url = window.URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = "year-recap-images.zip";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to generate images", err);
      alert("Failed to generate images. Please try again.");
    } finally {
      setGeneratingAction(null);
    }
  };

  const handleDownloadPDF = async () => {
    if (!printRef.current) return;
    setGeneratingAction('pdf');
    try {
      const images = await generateSlideImages();
      
      // For Instagram themes, we use the slide dimensions
      // For others, we use A4
      const pdf = new jsPDF({
        orientation: isInstagram ? 'portrait' : 'portrait',
        unit: 'px',
        format: isInstagram ? [380, 650] : 'a4'
      });

      images.forEach((dataUrl, i) => {
        if (!dataUrl) return;
        
        if (isInstagram) {
          if (i > 0) pdf.addPage([380, 650]);
          pdf.addImage(dataUrl, 'PNG', 0, 0, 380, 650);
        } else {
          const imgProps = pdf.getImageProperties(dataUrl);
          const pdfWidth = pdf.internal.pageSize.getWidth();
          const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
          pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
        }
      });

      pdf.save("year-recap.pdf");
    } catch (err) {
      console.error("Failed to generate PDF", err);
      alert("Failed to generate PDF. Please try again.");
    } finally {
      setGeneratingAction(null);
    }
  };

  const handleShare = () => {
    const hash = encodeState(data, theme);
    const url = `${window.location.origin}${window.location.pathname}#share=${hash}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="animate-fade-in bg-gray-50 min-h-screen flex flex-col">
      {/* Control Bar */}
      <div className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200 p-4 shadow-sm no-print">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex gap-4 items-center">
            <button
              onClick={onBack}
              className="text-gray-600 hover:text-gray-900 text-sm font-medium flex items-center gap-1 transition-colors"
            >
              ← Themes
            </button>
            <div className="h-4 w-px bg-gray-300"></div>
            <button
              onClick={onReset}
              className="text-gray-500 hover:text-red-600 text-sm font-medium flex items-center gap-1 transition-colors"
            >
              <RefreshCw size={14} /> New Recap
            </button>
          </div>
          
          <div className="flex gap-3">
             <button
              onClick={handleShare}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium shadow-sm transition-all border ${
                copied 
                  ? 'bg-green-50 text-green-700 border-green-200' 
                  : 'bg-white text-gray-700 hover:bg-gray-50 border-gray-200'
              }`}
             >
               {copied ? <Check size={18} /> : <LinkIcon size={18} />}
               {copied ? 'Link Copied!' : 'Share Link'}
             </button>
             
             <button
              onClick={handleDownloadImages}
              disabled={generatingAction !== null}
              className="flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 px-4 py-2 rounded-lg font-medium shadow-sm transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
             >
               {generatingAction === 'images' ? <Loader2 size={18} className="animate-spin" /> : <ImageIcon size={18} />}
               Save Images
             </button>

             <button
              onClick={handleDownloadPDF}
              disabled={generatingAction !== null}
              className="flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-lg font-medium shadow-md transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
             >
               {generatingAction === 'pdf' ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
               Save PDF
             </button>
          </div>
        </div>
      </div>

      {/* Render Area */}
      <div className={`flex-1 flex ${isInstagram ? 'overflow-x-auto justify-start items-center' : 'justify-center'} p-4 md:p-8 ${isInstagram ? 'bg-gray-900' : 'bg-gray-100'}`}>
        <div 
          ref={printRef} 
          className={`print-container origin-top transform transition-transform duration-300 ${isInstagram ? 'min-w-min' : 'w-full max-w-[800px]'}`}
        >
           {getTemplate()}
        </div>
      </div>
      
      {/* Footer */}
      <div className="text-center py-8 text-gray-400 text-xs no-print bg-white border-t border-gray-100">
        <p>Private & Secure. Data is stored in the link, not on our servers.</p>
        <p className="mt-1">Year Recap AI © {new Date().getFullYear()}</p>
      </div>
    </div>
  );
};

export default RecapView;
