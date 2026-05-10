import { useMemo } from 'react';
import { useCakeStoreStatus } from './useCakeStoreStatus';

/**
 * Hook to get store status display information for customers
 * Includes colors, icons, messages, and availability status
 */
export const useStoreStatusDisplay = () => {
  const { isOpen, todaySchedule, isLoading, getTimeUntilClosing, getTimeUntilOpening, getTodayInfo, getNextOpeningInfo } = useCakeStoreStatus();

  const statusDisplay = useMemo(() => {
    const todayInfo = getTodayInfo();
    const nextOpening = getNextOpeningInfo();

    // Helper function to format time to Arabic
    const formatTimeArabic = (time) => {
      if (!time) return '';
      const [hour, minute] = time.split(':');
      const hourNum = parseInt(hour);
      const period = hourNum >= 12 ? 'مساءً' : 'صباحاً';
      const displayHour = hourNum > 12 ? hourNum - 12 : hourNum === 0 ? 12 : hourNum;
      return `${displayHour}:${minute} ${period}`;
    };

    if (isOpen) {
      // Store is open - format time display
      const closeTimeArabic = formatTimeArabic(todaySchedule?.close_time);

      return {
        isOpen: true,
        status: 'open',
        statusAr: 'مفتوح',
        mainMessage: `المتجر مفتوح حالياً حتى الساعة ${closeTimeArabic}`,
        subtitle: 'نحن هنا لنلبي طلباتك',
        hoursTitle: 'ساعات العمل:',
        hoursMessage: `${formatTimeArabic(todaySchedule?.open_time)} - ${closeTimeArabic}`,
        color: '#22c55e', // Green color
        backgroundColor: 'rgba(220, 252, 231, 0.6)', // Light green background
        borderColor: '#86efac', // Green border
        badgeColor: 'bg-green-100 text-green-700',
        icon: '🎂',
        buttonDisabled: false,
        buttonTooltip: null,
        nextOpeningMessage: null,
      };
    } else {
      // Store is closed
      let nextOpeningMessage = 'تحقق من ساعات العمل لاحقاً';

      if (nextOpening) {
        const nextTimeArabic = formatTimeArabic(nextOpening.openTime);
        nextOpeningMessage = `يفتح المتجر ${nextOpening.isToday ? 'اليوم' : `يوم ${nextOpening.dayName}`} الساعة ${nextTimeArabic}`;
      }

      return {
        isOpen: false,
        status: 'closed',
        statusAr: 'مغلق',
        mainMessage: 'المتجر مغلق حالياً',
        subtitle: nextOpeningMessage,
        hoursTitle: 'موعد الفتح القادم:',
        hoursMessage: nextOpeningMessage,
        color: '#ef4444', // Red color
        backgroundColor: 'rgba(254, 226, 226, 0.6)', // Light red background
        borderColor: '#fca5a5', // Red border
        badgeColor: 'bg-red-100 text-red-700',
        icon: '⏰',
        buttonDisabled: true,
        buttonTooltip: 'المتجر مغلق حالياً - لا يمكنك الحجز الآن',
        nextOpeningMessage,
      };
    }
  }, [isOpen, todaySchedule, getTimeUntilClosing, getTimeUntilOpening, getTodayInfo, getNextOpeningInfo]);

  return {
    ...statusDisplay,
    isLoading,
    todaySchedule,
  };
};
