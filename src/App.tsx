import React, { useState, useEffect } from 'react';
import { 
  Sparkles, ShieldCheck, Crown, Layers, Trash2, Download, RefreshCw, 
  Settings2, Split, HelpCircle, HardDrive, FileImage, Cpu, CheckCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProcessedImage, ProcessingSettings, UserPlan } from './types';
import { processImage, formatBytes, loadImage } from './utils/imageProcessor';
import ImagePreviewCard from './components/ImagePreviewCard';
import BatchControls from './components/BatchControls';
import PremiumModal from './components/PremiumModal';
import DropzoneComponent from './components/Dropzone';

export default function App() {
  // 1. Core State Managers
  const [images, setImages] = useState<ProcessedImage[]>([]);
  const [globalSettings, setGlobalSettings] = useState<ProcessingSettings>({
    resizeType: 'percentage',
    scalePercentage: 80,
    customWidth: 1080,
    customHeight: 1080,
    longestEdge: 1200,
    ratioLocked: true,
    targetFormat: 'webp',
    quality: 85,
    brightness: 0,
    contrast: 0,
    saturation: 0,
    rotation: 0,
    flipHorizontal: false,
    flipVertical: false,
    grayscale: false,
    sepia: false,
    blur: 0,
    watermarkText: '',
    watermarkColor: '#ffffff',
    watermarkOpacity: 0.35,
    watermarkSize: 32,
    watermarkPosition: 'bottom-right',
    cropActive: false,
    cropX: 0,
    cropY: 0,
    cropW: 100,
    cropH: 100
  });

  const [userPlan, setUserPlan] = useState<UserPlan>({
    isPremium: false,
    tier: 'free',
    convertedCount: 0
  });

  const [isPremiumOpen, setIsPremiumOpen] = useState(false);
  const [batchProcessing, setBatchProcessing] = useState(false);
  const [savingsStats, setSavingsStats] = useState({ original: 0, saved: 0 });

  // Load simulated user subscription on startup
  useEffect(() => {
    const savedPlan = localStorage.getItem('img_converter_plan');
    if (savedPlan) {
      try {
        const parsed = JSON.parse(savedPlan);
        setUserPlan(parsed);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const savePlan = (newPlan: UserPlan) => {
    setUserPlan(newPlan);
    localStorage.setItem('img_converter_plan', JSON.stringify(newPlan));
  };

  const handleUpgrade = (tier: 'premium' | 'free') => {
    savePlan({
      isPremium: tier === 'premium',
      tier: tier,
      convertedCount: userPlan.convertedCount
    });
  };

  // Recalculate saving statistics of all completed conversions
  useEffect(() => {
    let originalTotal = 0;
    let processedTotal = 0;
    images.forEach(img => {
      if (img.status === 'done' && img.processedSize) {
        originalTotal += img.originalSize;
        processedTotal += img.processedSize;
      }
    });
    setSavingsStats({ original: originalTotal, saved: processedTotal });
  }, [images]);

  // 2. Handle Uploaded Files
  const handleFilesSelected = async (fileList: FileList) => {
    const filesArray = Array.from(fileList);
    const validImages = filesArray.filter(file => file.type.startsWith('image/'));
    
    if (validImages.length === 0) {
      alert("No valid images selected! Please drop image formats like JPG, PNG, WEBP, or GIF.");
      return;
    }

    // Free tier uploaded files cap check
    const currentQueueCount = images.length;
    const incomingCount = validImages.length;
    
    if (!userPlan.isPremium && (currentQueueCount + incomingCount) > 2) {
      setIsPremiumOpen(true);
      alert(`⚠️ Free Tier Limit: You can batch up to 2 files at once. You tried to add ${incomingCount} files for a total of ${currentQueueCount + incomingCount}. Only the first eligible files are imported. Upgrade to PRO to process infinite images simultaneously!`);
    }

    // Cap the array for free account
    const allowedNewFiles = userPlan.isPremium 
      ? validImages 
      : validImages.slice(0, Math.max(0, 2 - currentQueueCount));

    const newImageCards: ProcessedImage[] = [];

    for (const file of allowedNewFiles) {
      const pUrl = URL.createObjectURL(file);
      
      // Determine original resolutions using a quick loader
      try {
        const imgEl = await loadImage(pUrl);
        
        let initialW = imgEl.naturalWidth;
        let initialH = imgEl.naturalHeight;

        // Force maximum dimension boundary for free tier resizing to keep performance safe
        if (!userPlan.isPremium) {
          if (initialW > 1920) initialW = 1920;
          if (initialH > 1080) initialH = 1080;
        }

        newImageCards.push({
          id: Math.random().toString(36).substring(2, 9),
          name: file.name,
          originalSize: file.size,
          originalWidth: imgEl.naturalWidth,
          originalHeight: imgEl.naturalHeight,
          type: file.type,
          file: file,
          previewUrl: pUrl,
          width: initialW,
          height: initialH,
          quality: globalSettings.quality,
          format: globalSettings.targetFormat === 'original' ? 'jpeg' : (globalSettings.targetFormat as any),
          status: 'pending'
        });
      } catch (err) {
        console.error("Failed to extract image bounds, using fallback: ", err);
      }
    }

    setImages(prev => [...prev, ...newImageCards]);
  };

  // 3. Remove item from list
  const handleRemoveImage = (id: string) => {
    const target = images.find(img => img.id === id);
    if (target && target.previewUrl) {
      URL.revokeObjectURL(target.previewUrl);
    }
    if (target && target.processedUrl) {
      URL.revokeObjectURL(target.processedUrl);
    }
    setImages(prev => prev.filter(img => img.id !== id));
  };

  const handleClearAll = () => {
    images.forEach(img => {
      if (img.previewUrl) URL.revokeObjectURL(img.previewUrl);
      if (img.processedUrl) URL.revokeObjectURL(img.processedUrl);
    });
    setImages([]);
  };

  // 4. Overwrite settings per file if overrides are requested
  const handleChangeImageSettings = (id: string, updates: Partial<ProcessedImage>) => {
    setImages(prev => prev.map(img => img.id === id ? { ...img, ...updates } : img));
  };

  // 5. Trigger Single Conversion
  const convertSingle = async (id: string) => {
    const target = images.find(img => img.id === id);
    if (!target) return;

    setImages(prev => prev.map(img => img.id === id ? { ...img, status: 'processing' } as any : img));

    try {
      // Setup resolution parameters with local image properties
      let fileSettings = { ...globalSettings };
      
      // Override format is applied locally inside target card
      if (target.format) {
        fileSettings.targetFormat = target.format;
      }

      const output = await processImage(target.file, fileSettings);
      
      setImages(prev => prev.map(img => img.id === id ? {
        ...img,
        status: 'done',
        processedSize: output.size,
        processedUrl: output.dataUrl,
        width: output.width,
        height: output.height,
        format: fileSettings.targetFormat === 'original' ? 'jpeg' : (fileSettings.targetFormat as any),
      } : img));

      savePlan({
        ...userPlan,
        convertedCount: userPlan.convertedCount + 1
      });
    } catch (err: any) {
      console.error(err);
      setImages(prev => prev.map(img => img.id === id ? {
        ...img,
        status: 'error',
        errorMsg: err.message || 'Image processing failed'
      } as any : img));
    }
  };

  // 6. Bulk Convert All pending or out-of-date images in sequence
  const convertAllPending = async () => {
    if (images.length === 0) return;
    setBatchProcessing(true);

    for (const image of images) {
      if (image.status !== 'done') {
        await convertSingle(image.id);
      }
    }

    setBatchProcessing(false);
  };

  // 7. Zip creator using JSZip
  const handleDownloadAllZip = async () => {
    const processedDone = images.filter(img => img.status === 'done' && img.processedUrl);
    if (processedDone.length === 0) {
      alert("No converted files found! Click 'Convert Queue' before downloading the batch ZIP.");
      return;
    }

    try {
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();

      for (let i = 0; i < processedDone.length; i++) {
        const item = processedDone[i];
        if (item.processedUrl) {
          const response = await fetch(item.processedUrl);
          const blob = await response.blob();
          const baseName = item.name.substring(0, item.name.lastIndexOf('.')) || item.name;
          const ext = item.format || 'webp';
          
          zip.file(`${baseName}_resized.${ext}`, blob);
        }
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const downloadUrl = URL.createObjectURL(zipBlob);
      
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `converted_images_${Date.now()}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(downloadUrl);
    } catch (e) {
      console.error("ZIP packaging error: ", e);
      alert("Failed to build ZIP archive. Try saving files individually.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 font-sans text-gray-100 flex flex-col">
      {/* Navigation Header */}
      <header className="border-b border-gray-850 bg-gray-900/60 sticky top-0 backdrop-blur-md z-40">
        <div className="max-w-7xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-amber-500 to-orange-500 p-2 rounded-xl text-gray-950 font-black flex items-center justify-center shadow">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-tight text-white m-0 flex items-center gap-1.5">
                Image Size Converter <span className="text-[10px] bg-amber-500/10 text-amber-400 font-bold px-2 py-0.5 rounded-full border border-amber-500/20">Client Engine</span>
              </h1>
              <p className="text-[10px] text-gray-400">Offline high-res resizer, adjustment filter & extension writer</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {userPlan.isPremium ? (
              <span className="text-xs font-bold text-amber-400 bg-amber-400/10 border border-amber-500/20 px-3.5 py-1.5 rounded-xl flex items-center gap-1">
                <Crown className="w-4 h-4 fill-amber-400 text-amber-950" />
                Pro Active
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setIsPremiumOpen(true)}
                className="text-xs font-bold bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-gray-950 px-3.5 py-1.5 rounded-xl transition-all shadow-md hover:shadow-amber-500/10 active:scale-95 flex items-center gap-1"
              >
                <Sparkles className="w-4 h-4 fill-gray-950" />
                Go PRO Free
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Primary Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COMPONENT: Selected Image Lists / Upload Dropzone */}
        <section className="lg:col-span-7 space-y-6 flex flex-col justify-start">
          
          {/* Main Drag Drop Zone */}
          <DropzoneComponent
            onFilesSelected={handleFilesSelected}
            userPlan={userPlan}
            onOpenPremium={() => setIsPremiumOpen(true)}
          />

          {/* Core File Conversion List queue */}
          {images.length > 0 && (
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-gray-850 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-amber-500 rounded-full"></span>
                  <h3 className="font-bold text-sm text-gray-200">
                    File Queue list ({images.length} {images.length === 1 ? 'file' : 'files'} loaded)
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    disabled={batchProcessing}
                    className="text-xs text-gray-400 hover:text-red-400 transition-colors flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear Queue
                  </button>
                </div>
              </div>

              {/* Staggered Cards List */}
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {images.map((img) => (
                  <ImagePreviewCard
                    key={img.id}
                    image={img}
                    onRemove={handleRemoveImage}
                    onProcessSingle={convertSingle}
                    settings={globalSettings}
                    onChangeImageSettings={handleChangeImageSettings}
                    userPlan={userPlan}
                    onOpenPremium={() => setIsPremiumOpen(true)}
                  />
                ))}
              </div>

              {/* Queue Controls footer row */}
              <div className="border-t border-gray-850 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-xs text-gray-400 flex items-center gap-1.5">
                  <HardDrive className="w-4 h-4 text-amber-550 shrink-0" />
                  <span>
                    Queue Size: {formatBytes(images.reduce((acc, img) => acc + img.originalSize, 0))} Total
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {images.some(img => img.status === 'done') && (
                    <button
                      type="button"
                      onClick={handleDownloadAllZip}
                      className="bg-gray-800 hover:bg-gray-700 text-gray-100 font-bold px-4 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-gray-700/80"
                    >
                      <Download className="w-4 h-4" /> Download All (.zip)
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={convertAllPending}
                    disabled={batchProcessing || images.every(img => img.status === 'done')}
                    className="flex-1 sm:flex-initial bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-gray-900 font-extrabold px-5 py-2 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md active:scale-95"
                  >
                    {batchProcessing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Crunching sizes...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-3.5 h-3.5" />
                        Convert All Pending
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Live Saving Analytics Showcase */}
          {savingsStats.original > 0 && savingsStats.saved > 0 && (
            <div className="bg-gradient-to-r from-green-500/10 via-emerald-500/10 to-teal-500/10 border border-green-500/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/20 text-green-400 rounded-lg shrink-0">
                  <HardDrive className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-gray-200">Local Hard Drive Bytes Saved!</h4>
                  <p className="text-[11px] text-gray-400">Your browser compressed sizes with high-fidelity canvas packing.</p>
                </div>
              </div>
              <div className="text-right sm:text-right flex items-baseline sm:flex-col justify-between sm:justify-start">
                <span className="text-[10px] text-gray-400 mr-2 sm:mr-0">Storage Saved</span>
                <div className="flex items-baseline gap-1.5 justify-end">
                  <span className="text-xl font-extrabold text-green-400 font-mono">
                    {formatBytes(savingsStats.original - savingsStats.saved)}
                  </span>
                  <span className="text-xs text-green-500 font-bold bg-green-500/15 px-1.5 py-0.5 rounded">
                    -{Math.round((1 - savingsStats.saved / savingsStats.original) * 100)}% Small
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Mini Help Section */}
          <div className="bg-gray-900/40 border border-gray-850 p-4 rounded-2xl text-xs text-gray-400 space-y-2">
            <h4 className="font-bold text-gray-300 flex items-center gap-1">
              <HelpCircle className="w-4 h-4 text-amber-500" />
              Frequently Asked Conversion Questions
            </h4>
            <ul className="space-y-1.5 pl-4 list-disc">
              <li>How are my high-res files processed? <strong className="text-gray-300 font-normal">Everything runs offline in memory locally within your browser canvas container. Files never touch secondary servers, guaranteeing absolute file speed and client-side privacy.</strong></li>
              <li>Wait, how do I save automatically in many extensions? <strong className="text-gray-300 font-normal">Under Pro, you can click "Auto-Save All Extensions" to instantly download a compiled package containing the PNG, JPG, and WebP iterations concurrently.</strong></li>
              <li>What is the resolution scale restriction? <strong className="text-gray-300 font-normal">Free limits dimensions to standard Full HD (1920p bounds) to optimize thread metrics. Pro tier unlocks infinite scaling up to 8K.</strong></li>
            </ul>
          </div>
        </section>

        {/* RIGHT COMPONENT: Global Batch Settings Card */}
        <aside className="lg:col-span-5 h-fit lg:sticky lg:top-20">
          <BatchControls
            settings={globalSettings}
            onChangeSettings={(updates) => setGlobalSettings(prev => ({ ...prev, ...updates }))}
            userPlan={userPlan}
            onOpenPremium={() => setIsPremiumOpen(true)}
          />
        </aside>

      </main>

      {/* Subscription Simulation Drawer */}
      <AnimatePresence>
        {isPremiumOpen && (
          <PremiumModal
            isOpen={isPremiumOpen}
            onClose={() => setIsPremiumOpen(false)}
            userPlan={userPlan}
            onUpgrade={handleUpgrade}
          />
        )}
      </AnimatePresence>

      {/* Silent footer credit line */}
      <footer className="border-t border-gray-900 bg-gray-950 py-6 mt-12 text-center text-xs text-gray-650">
        <p>© 2026 Image Size Converter. Secured by hardware acceleration client pipelines.</p>
      </footer>
    </div>
  );
}
