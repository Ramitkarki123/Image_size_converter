import React, { useState, useEffect, useRef } from 'react';
import { Crop, RefreshCw, Maximize, Check, X, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import { ProcessingSettings } from '../types';

interface ImageCropperProps {
  imageUrl: string;
  settings: ProcessingSettings;
  onChangeSettings: (updates: Partial<ProcessingSettings>) => void;
  onClose: () => void;
}

export default function ImageCropper({ imageUrl, settings, onChangeSettings, onClose }: ImageCropperProps) {
  const [aspect, setAspect] = useState<'free' | '1:1' | '16:9' | '4:3' | '9:16'>('free');
  
  // Local crop values in percentages (0 to 100)
  const [left, setLeft] = useState(settings.cropX);
  const [top, setTop] = useState(settings.cropY);
  const [width, setWidth] = useState(settings.cropW);
  const [height, setHeight] = useState(settings.cropH);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Load image
  useEffect(() => {
    const img = new Image();
    img.src = imageUrl;
    img.onload = () => {
      imgRef.current = img;
      drawCropPreview();
    };
  }, [imageUrl, left, top, width, height]);

  const drawCropPreview = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // We want the preview box to draw the source image, with a shaded overlay 
    // on top of the uncropped region, and a glowing highlight on the crop region.
    const canvasW = canvas.width;
    const canvasH = canvas.height;
    
    ctx.clearRect(0, 0, canvasW, canvasH);
    
    // Draw base fully visible image first
    ctx.drawImage(img, 0, 0, canvasW, canvasH);

    // Draw dark semi-transparent tint overall
    ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Calculate crop box coordinates in pixels relative to canvas size
    const pX = (left / 100) * canvasW;
    const pY = (top / 100) * canvasH;
    const pW = (width / 100) * canvasW;
    const pH = (height / 100) * canvasH;

    // Restore transparent "window" at crop region
    ctx.save();
    ctx.beginPath();
    ctx.rect(pX, pY, pW, pH);
    ctx.clip();
    // Draw original clear image into clip
    ctx.drawImage(img, 0, 0, canvasW, canvasH);
    ctx.restore();

    // Draw bright glowing boundary outline
    ctx.strokeStyle = '#f59e0b'; // Amber-500
    ctx.lineWidth = 2.5;
    ctx.strokeRect(pX, pY, pW, pH);

    // Draw little inner hash grid marks (Figma/Photoshop crop feel)
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
    ctx.lineWidth = 1;
    // Third grids
    ctx.beginPath();
    ctx.moveTo(pX + pW / 3, pY);
    ctx.lineTo(pX + pW / 3, pY + pH);
    ctx.moveTo(pX + (pW / 3) * 2, pY);
    ctx.lineTo(pX + (pW / 3) * 2, pY + pH);

    ctx.moveTo(pX, pY + pH / 3);
    ctx.lineTo(pX + pW, pY + pH / 3);
    ctx.moveTo(pX, pY + (pH / 3) * 2);
    ctx.lineTo(pX + pW, pY + (pH / 3) * 2);
    ctx.stroke();
  };

  // Adjust crop aspect ratio triggers
  const applyPresetAspect = (ratio: typeof aspect) => {
    setAspect(ratio);
    let newW = width;
    let newH = height;
    
    if (ratio === '1:1') {
      const min = Math.min(width, height);
      newW = min;
      newH = min;
    } else if (ratio === '16:9') {
      newH = Math.min(height, (width * 9) / 16);
      newW = (newH * 16) / 9;
    } else if (ratio === '4:3') {
      newH = Math.min(height, (width * 3) / 4);
      newW = (newH * 4) / 3;
    } else if (ratio === '9:16') {
      newW = Math.min(width, (height * 9) / 16);
      newH = (newW * 16) / 9;
    }

    // Adjust left/top such that box is centered or compliant
    const remainderW = 100 - newW;
    const remainderH = 100 - newH;
    
    setLeft(Math.max(0, Math.floor(remainderW / 2)));
    setTop(Math.max(0, Math.floor(remainderH / 2)));
    setWidth(Math.max(5, Math.floor(newW)));
    setHeight(Math.max(5, Math.floor(newH)));
  };

  const handleApplyCrop = () => {
    onChangeSettings({
      cropActive: true,
      cropX: left,
      cropY: top,
      cropW: width,
      cropH: height
    });
    onClose();
  };

  const handleResetCrop = () => {
    setLeft(0);
    setTop(0);
    setWidth(100);
    setHeight(100);
    setAspect('free');
    onChangeSettings({
      cropActive: false,
      cropX: 0,
      cropY: 0,
      cropW: 100,
      cropH: 100
    });
  };

  // Safe checks for sliders to not go over bounds
  const updateLeft = (val: number) => {
    const nextLeft = val;
    let nextW = width;
    if (nextLeft + nextW > 100) {
      nextW = 100 - nextLeft;
    }
    setLeft(nextLeft);
    setWidth(Math.max(5, nextW));
  };

  const updateWidth = (val: number) => {
    if (left + val > 100) {
      setWidth(100 - left);
    } else {
      setWidth(val);
    }
  };

  const updateTop = (val: number) => {
    const nextTop = val;
    let nextH = height;
    if (nextTop + nextH > 100) {
      nextH = 100 - nextTop;
    }
    setTop(nextTop);
    setHeight(Math.max(5, nextH));
  };

  const updateHeight = (val: number) => {
    if (top + val > 100) {
      setHeight(100 - top);
    } else {
      setHeight(val);
    }
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 space-y-5 shadow-lg">
      <div className="flex items-center justify-between border-b border-gray-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-amber-500/10 text-amber-500 rounded-lg">
            <Crop className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-gray-200 text-sm">Target Boundary Cropper</h4>
            <p className="text-xs text-gray-400">Crop, isolate, and save targeted sections locally</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-200 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Interactive Canvas Stage */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center bg-gray-950 p-4 rounded-xl border border-gray-800 min-h-[300px]">
          <canvas
            ref={canvasRef}
            width={400}
            height={300}
            className="max-w-full h-auto bg-gray-900 rounded border border-gray-800 pointer-events-none"
          />
          <div className="text-[10px] text-gray-500 mt-2 text-center">
            Crop Area: {left}% Left, {top}% Top with size {width}% × {height}%
          </div>
        </div>

        {/* Sliders and Presets */}
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-400 block mb-2">
              Aspect Ratio Presets
            </label>
            <div className="grid grid-cols-3 gap-1.5 text-xs">
              {(['free', '1:1', '16:9', '4:3', '9:16'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => applyPresetAspect(r)}
                  className={`py-1.5 rounded font-medium border uppercase transition-all ${
                    aspect === r
                      ? 'border-amber-400 text-amber-400 bg-amber-400/5'
                      : 'border-gray-850 text-gray-400 bg-gray-800/40 hover:bg-gray-800'
                  }`}
                >
                  {r === 'free' ? 'Custom' : r}
                </button>
              ))}
              <button
                type="button"
                onClick={handleResetCrop}
                className="py-1.5 rounded font-semibold border border-red-500/20 text-red-400 bg-red-405/5 hover:bg-red-500/10 text-center uppercase"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="space-y-3.5 border-t border-gray-800/85 pt-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">Horizontal Start Position (X)</span>
                <span className="text-amber-400 font-mono font-medium">{left}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="95"
                value={left}
                onChange={(e) => updateLeft(parseInt(e.target.value))}
                className="w-full accent-amber-500 h-1 rounded-lg cursor-pointer bg-gray-800"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">Crop Box Width</span>
                <span className="text-amber-400 font-mono font-medium">{width}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                value={width}
                disabled={aspect !== 'free'}
                onChange={(e) => updateWidth(parseInt(e.target.value))}
                className="w-full accent-amber-500 h-1 rounded-lg cursor-pointer bg-gray-800 disabled:opacity-40"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">Vertical Start Position (Y)</span>
                <span className="text-amber-400 font-mono font-medium">{top}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="95"
                value={top}
                onChange={(e) => updateTop(parseInt(e.target.value))}
                className="w-full accent-amber-500 h-1 rounded-lg cursor-pointer bg-gray-800"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">Crop Box Height</span>
                <span className="text-amber-400 font-mono font-medium">{height}%</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                value={height}
                disabled={aspect !== 'free'}
                onChange={(e) => updateHeight(parseInt(e.target.value))}
                className="w-full accent-amber-500 h-1 rounded-lg cursor-pointer bg-gray-800 disabled:opacity-40"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="button"
              onClick={handleApplyCrop}
              className="flex-1 bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold py-2 rounded-lg text-xs transition-colors flex items-center justify-center gap-1 shadow-md"
            >
              <Check className="w-4 h-4" /> Apply Selection
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-700 bg-gray-800 text-gray-200 rounded-lg text-xs hover:bg-gray-700 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
