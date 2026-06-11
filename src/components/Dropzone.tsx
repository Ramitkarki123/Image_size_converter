import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, Sparkles, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { UserPlan } from '../types';

interface DropzoneProps {
  onFilesSelected: (files: FileList) => void;
  userPlan: UserPlan;
  onOpenPremium: () => void;
}

export default function Dropzone({ onFilesSelected, userPlan, onOpenPremium }: DropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFilesSelected(e.target.files);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div 
      id="dropzone-container"
      className="w-full"
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        id="image-file-input"
      />
      
      <motion.div
        whileHover={{ scale: 1.005 }}
        whileTap={{ scale: 0.995 }}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={triggerFileInput}
        className={`relative w-full border-2 border-dashed rounded-2xl p-8 md:p-12 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center min-h-[260px] ${
          isDragActive 
            ? "border-amber-400 bg-amber-500/5 shadow-inner" 
            : "border-gray-700 bg-gray-800/40 hover:border-gray-500 hover:bg-gray-800/60"
        }`}
      >
        {/* Absolute Ribbon */}
        <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-gray-900/80 px-2.5 py-1 rounded-full border border-gray-700 text-xs text-gray-400 font-medium select-none">
          <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping"></span>
          100% Client-Side Privacy
        </div>

        <div className="bg-gray-900/60 p-4 rounded-full mb-4 border border-gray-700 shadow-md text-amber-400 transition-transform group-hover:scale-110">
          <Upload className="w-10 h-10 stroke-[1.5]" />
        </div>

        <h3 className="text-lg font-bold text-gray-100 tracking-tight">
          Drag & Drop your high-res images here
        </h3>
        
        <p className="text-sm text-gray-400 mt-2 max-w-sm">
          or <span className="text-amber-400 font-semibold underline">browse file explorer</span> to convert format, compress quality, or resize dimensions.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 mt-6 text-xs text-gray-500">
          <span className="bg-gray-900 px-2.5 py-1 rounded border border-gray-800">PNG</span>
          <span className="bg-gray-900 px-2.5 py-1 rounded border border-gray-800 font-mono">JPEG / JPG</span>
          <span className="bg-gray-900 px-2.5 py-1 rounded border border-gray-800">WEBP</span>
          <span className="bg-gray-900 px-2.5 py-1 rounded border border-gray-800 font-semibold">GIF</span>
        </div>

        {!userPlan.isPremium && (
          <div className="mt-6 flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs px-3.5 py-2 rounded-lg max-w-md">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Free tier converts up to 2 files at a time (Capped at 1920p). 
              <button 
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenPremium();
                }}
                className="underline hover:text-amber-200 font-bold ml-1"
              >
                Go Premium
              </button> to unlock Unlimited and multi-extension auto-saves!
            </span>
          </div>
        )}
      </motion.div>
    </div>
  );
}
