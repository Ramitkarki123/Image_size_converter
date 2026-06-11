export interface ProcessedImage {
  id: string;
  name: string;
  originalSize: number;
  originalWidth: number;
  originalHeight: number;
  type: string; // original MIME type (e.g. 'image/png')
  file: File;
  previewUrl: string;
  
  // Adjusted options specific to this file or overridden
  width: number;
  height: number;
  quality: number; // 0 to 100
  format: 'jpeg' | 'png' | 'webp' | 'gif';
  
  // Status and results
  status: 'pending' | 'processing' | 'done' | 'error';
  processedSize?: number;
  processedUrl?: string; // Data URL or Object URL
  errorMsg?: string;
}

export interface ProcessingSettings {
  resizeType: 'percentage' | 'custom' | 'longest-edge';
  scalePercentage: number;
  customWidth: number;
  customHeight: number;
  longestEdge: number;
  ratioLocked: boolean;
  targetFormat: 'jpeg' | 'png' | 'webp' | 'gif' | 'original';
  quality: number; // 1-100
  
  // Adjustments & Effects
  brightness: number; // -100 to 100 (0 default)
  contrast: number; // -100 to 100 (0 default)
  saturation: number; // -100 to 100 (0 default)
  rotation: number; // 0, 90, 180, 270 degrees
  flipHorizontal: boolean;
  flipVertical: boolean;
  grayscale: boolean;
  sepia: boolean;
  blur: number; // px (0 = none)
  
  // Watermark
  watermarkText: string;
  watermarkColor: string; // hex
  watermarkOpacity: number; // 0 to 1
  watermarkSize: number; // px
  watermarkPosition: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

  // Crop settings
  cropActive: boolean;
  cropX: number; // percentage or px
  cropY: number;
  cropW: number;
  cropH: number;
}

export type PresetType = 'none' | 'optimize-web' | 'hd-fidelity' | 'social-instagram' | 'email-sharing' | 'thumbnail-square';

export interface UserPlan {
  isPremium: boolean;
  tier: 'free' | 'premium';
  convertedCount: number;
}
