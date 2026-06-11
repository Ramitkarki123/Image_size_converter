import { ProcessingSettings } from '../types';

/**
 * Loads an image file into an HTMLImageElement
 */
export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(new Error('Failed to load image: ' + e));
    img.src = url;
  });
}

/**
 * Formats bytes to standard human-readable size
 */
export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

interface ProcessOutput {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  size: number;
}

/**
 * Processes a single image file through HTML5 Canvas
 */
export async function processImage(
  file: File,
  settings: ProcessingSettings
): Promise<ProcessOutput> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    
    // 1. Calculate original and scaled dimensions
    const origW = img.naturalWidth;
    const origH = img.naturalHeight;
    
    let targetW = origW;
    let targetH = origH;

    // Apply scaling settings
    if (settings.cropActive) {
      // If crop is active, start with crop width/height as base size
      const cropPxW = (settings.cropW / 100) * origW;
      const cropPxH = (settings.cropH / 100) * origH;
      targetW = cropPxW;
      targetH = cropPxH;
    }

    if (settings.resizeType === 'percentage') {
      const scale = settings.scalePercentage / 100;
      targetW = Math.max(1, Math.round(targetW * scale));
      targetH = Math.max(1, Math.round(targetH * scale));
    } else if (settings.resizeType === 'custom') {
      targetW = settings.customWidth || targetW;
      targetH = settings.customHeight || targetH;
    } else if (settings.resizeType === 'longest-edge') {
      const edge = settings.longestEdge;
      if (origW > origH) {
        if (origW > edge) {
          targetW = edge;
          targetH = Math.round((origH * edge) / origW);
        }
      } else {
        if (origH > edge) {
          targetH = edge;
          targetW = Math.round((origW * edge) / origH);
        }
      }
    }

    // Determine Canvas container size taking rotation into account (90 / 270 degrees swap sizes)
    const isSwapped = settings.rotation === 90 || settings.rotation === 270;
    const canvasW = isSwapped ? targetH : targetW;
    const canvasH = isSwapped ? targetW : targetH;

    // Create Canvas and Graphics Context
    const canvas = document.createElement('canvas');
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not create Canvas 2D context.');
    }

    // Configure filter string prior to drawing
    // Formula adjustments to make them user-friendly:
    // Brightness: default 0, maps to 100%. -50 maps to 50%, 50 maps to 150%
    const bProp = 100 + settings.brightness;
    // Contrast: default 0, maps to 100%. -50 maps to 50%, 50 maps to 150%
    const cProp = 100 + settings.contrast;
    // Saturation: default 0, maps to 100%. -50 maps to 50%, 50 maps to 150%
    const sProp = 100 + settings.saturation;
    const grayscaleStr = settings.grayscale ? 'grayscale(100%)' : 'grayscale(0%)';
    const sepiaStr = settings.sepia ? 'sepia(100%)' : 'sepia(0%)';
    const blurStr = settings.blur > 0 ? `blur(${settings.blur}px)` : '';
    
    ctx.filter = `brightness(${bProp}%) contrast(${cProp}%) saturate(${sProp}%) ${grayscaleStr} ${sepiaStr} ${blurStr}`.trim();

    // 2. Perform transformations (Translation, rotation, and flipping)
    ctx.translate(canvasW / 2, canvasH / 2);

    if (settings.rotation > 0) {
      ctx.rotate((settings.rotation * Math.PI) / 180);
    }
    
    const scaleX = settings.flipHorizontal ? -1 : 1;
    const scaleY = settings.flipVertical ? -1 : 1;
    ctx.scale(scaleX, scaleY);

    // 3. Draw image inside transformation boundaries
    // Crop boundaries
    const sourceX = settings.cropActive ? (settings.cropX / 100) * origW : 0;
    const sourceY = settings.cropActive ? (settings.cropY / 100) * origH : 0;
    const sourceW = settings.cropActive ? (settings.cropW / 100) * origW : origW;
    const sourceH = settings.cropActive ? (settings.cropH / 100) * origH : origH;

    // Offset coordinates to make the center of drawn image match translate coordinates (0, 0)
    const drawW = targetW;
    const drawH = targetH;
    const drawX = -drawW / 2;
    const drawY = -drawH / 2;

    ctx.drawImage(
      img,
      sourceX, sourceY, sourceW, sourceH, // source crop
      drawX, drawY, drawW, drawH // dest resize
    );

    // Reset filters and transformations to write watermark normally on absolute unrotated canvas space
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.filter = 'none';

    // 4. Overprinting Watermark
    if (settings.watermarkText.trim() !== '') {
      ctx.fillStyle = settings.watermarkColor;
      ctx.globalAlpha = settings.watermarkOpacity;
      
      const fontSize = Math.max(10, Math.round((settings.watermarkSize / 1000) * Math.min(canvasW, canvasH) * 2.5));
      ctx.font = `bold ${fontSize}px "Inter", sans-serif`;
      
      const margin = fontSize * 1.2;
      const text = settings.watermarkText;
      const metrics = ctx.measureText(text);
      const textWidth = metrics.width;
      
      let x = canvasW / 2 - textWidth / 2;
      let y = canvasH / 2 + fontSize / 3;

      switch (settings.watermarkPosition) {
        case 'top-left':
          x = margin;
          y = margin + fontSize / 2;
          break;
        case 'top-right':
          x = canvasW - textWidth - margin;
          y = margin + fontSize / 2;
          break;
        case 'bottom-left':
          x = margin;
          y = canvasH - margin;
          break;
        case 'bottom-right':
          x = canvasW - textWidth - margin;
          y = canvasH - margin;
          break;
        case 'center':
        default:
          x = canvasW / 2 - textWidth / 2;
          y = canvasH / 2 + fontSize / 3;
          break;
      }

      ctx.fillText(text, x, y);
      ctx.globalAlpha = 1.0; // restore
    }

    // 5. Select export MIME type and quality
    let exportType = 'image/jpeg';
    const reqForm = settings.targetFormat === 'original' ? file.type : `image/${settings.targetFormat}`;
    
    if (reqForm.includes('png')) {
      exportType = 'image/png';
    } else if (reqForm.includes('webp')) {
      exportType = 'image/webp';
    } else if (reqForm.includes('gif')) {
      exportType = 'image/gif';
    } else if (reqForm.includes('jpeg') || reqForm.includes('jpg')) {
      exportType = 'image/jpeg';
    } else {
      exportType = reqForm; // fallback
    }

    const exportQuality = settings.quality / 100;

    // Convert canvas to Blob
    const blob = await new Promise<Blob>((resolveBlob, rejectBlob) => {
      canvas.toBlob(
        (b) => {
          if (b) {
            resolveBlob(b);
          } else {
            rejectBlob(new Error('Failed to convert canvas to blob'));
          }
        },
        exportType,
        exportQuality
      );
    });

    const dataUrl = URL.createObjectURL(blob);

    return {
      blob,
      dataUrl,
      width: canvasW,
      height: canvasH,
      size: blob.size,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
