import React from 'react';
import { AlertCircle, CheckCircle2, XCircle, Calendar, Clock } from 'lucide-react';
import { useGlobalReservationStatus } from '@/hooks/useGlobalReservationStatus';
import { useStoreStatusDisplay } from '@/hooks/useStoreStatusDisplay';
import { cn } from '@/lib/utils';

/**
 * Global Reservation Status Component
 * Displays the daily global reservation quota and status
 * Shows at the top of the page above filters/products with modern bakery-style design
 */

// Floating bakery elements component
const FloatingBakeryElements = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Cake emoji - moved far away from text */}
      <div className="absolute top-8 -right-20 text-4xl opacity-20 animate-bounce" style={{ animationDelay: '1s' }}>
        🍰
      </div>
    </div>
  );
};

// Shimmer animation for progress bar
const ShimmerProgress = ({ percentage }) => {
  return (
    <div className="relative w-full bg-gradient-to-r from-pink-100 via-orange-100 to-green-100 rounded-full h-3 overflow-hidden shadow-md">
      {/* Gradient progress bar */}
      <div
        className="h-full bg-gradient-to-r from-pink-400 via-orange-400 to-green-400 transition-all duration-500 rounded-full relative shadow-lg"
        style={{ width: `${percentage}%` }}
      >
        {/* Shimmer effect */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-60 animate-pulse"
          style={{
            animation: 'shimmer 2s infinite',
          }}
        />
      </div>
      
      <style>{`
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
};

export const GlobalReservationStatus = () => {
  const status = useGlobalReservationStatus();
  const storeStatus = useStoreStatusDisplay();

  // If store is closed, show store status banner instead
  if (!storeStatus.isOpen) {
    return (
      <div className="sticky top-16 z-40 w-full py-4 sm:py-5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Store closed banner */}
          <div
            className="relative rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-shadow duration-300"
            style={{
              backgroundImage: 'linear-gradient(135deg, rgba(254, 226, 226, 0.4) 0%, rgba(255, 240, 240, 0.3) 50%, rgba(255, 220, 220, 0.4) 100%)',
              backdropFilter: 'blur(10px)',
              backgroundColor: 'rgba(255, 255, 255, 0.6)',
              border: '1px solid rgba(255, 200, 200, 0.7)',
              boxShadow: '0 8px 32px rgba(239, 68, 68, 0.1)',
            }}
          >
            {/* Content container */}
            <div className="relative z-10 p-4 sm:p-6">
              <div className="flex flex-col gap-4">
                {/* Header with icon and text */}
                <div className="flex items-start gap-4 sm:gap-5">
                  {/* Left side - Icon */}
                  <div
                    className="flex-shrink-0 flex items-center justify-center rounded-full w-12 h-12 sm:w-14 sm:h-14 text-xl sm:text-2xl"
                    style={{
                      backgroundColor: 'rgba(255, 200, 200, 0.3)',
                      backdropFilter: 'blur(5px)',
                      boxShadow: '0 4px 15px rgba(239, 68, 68, 0.2)',
                      border: '1px solid rgba(255, 255, 255, 0.5)',
                    }}
                  >
                    ⏰
                  </div>

                  {/* Right side - Text content */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-base sm:text-lg leading-tight text-red-700">
                      {storeStatus.mainMessage}
                    </h3>
                    <p className="text-xs sm:text-sm opacity-70 mt-1 text-red-700">
                      {storeStatus.subtitle}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show loading state
  if (status.isLoading) {
    return (
      <div className="sticky top-16 z-40 w-full">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="inline-block w-4 h-4 rounded-full border-2 border-blue-200 border-t-blue-500 animate-spin"></div>
            <div className="flex-1">
              <p className="font-semibold text-sm sm:text-base text-blue-700">
                جاري تحميل حالة الحجوزات...
              </p>
              <p className="text-xs sm:text-sm opacity-75 text-blue-700">
                Loading reservation status...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show error state - only show if it's not a temporary network error or after retries
  if (status.error && !status.error.includes('network') && !status.error.includes('Failed to fetch')) {
    return (
      <div className="sticky top-16 z-40 w-full">
        <div className="max-w-7xl mx-auto px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-orange-600" />
            <div className="flex-1">
              <p className="font-semibold text-sm sm:text-base text-orange-700">
                تعذر تحميل بيانات الحجوزات
              </p>
              <p className="text-xs sm:text-sm opacity-75 text-orange-700">
                Failed to load reservation data
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Don't show anything for temporary network errors - silently retry
  if (status.error && (status.error.includes('network') || status.error.includes('Failed to fetch'))) {
    return null;
  }

  // If global_max_reservations is not configured, don't show
  if (status.totalLimit === 0) {
    return null;
  }

  // Get status text
  const getStatusText = () => {
    if (status.isDisabled) {
      return {
        ar: 'لا توجد حجوزات متاحة اليوم',
        en: 'No reservations available today',
      };
    }

    if (status.remainingToday <= 2) {
      return {
        ar: `متبقي ${status.remainingToday} حجوزات فقط`,
        en: `Only ${status.remainingToday} reservations left`,
      };
    }

    return {
      ar: `متبقي ${status.remainingToday} حجوزات اليوم`,
      en: `${status.remainingToday} reservations available today`,
    };
  };

  const statusText = getStatusText();
  const textColorClass = status.isDisabled ? 'text-red-700' : (status.remainingToday <= 2 ? 'text-orange-700' : 'text-green-700');

  return (
    <div className="sticky top-16 z-40 w-full py-4 sm:py-5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Modern bakery-style banner with glassmorphism */}
        <div
          className="relative rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl transition-shadow duration-300"
          style={{
            backgroundImage: 'linear-gradient(135deg, rgba(200, 255, 220, 0.4) 0%, rgba(255, 255, 240, 0.3) 50%, rgba(255, 200, 220, 0.4) 100%)',
            backdropFilter: 'blur(10px)',
            backgroundColor: 'rgba(255, 255, 255, 0.6)',
            border: '1px solid rgba(255, 255, 255, 0.7)',
            boxShadow: '0 8px 32px rgba(255, 105, 180, 0.1)',
          }}
        >
          {/* Floating bakery elements */}
          <FloatingBakeryElements />

          {/* Content container */}
          <div className="relative z-10 p-4 sm:p-6">
            <div className="flex flex-col gap-4">
              {/* Header with icon and text */}
              <div className="flex items-start gap-4 sm:gap-5">
                {/* Left side - Icon in rounded circle */}
                <div
                  className="flex-shrink-0 flex items-center justify-center rounded-full w-12 h-12 sm:w-14 sm:h-14 text-xl sm:text-2xl"
                  style={{
                    backgroundColor: 'rgba(255, 200, 220, 0.3)',
                    backdropFilter: 'blur(5px)',
                    boxShadow: '0 4px 15px rgba(255, 105, 180, 0.2)',
                    border: '1px solid rgba(255, 255, 255, 0.5)',
                  }}
                >
                  {status.isDisabled ? '❌' : '📅'}
                </div>

                {/* Right side - Text content */}
                <div className="flex-1 min-w-0">
                  <h3 className={cn('font-bold text-base sm:text-lg leading-tight', textColorClass)}>
                    {statusText.ar}
                  </h3>
                  <p className={cn('text-xs sm:text-sm opacity-70 mt-1', textColorClass)}>
                    {statusText.en}
                  </p>
                </div>

                {/* Reservation count badge */}
                <div
                  className="flex-shrink-0 px-4 py-2 rounded-full text-sm font-bold whitespace-nowrap"
                  style={{
                    backgroundColor: 'rgba(255, 200, 220, 0.5)',
                    backdropFilter: 'blur(5px)',
                    color: '#D4115D',
                    border: '1px solid rgba(255, 255, 255, 0.5)',
                    boxShadow: '0 4px 15px rgba(255, 105, 180, 0.15)',
                  }}
                >
                  {status.reservedToday}/{status.totalLimit}
                </div>
              </div>

              {/* Progress bar with shimmer effect */}
              <div className="w-full">
                <ShimmerProgress percentage={status.percentageUsed} />
                <p className={cn('text-xs opacity-60 mt-2 text-right', textColorClass)}>
                  {status.reservedToday} من أصل {status.totalLimit} حجز
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GlobalReservationStatus;
