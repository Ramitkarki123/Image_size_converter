import React, { useState } from 'react';
import { Crown, Check, Zap, X, Sparkles, Award, ShieldCheck, Heart } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserPlan } from '../types';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  userPlan: UserPlan;
  onUpgrade: (tier: 'premium' | 'free') => void;
}

export default function PremiumModal({ isOpen, onClose, userPlan, onUpgrade }: PremiumModalProps) {
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');

  const handleApplyPromo = () => {
    if (promoCode.trim().toLowerCase() === 'freeconverter' || promoCode.trim().toLowerCase() === 'premium') {
      setPromoApplied(true);
      setPromoError('');
      onUpgrade('premium');
    } else {
      setPromoError('Invalid coupon. Try "FREECONVERTER" for free activation!');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-lg bg-gray-900 border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden text-gray-100"
      >
        {/* Banner */}
        <div className="bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500 p-6 relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-900 hover:bg-white/20 p-1.5 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-3">
            <Crown className="w-10 h-10 text-gray-900 fill-gray-900 animate-bounce" />
            <div>
              <span className="text-xs uppercase tracking-wider font-extrabold bg-gray-900 text-amber-400 px-2.5 py-0.5 rounded-full">
                Upgrade Account
              </span>
              <h2 className="text-2xl font-black text-gray-900 mt-1">PRO Creator Pass</h2>
            </div>
          </div>
          <p className="text-gray-900/90 text-sm mt-2 font-medium">
            Unlock advanced canvas resizing, supercompression models, and one-click multi-extension auto-saves!
          </p>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
              Included Pro Privileges
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-start gap-2.5">
                <div className="bg-amber-500/20 p-0.5 rounded-full mt-0.5 text-amber-400">
                  <Check className="w-4 h-4" />
                </div>
                <span>
                  <strong className="text-amber-400">Unlimited Batch Conversion</strong>: Process as many high-res assets simultaneously as you like (Free limited to 2).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <div className="bg-amber-500/20 p-0.5 rounded-full mt-0.5 text-amber-400">
                  <Check className="w-4 h-4" />
                </div>
                <span>
                  <strong className="text-amber-400">Multi-Extension Auto-Export</strong>: Save your images concurrently in JPG + PNG + WebP zipped with one click!
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <div className="bg-amber-500/20 p-0.5 rounded-full mt-0.5 text-amber-400">
                  <Check className="w-4 h-4" />
                </div>
                <span>
                  <strong className="text-amber-400">Ultra-High Dimensions (8K)</strong>: Bypass standard 1920p bounds to process billboard/print scale assets.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <div className="bg-amber-500/20 p-0.5 rounded-full mt-0.5 text-amber-400">
                  <Check className="w-4 h-4" />
                </div>
                <span>
                  <strong className="text-amber-400">Interactive Image Cropper</strong>: Custom crop, flip, rotate, filter, and write high-res text watermarks.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <div className="bg-amber-500/20 p-0.5 rounded-full mt-0.5 text-amber-400">
                  <Check className="w-4 h-4" />
                </div>
                <span>
                  <strong className="text-amber-400">Smart Preset Optimization</strong>: One-click optimization for Email sharing, Instagram grids, and ultra compression.
                </span>
              </li>
            </ul>
          </div>

          {/* Pricing Toggle/Claim simulated */}
          <div className="bg-gray-800/80 border border-gray-700 p-4 rounded-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-400">Lifetime Pass</div>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-gray-400 line-through text-sm">$49.00</span>
                  <span className="text-2xl font-black text-white">$0.00</span>
                  <span className="text-xs text-amber-400 font-bold bg-amber-400/10 px-2 py-0.5 rounded">100% OFF</span>
                </div>
              </div>
              
              {userPlan.tier === 'premium' ? (
                <div className="flex items-center gap-1.5 text-green-400 font-bold bg-green-500/10 px-3 py-1.5 rounded-lg border border-green-500/20 text-sm">
                  <ShieldCheck className="w-4 h-4" />
                  Active Pro
                </div>
              ) : (
                <button
                  onClick={() => onUpgrade('premium')}
                  className="bg-amber-500 hover:bg-amber-400 text-gray-900 font-bold px-4 py-2 rounded-lg text-sm transition-all shadow-md active:scale-95 flex items-center gap-1"
                >
                  <Zap className="w-4 h-4 fill-gray-900" /> Unlock Free
                </button>
              )}
            </div>

            {/* Promo Code input */}
            <div className="border-t border-gray-700/60 pt-3">
              <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                Have a VIP Promo Gift Code?
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. FREECONVERTER"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  disabled={userPlan.tier === 'premium'}
                  className="flex-1 bg-gray-950 border border-gray-700 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:border-amber-500 text-gray-100 placeholder-gray-500 disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  disabled={userPlan.tier === 'premium'}
                  className="bg-gray-700 hover:bg-gray-600 disabled:opacity-50 text-gray-100 text-xs font-semibold px-4 py-1.5 rounded-lg transition-colors border border-gray-600"
                >
                  Apply
                </button>
              </div>
              
              {promoApplied && (
                <p className="text-xs text-green-400 mt-1.5 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Coupon "FREECONVERTER" activated! Lifetime PRO Unlocked!
                </p>
              )}
              {promoError && (
                <p className="text-xs text-red-400 mt-1.5">{promoError}</p>
              )}
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            {userPlan.tier === 'premium' ? (
              <button
                onClick={() => {
                  onUpgrade('free');
                  setPromoApplied(false);
                }}
                className="flex-1 border border-gray-700 bg-gray-800/40 hover:bg-gray-800 text-gray-400 py-2 rounded-xl text-sm transition-colors text-center font-medium"
              >
                Revert to Free Tier
              </button>
            ) : null}

            <button
              onClick={onClose}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-semibold py-2.5 rounded-xl text-sm transition-colors"
            >
              {userPlan.tier === 'premium' ? 'Start Editing as Pro' : 'Keep Free Plan'}
            </button>
          </div>

          <div className="text-center text-[10px] text-gray-500 flex items-center justify-center gap-1">
            <Heart className="w-3 h-3 text-red-500 fill-red-500" />
            Simulated checkout. Unlocked features are processed fully on your local machine instantly.
          </div>
        </div>
      </motion.div>
    </div>
  );
}
