import React, { useState } from 'react';
import { 
  Sliders, Image as ImageIcon, Sparkles, Smile, Filter, RefreshCw, Type, 
  Settings, Zap, Save, RefreshCcw, Layers, Compass
} from 'lucide-react';
import { ProcessingSettings, PresetType, UserPlan } from '../types';

interface BatchControlsProps {
  settings: ProcessingSettings;
  onChangeSettings: (updates: Partial<ProcessingSettings>) => void;
  userPlan: UserPlan;
  onOpenPremium: () => void;
}

export default function BatchControls({
  settings,
  onChangeSettings,
  userPlan,
  onOpenPremium,
}: BatchControlsProps) {
  const [activeTab, setActiveTab] = useState<'resize' | 'effects' | 'watermark'>('resize');

  // Trigger preset configuration adjustments
  const handleApplyPreset = (preset: PresetType) => {
    switch (preset) {
      case 'optimize-web':
        onChangeSettings({
          resizeType: 'percentage',
          scalePercentage: 60,
          targetFormat: 'webp',
          quality: 75,
          grayscale: false,
          sepia: false,
          blur: 0,
          brightness: 0,
          contrast: 0,
        });
        break;
      case 'hd-fidelity':
        onChangeSettings({
          resizeType: 'percentage',
          scalePercentage: 100,
          targetFormat: 'png',
          quality: 100,
          grayscale: false,
          sepia: false,
          blur: 0,
          brightness: 2,
          contrast: 5,
        });
        break;
      case 'social-instagram':
        onChangeSettings({
          resizeType: 'longest-edge',
          longestEdge: 1080,
          targetFormat: 'jpeg',
          quality: 85,
          brightness: 5,
          contrast: 8,
          saturation: 5,
        });
        break;
      case 'email-sharing':
        onChangeSettings({
          resizeType: 'percentage',
          scalePercentage: 40,
          targetFormat: 'jpeg',
          quality: 60,
          grayscale: false,
          sepia: false,
          blur: 0,
        });
        break;
      case 'thumbnail-square':
        // square crop can be simulated
        onChangeSettings({
          resizeType: 'longest-edge',
          longestEdge: 300,
          targetFormat: 'webp',
          quality: 80,
        });
        break;
      case 'none':
      default:
        onChangeSettings({
          resizeType: 'percentage',
          scalePercentage: 80,
          targetFormat: 'webp',
          quality: 80,
          brightness: 0,
          contrast: 0,
          saturation: 0,
          grayscale: false,
          sepia: false,
          blur: 0,
        });
        break;
    }
  };

  const setResizeType = (type: ProcessingSettings['resizeType']) => {
    onChangeSettings({ resizeType: type });
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-xl text-gray-100 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 bg-gray-950 border-b border-gray-850 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sliders className="w-5 h-5 text-amber-500" />
          <h3 className="font-extrabold text-sm tracking-tight text-white uppercase">
            Global Converter Studio
          </h3>
        </div>
        <div className="text-[10px] text-amber-400 font-bold bg-amber-400/10 px-2 py-0.5 rounded-full border border-amber-500/15">
          {userPlan.tier === 'premium' ? '🎨 PRO LICENSE ACTIVE' : 'FREE MODE'}
        </div>
      </div>

      {/* Preset Row */}
      <div className="p-3 bg-gray-850/60 border-b border-gray-850 flex flex-col gap-2">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
          <Compass className="w-3.5 h-3.5 text-amber-500" />
          Preconfigured Output Templates
        </span>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => handleApplyPreset('optimize-web')}
            className="text-[11px] font-medium bg-gray-900 hover:bg-gray-800 text-gray-300 px-2.5 py-1.5 rounded-lg border border-gray-800 transition-colors"
          >
            🕸️ Web Optimize (WebP)
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset('hd-fidelity')}
            className="text-[11px] font-medium bg-gray-900 hover:bg-gray-800 text-gray-300 px-2.5 py-1.5 rounded-lg border border-gray-800 transition-colors"
          >
            🖼️ HD Max Lossless (PNG)
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset('social-instagram')}
            className="text-[11px] font-medium bg-gray-900 hover:bg-gray-800 text-gray-300 px-2.5 py-1.5 rounded-lg border border-gray-800 transition-colors"
          >
            📸 Instagram Feed (1080px)
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset('email-sharing')}
            className="text-[11px] font-medium bg-gray-900 hover:bg-gray-800 text-gray-300 px-2.5 py-1.5 rounded-lg border border-gray-800 transition-colors"
          >
            ✉️ Email Friendly (Light JPG)
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset('none')}
            className="text-[11px] font-medium bg-gray-800 hover:bg-gray-700 text-red-400 px-2.5 py-1.5 rounded-lg border border-gray-700 transition-colors"
            title="Reset to default settings"
          >
            🔄 Reset Custom
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 bg-gray-950/40 border-b border-gray-850 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('resize')}
          className={`py-2.5 text-center border-b-2 transition-all ${
            activeTab === 'resize'
              ? 'border-amber-400 text-amber-400 bg-amber-400/5'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          📏 Resize & Extension
        </button>
        <button
          onClick={() => setActiveTab('effects')}
          className={`py-2.5 text-center border-b-2 transition-all ${
            activeTab === 'effects'
              ? 'border-amber-400 text-amber-400 bg-amber-400/5'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          🎨 Effects & adjustments
        </button>
        <button
          onClick={() => setActiveTab('watermark')}
          className={`py-2.5 text-center border-b-2 transition-all ${
            activeTab === 'watermark'
              ? 'border-amber-400 text-amber-400 bg-amber-400/5'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          🏷️ Watermark text
        </button>
      </div>

      {/* Tab Panels */}
      <div className="p-5 space-y-5 flex-1 overflow-y-auto">
        {activeTab === 'resize' && (
          <div className="space-y-4">
            {/* Dimensions Control type buttons */}
            <div>
              <span className="block text-xs font-semibold text-gray-400 mb-2">Resize Mode Setting</span>
              <div className="grid grid-cols-3 gap-1.5">
                {(['percentage', 'custom', 'longest-edge'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setResizeType(mode)}
                    className={`py-1.5 rounded text-[11px] font-semibold border uppercase transition-colors ${
                      settings.resizeType === mode
                        ? 'border-amber-400 text-amber-300 bg-amber-400/5'
                        : 'border-gray-800 text-gray-400 hover:text-gray-200'
                    }`}
                  >
                    {mode === 'percentage' ? 'Scale %' : mode === 'custom' ? 'Custom PX' : 'Longest Edge'}
                  </button>
                ))}
              </div>
            </div>

            {/* Slider / Text inputs according to type */}
            {settings.resizeType === 'percentage' && (
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-gray-400">Scale Ratio Output</span>
                  <span className="text-amber-400 font-mono font-bold">{settings.scalePercentage}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="100"
                  value={settings.scalePercentage}
                  onChange={(e) => onChangeSettings({ scalePercentage: parseInt(e.target.value) })}
                  className="w-full accent-amber-500 h-1 rounded-lg cursor-pointer bg-gray-800"
                />
              </div>
            )}

            {settings.resizeType === 'custom' && (
              <div className="space-y-2 mt-2">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Custom Width (px)</label>
                    <input
                      type="number"
                      min="10"
                      max={userPlan.isPremium ? 8192 : 1920}
                      value={settings.customWidth}
                      onChange={(e) => onChangeSettings({ customWidth: Math.max(10, parseInt(e.target.value) || 0) })}
                      className="w-full bg-gray-950 border border-gray-800 rounded px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-gray-400 uppercase tracking-wider block mb-1">Custom Height (px)</label>
                    <input
                      type="number"
                      min="10"
                      max={userPlan.isPremium ? 8192 : 1920}
                      value={settings.customHeight}
                      onChange={(e) => onChangeSettings({ customHeight: Math.max(10, parseInt(e.target.value) || 0) })}
                      className="w-full bg-gray-950 border border-gray-800 rounded px-3 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-amber-500 font-mono"
                    />
                  </div>
                </div>
                {!userPlan.isPremium && (settings.customWidth > 1920 || settings.customHeight > 1920) && (
                  <p className="text-[10px] text-amber-400 italic">
                    ⚠️ Dimensions capped at 1920px for Free Tier. Upgrade to process premium resolutions!
                  </p>
                )}
              </div>
            )}

            {settings.resizeType === 'longest-edge' && (
              <div>
                <label className="text-xs text-gray-400 block mb-1">Max Bound pixels (Longest side)</label>
                <div className="flex gap-2">
                  <input
                    type="range"
                    min="100"
                    max="4000"
                    step="50"
                    value={settings.longestEdge}
                    onChange={(e) => onChangeSettings({ longestEdge: parseInt(e.target.value) })}
                    className="flex-1 accent-amber-500 h-1 mt-2.5 rounded-lg cursor-pointer bg-gray-800"
                  />
                  <span className="font-mono text-xs bg-gray-950 px-2 py-1 rounded text-amber-400 font-bold border border-gray-800 w-16 text-center shrink-0">
                    {settings.longestEdge}px
                  </span>
                </div>
              </div>
            )}

            {/* Target Extension format selection */}
            <div className="border-t border-gray-800/80 pt-3">
              <span className="block text-xs font-semibold text-gray-400 mb-2">Save Extension / Target Format</span>
              <div className="grid grid-cols-5 gap-1 text-xs">
                {(['original', 'jpeg', 'png', 'webp', 'gif'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => onChangeSettings({ targetFormat: fmt })}
                    className={`py-1.5 rounded font-mono uppercase text-[10px] text-center border font-semibold ${
                      settings.targetFormat === fmt
                        ? 'border-amber-400 text-amber-300 bg-amber-400/5'
                        : 'border-gray-800 text-gray-450 bg-gray-800/20 hover:text-gray-250'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-gray-500 mt-1.5 italic">
                Converting PNG sizes to WebP/JPEG heavily shrinks file bytes.
              </p>
            </div>

            {/* Compression quality controls */}
            <div className="border-t border-gray-800/80 pt-3">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">Quality Compression Factor</span>
                <span className="text-amber-400 font-mono font-bold">{settings.quality}/100</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={settings.quality}
                onChange={(e) => onChangeSettings({ quality: parseInt(e.target.value) })}
                className="w-full accent-amber-500 h-1 rounded-lg cursor-pointer bg-gray-800"
              />
              <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                <span>Tiny Size (Max Compress)</span>
                <span className="text-amber-400/80 font-semibold font-sans">
                  {settings.quality > 85 ? '👑 Lossless Studio Quality' : settings.quality > 60 ? '⚖️ Balanced Optimization' : '⚡ Featherweight Speed'}
                </span>
                <span>Best Quality</span>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'effects' && (
          <div className="space-y-4">
            <span className="text-xs font-semibold text-amber-400 block pb-1 border-b border-gray-800/70">
              ⚡ Live Color Adjustments
            </span>

            {/* Brightness Adjuster */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">Brightness Offset</span>
                <span className="text-amber-400 font-mono font-bold">
                  {settings.brightness > 0 ? `+${settings.brightness}` : settings.brightness}
                </span>
              </div>
              <input
                type="range"
                min="-100"
                max="100"
                value={settings.brightness}
                onChange={(e) => onChangeSettings({ brightness: parseInt(e.target.value) })}
                className="w-full accent-amber-500 h-1 rounded-lg cursor-pointer bg-gray-800"
              />
            </div>

            {/* Contrast Adjuster */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">Contrast Boost</span>
                <span className="text-amber-400 font-mono font-bold">
                  {settings.contrast > 0 ? `+${settings.contrast}` : settings.contrast}
                </span>
              </div>
              <input
                type="range"
                min="-100"
                max="100"
                value={settings.contrast}
                onChange={(e) => onChangeSettings({ contrast: parseInt(e.target.value) })}
                className="w-full accent-amber-500 h-1 rounded-lg cursor-pointer bg-gray-800"
              />
            </div>

            {/* Blur Adjuster */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400">Gaussian Soft Blur</span>
                <span className="text-amber-400 font-mono font-bold">{settings.blur} px</span>
              </div>
              <input
                type="range"
                min="0"
                max="25"
                value={settings.blur}
                onChange={(e) => onChangeSettings({ blur: parseInt(e.target.value) })}
                className="w-full accent-amber-500 h-1 rounded-lg cursor-pointer bg-gray-800"
              />
            </div>

            {/* Toggle Filters */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-800/80">
              <button
                type="button"
                onClick={() => onChangeSettings({ grayscale: !settings.grayscale })}
                className={`py-1.5 rounded text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                  settings.grayscale 
                    ? 'border-amber-400 text-amber-300 bg-amber-400/5' 
                    : 'border-gray-800 text-gray-400 hover:text-gray-200'
                }`}
              >
                <span>⚫ Grayscale Filter</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeSettings({ sepia: !settings.sepia })}
                className={`py-1.5 rounded text-xs font-semibold border flex items-center justify-center gap-1.5 transition-colors ${
                  settings.sepia 
                    ? 'border-amber-400 text-amber-400 bg-amber-400/5' 
                    : 'border-gray-800 text-gray-400 hover:text-gray-200'
                }`}
              >
                <span>🟤 Sepia Nostalgia</span>
              </button>
            </div>

            {/* Rotations and Flips */}
            <div className="border-t border-gray-800/80 pt-3">
              <span className="block text-xs font-semibold text-gray-400 mb-2">Geometric Transpose</span>
              <div className="grid grid-cols-4 gap-1">
                {([0, 90, 180, 270] as const).map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => onChangeSettings({ rotation: deg })}
                    className={`py-1.5 rounded font-mono text-[11px] border transition-colors ${
                      settings.rotation === deg
                        ? 'border-amber-400 text-amber-300 bg-amber-400/5'
                        : 'border-gray-800 text-gray-450 hover:text-gray-200'
                    }`}
                  >
                    Rotate {deg}°
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => onChangeSettings({ flipHorizontal: !settings.flipHorizontal })}
                  className={`py-1.5 rounded text-xs border transition-colors ${
                    settings.flipHorizontal 
                      ? 'border-amber-400 text-amber-300 bg-amber-400/5' 
                      : 'border-gray-850 text-gray-400'
                  }`}
                >
                  ↔️ Flip Horiz
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSettings({ flipVertical: !settings.flipVertical })}
                  className={`py-1.5 rounded text-xs border transition-colors ${
                    settings.flipVertical 
                      ? 'border-amber-400 text-amber-300 bg-amber-400/5' 
                      : 'border-gray-850 text-gray-400'
                  }`}
                >
                  ↕️ Flip Vert
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'watermark' && (
          <div className="space-y-4">
            <span className="text-xs font-semibold text-amber-400 block pb-1 border-b border-gray-800/70">
              🏷️ Proof-of-Work Watermarking
            </span>
            
            {/* Watermark text */}
            <div>
              <label className="text-xs text-gray-400 block mb-1">Overlay Watermark String</label>
              <input
                type="text"
                placeholder="e.g. Copyright © MyStudio"
                value={settings.watermarkText}
                onChange={(e) => onChangeSettings({ watermarkText: e.target.value })}
                className="w-full bg-gray-950 border border-gray-800 rounded px-3 py-2 text-xs text-gray-200 focus:outline-none focus:border-amber-500 placeholder-gray-600"
              />
            </div>

            {settings.watermarkText.trim() !== '' && (
              <>
                {/* Positions */}
                <div>
                  <span className="block text-xs font-semibold text-gray-400 mb-2">Overlay Quadrant Anchor</span>
                  <div className="grid grid-cols-3 gap-1 text-[10px]">
                    {(['top-left', 'top-right', 'center', 'bottom-left', 'bottom-right'] as const).map((pos) => (
                      <button
                        key={pos}
                        type="button"
                        onClick={() => onChangeSettings({ watermarkPosition: pos })}
                        className={`py-1 rounded border uppercase font-semibold transition-colors ${
                          settings.watermarkPosition === pos
                            ? 'border-amber-400 text-amber-300 bg-amber-400/5'
                            : 'border-gray-800 text-gray-400 hover:text-gray-200'
                        }`}
                      >
                        {pos.replace('-', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Hex */}
                <div className="grid grid-cols-2 gap-2 border-t border-gray-800/80 pt-3">
                  <div>
                    <label className="text-[11px] text-gray-400 block mb-1">Color Palette</label>
                    <div className="flex gap-1.5">
                      <input
                        type="color"
                        value={settings.watermarkColor}
                        onChange={(e) => onChangeSettings({ watermarkColor: e.target.value })}
                        className="w-6 h-6 rounded cursor-pointer border border-gray-800 p-0 overflow-hidden"
                      />
                      <input
                        type="text"
                        value={settings.watermarkColor}
                        onChange={(e) => onChangeSettings({ watermarkColor: e.target.value })}
                        className="w-full bg-gray-950 border border-gray-800 rounded px-2 text-[11px] text-gray-300 font-mono focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-gray-400">Opacity weight</span>
                      <span className="text-amber-400 text-right font-mono">{Math.round(settings.watermarkOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      step="5"
                      value={settings.watermarkOpacity * 100}
                      onChange={(e) => onChangeSettings({ watermarkOpacity: parseInt(e.target.value) / 100 })}
                      className="w-full accent-amber-500 h-1 rounded-lg cursor-pointer bg-gray-800"
                    />
                  </div>
                </div>

                {/* Font range */}
                <div className="border-t border-gray-800/85 pt-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400">Text Size Scale multiplier</span>
                    <span className="text-amber-400 font-mono font-bold">{settings.watermarkSize}</span>
                  </div>
                  <input
                    type="range"
                    min="12"
                    max="80"
                    value={settings.watermarkSize}
                    onChange={(e) => onChangeSettings({ watermarkSize: parseInt(e.target.value) })}
                    className="w-full accent-amber-500 h-1 rounded-lg cursor-pointer bg-gray-800"
                  />
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Quick advice for premium */}
      {!userPlan.isPremium && (
        <div className="p-3.5 bg-amber-500/5 text-[11px] text-amber-300 border-t border-amber-500/20 flex items-start gap-1.5">
          <Zap className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            <strong>Pro Hack Selected</strong>: Convert high-res graphics up to 8K, batch scale together, and download fully matching assets inside custom zip bounds.
            <button 
              type="button" 
              onClick={onOpenPremium} 
              className="font-extrabold underline block mt-0.5 text-amber-400 hover:text-amber-250"
            >
              Unlock Elite Features now →
            </button>
          </span>
        </div>
      )}
    </div>
  );
}
