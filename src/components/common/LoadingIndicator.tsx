import React from 'react';

interface LoadingIndicatorProps {
  progress?: number;
  message?: string;
  submessage?: string;
  isArabic?: boolean;
  isDark?: boolean;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  progress = 0,
  message = 'Loading MDC 3D Showroom...',
  submessage = 'Preparing high-definition floor plan',
  isArabic = false,
  isDark = false
}) => {
  return (
    <div
      dir={isArabic ? 'rtl' : 'ltr'}
      style={{ backgroundColor: isDark ? '#454545' : '#F8F8F8' }}
      className="absolute inset-0 z-50 flex flex-col items-center justify-center px-6 transition-opacity duration-500"
    >
      <div className="w-full max-w-sm flex flex-col items-center text-center">
        {/* MDC Brand Emblem */}
        <div className="relative mb-6 flex items-center justify-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#FFB531] to-[#EC6B1F] p-0.5 shadow-xl animate-pulse">
            <div className="w-full h-full rounded-[14px] bg-white flex items-center justify-center">
              <span className="text-2xl font-black tracking-wider text-[#EC6B1F]">
                MDC
              </span>
            </div>
          </div>
          <div className="absolute -inset-2 rounded-3xl bg-[#FFB531]/20 blur-lg -z-10" />
        </div>

        {/* Message */}
        <h2 className={`text-lg font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>{message}</h2>
        <p className={`text-xs mb-6 ${isDark ? 'text-gray-200' : 'text-gray-500'}`}>{submessage}</p>

        {/* Progress Bar */}
        <div className={`w-full rounded-full h-2 overflow-hidden mb-2 ${isDark ? 'bg-white/20' : 'bg-gray-200/80'}`}>
          <div
            className="h-full bg-gradient-to-r from-[#FFB531] to-[#EC6B1F] rounded-full transition-all duration-300 ease-out"
            style={{ width: `${Math.max(5, Math.min(100, progress))}%` }}
          />
        </div>

        <div className={`w-full flex justify-between items-center text-[11px] font-medium ${isDark ? 'text-gray-300' : 'text-gray-400'}`}>
          <span>{Math.round(progress)}%</span>
          <span>{isArabic ? 'إم دي سي للمفروشات' : 'MDC Home Furnishings'}</span>
        </div>
      </div>
    </div>
  );
};
