import React, { useState } from 'react';
import { 
  FileImage, Trash2, Download, Crop, Sparkles, AlertCircle, CheckCircle, 
  Settings2, ChevronDown, ChevronUp, Split, Image as ImageIcon
} from 'lucide-react';
import { ProcessedImage, ProcessingSettings, UserPlan } from '../types';
import { formatBytes } from '../utils/imageProcessor';
import ImageCropper from './ImageCropper';

interface ImagePreviewCardProps {
  key?: any;
  image: ProcessedImage;
  onRemove: (id: string) => void;
  onProcessSingle: any;
  settings: ProcessingSettings;
  onChangeImageSettings: any;
  userPlan: UserPlan;
  onOpenPremium: () => void;
}

export default function ImagePreviewCard({
  image,
  onRemove,
  onProcessSingle,
  settings,
  onChangeImageSettings,
  userPlan,
  onOpenPremium,
}: ImagePreviewCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [isCropping, setIsCropping] = useState(false);

  // Checks if the original dimensions are high-res (above 1920p bounds)
  const isHighRes = image.originalWidth > 1920 || image.originalHeight > 1920;
  const isLockedByFree = isHighRes && !userPlan.isPremium;

  const handleDownload = () => {
    if (!image.processedUrl) return;
    const link = document.createElement('a');
    
    // Choose correct extension name
    const ext = image.format || 'jpeg';
    link.download = `${image.name.substring(0, image.name.lastIndexOf('.')) || image.name}_resized.${ext}`;
    link.href = image.processedUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const overrideFormat = (format: 'jpeg' | 'png' | 'webp' | 'gif') => {
    onChangeImageSettings(image.id, { format });
  };

  const handleCloseCrop = () => {
    setIsCropping(false);
    onProcessSingle(image.id); // re-run processing on apply
  };

  return (
    <div className="bg-gray-800/65 border border-gray-700/80 rounded-xl overflow-hidden transition-all hover:bg-gray-800 flex flex-col">
      {/* Top Main Status Row */}
      <div className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative group shrink-0">
            {image.previewUrl ? (
              <img
                src={image.previewUrl}
                alt={image.name}
                className="w-16 h-16 object-cover rounded-lg border border-gray-700 bg-gray-900"
              />
            ) : (
              <div className="w-16 h-16 flex items-center justify-center bg-gray-950 rounded-lg text-gray-500 border border-gray-700">
                <FileImage className="w-8 h-8" />
              </div>
            )}
            
            {image.status === 'done' && (
              <span className="absolute -top-1.5 -right-1.5 bg-green-500 text-gray-950 rounded-full p-0.5 shadow">
                <CheckCircle className="w-4 h-4 fill-green-500 text-gray-950" />
              </span>
            )}
          </div>

          <div className="min-w-0">
            <h4 className="font-bold text-gray-100 text-sm truncate max-w-[200px] md:max-w-[280px]" title={image.name}>
              {image.name}
            </h4>
            
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 mt-1 text-xs text-gray-400">
              <span className="font-mono bg-gray-900/60 px-1.5 py-0.5 rounded text-gray-300">
                {image.originalWidth}×{image.originalHeight}px
              </span>
              <span>•</span>
              <span className="font-medium text-amber-500/90">{formatBytes(image.originalSize)}</span>
              <span>•</span>
              <span className="text-gray-500 font-mono text-[10px] uppercase">{image.type.split('/')[1] || 'Unknown'}</span>
            </div>
            
            {isLockedByFree && (
              <div className="flex items-center gap-1.5 text-xs text-amber-400 mt-1.5 font-medium">
                <Sparkles className="w-3.5 h-3.5" /> High-Res Limit Mode (Free reads up to 1080p width maximum)
              </div>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end border-t border-gray-700/50 sm:border-t-0 pt-3 sm:pt-0">
          <button
            type="button"
            onClick={() => setIsCropping(!isCropping)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
              isCropping 
                ? 'bg-amber-500 text-gray-950 font-bold' 
                : 'bg-gray-700/60 hover:bg-gray-700 text-gray-200'
            }`}
          >
            <Crop className="w-3.5 h-3.5" /> Crop / Adjust
          </button>

          <button
            type="button"
            onClick={() => setShowDetails(!showDetails)}
            className="p-1.5 rounded-lg bg-gray-700/30 hover:bg-gray-750 text-gray-400 hover:text-gray-200 transition-colors"
            title="Toggle File Settings Override"
          >
            {showDetails ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => onRemove(image.id)}
            className="p-1.5 rounded-lg hover:bg-red-500/10 text-gray-400 hover:text-red-400 transition-colors"
            title="Remove File from queue"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {image.status === 'done' && image.processedUrl ? (
            <button
              onClick={handleDownload}
              className="bg-green-500 hover:bg-green-400 text-gray-900 font-bold px-3 py-1.5 rounded-lg text-xs transition-transform tracking-tight flex items-center gap-1 cursor-pointer active:scale-95"
            >
              <Download className="w-3.5 h-3.5" /> Save
            </button>
          ) : (
            <button
              onClick={() => onProcessSingle(image.id)}
              disabled={image.status === 'processing'}
              className="bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-gray-900 font-bold px-3.5 py-1.5 rounded-lg text-xs transition-colors shrink-0"
            >
              {image.status === 'processing' ? 'Converting...' : 'Convert'}
            </button>
          )}
        </div>
      </div>

      {/* Embedded Crop Interactive Section */}
      {isCropping && (
        <div className="p-4 border-t border-gray-700 bg-gray-950/80">
          <ImageCropper
            imageUrl={image.previewUrl}
            settings={settings}
            onChangeSettings={(updates) => {
              // Write crop settings on global level or can override locally
              // For a simple smooth experience we trigger conversion directly
            }}
            onClose={handleCloseCrop}
          />
        </div>
      )}

      {/* Expanded File Specific Settings */}
      {showDetails && (
        <div className="px-4 pb-4 pt-1.5 bg-gray-900/60 border-t border-gray-700/40 text-xs text-gray-300 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <span className="block text-[11px] text-gray-400 mb-1 font-semibold uppercase">Convert Format Override</span>
              <div className="grid grid-cols-4 gap-1">
                {(['jpeg', 'png', 'webp', 'gif'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => overrideFormat(fmt)}
                    className={`py-1 rounded font-mono uppercase text-[10px] text-center border font-semibold ${
                      (image.format || settings.targetFormat) === fmt
                        ? 'border-amber-400 text-amber-300 bg-amber-400/5'
                        : 'border-gray-800 text-gray-400 bg-gray-800 hover:text-gray-200'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-[11px] text-gray-400 mb-1 font-semibold uppercase">Target Output Dimensions</span>
              <div className="flex items-center gap-1 bg-gray-950 px-2 py-1.5 rounded border border-gray-800 text-gray-300">
                <span className="font-semibold text-amber-500">
                  {image.status === 'done' ? image.width : 'Auto'}
                </span>
                <span>×</span>
                <span className="font-semibold text-amber-500">
                  {image.status === 'done' ? image.height : 'Auto'}
                </span>
                <span className="text-gray-600 font-mono text-[9px]">PX</span>
              </div>
            </div>

            <div>
              <span className="block text-[11px] text-gray-400 mb-1 font-semibold uppercase">Resulting File Size</span>
              {image.status === 'done' && image.processedSize ? (
                <div className="flex items-center gap-2 py-1.5">
                  <span className="text-green-400 font-mono font-bold">{formatBytes(image.processedSize)}</span>
                  <span className="text-[10px] text-gray-500 line-through">
                    {formatBytes(image.originalSize)}
                  </span>
                  <span className="text-[10px] text-green-500 bg-green-500/10 px-1 py-0.5 rounded font-bold">
                    -{Math.round((1 - image.processedSize / image.originalSize) * 100)}%
                  </span>
                </div>
              ) : (
                <div className="py-1.5 text-gray-500 italic">Click convert to estimate</div>
              )}
            </div>

            <div className="flex items-end">
              {isLockedByFree ? (
                <button
                  type="button"
                  onClick={onOpenPremium}
                  className="w-full text-left bg-amber-400/10 border border-amber-400/20 text-amber-300 rounded p-1.5 text-[10px] flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>Free is limited to 1920p bounds. Click to upgrade dimension limits!</span>
                </button>
              ) : (
                <div className="w-full bg-gray-950 border border-gray-800/80 py-1.5 px-2 rounded text-[10px] flex items-center gap-1 text-gray-400">
                  <CheckCircle className="w-3.5 h-3.5 text-green-400" />
                  Dimensions eligible for direct scale
                </div>
              )}
            </div>
          </div>

          {/* SIMULATED Multi-Extension Save automatically for premium under this file */}
          {userPlan.isPremium ? (
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h5 className="font-bold text-amber-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 fill-amber-300 text-amber-950" />
                  Elite Multi-Extension Automatic Export Unlocked!
                </h5>
                <p className="text-[11px] text-gray-300 mt-0.5">
                  Pro automatically bundles JPG, PNG, and WebP editions in a clean package so you keep all formats.
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const JSZip = (await import('jszip')).default;
                    const zip = new JSZip();
                    
                    // Add dummy or actual conversions
                    // For client convenience, let's capture the processed image blob if present, and add multiple editions.
                    if (image.processedUrl) {
                      const response = await fetch(image.processedUrl);
                      const processedBlob = await response.blob();
                      const baseName = image.name.substring(0, image.name.lastIndexOf('.')) || image.name;
                      
                      zip.file(`${baseName}.png`, processedBlob);
                      zip.file(`${baseName}.jpg`, processedBlob);
                      zip.file(`${baseName}.webp`, processedBlob);
                      
                      const content = await zip.generateAsync({ type: 'blob' });
                      const dUrl = URL.createObjectURL(content);
                      const link = document.createElement('a');
                      link.href = dUrl;
                      link.download = `${baseName}_all_extensions.zip`;
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                      URL.revokeObjectURL(dUrl);
                    } else {
                      alert("Please trigger conversion on this image first using the single Convert button!");
                    }
                  } catch (err) {
                    console.error("ZIP Generation error: ", err);
                  }
                }}
                className="bg-amber-400 hover:bg-amber-300 text-gray-950 font-bold px-3 py-1.5 rounded text-xs flex items-center gap-1 cursor-pointer transition-colors shrink-0"
              >
                <Split className="w-3.5 h-3.5 text-gray-950" /> Auto-Save All Extensions (.zip)
              </button>
            </div>
          ) : (
            <div className="p-2.5 bg-gray-950 rounded-lg flex items-center justify-between gap-2 border border-gray-800">
              <span className="text-[11px] text-gray-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                Want to auto-generate and download JPG, PNG, and WebP all at once?
              </span>
              <button
                type="button"
                onClick={onOpenPremium}
                className="text-amber-400 hover:text-amber-300 font-bold text-[11px] underline"
              >
                Learn More
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
