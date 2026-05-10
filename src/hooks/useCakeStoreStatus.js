import { useEffect, useState, useCallback } from 'react';
import { useSupabase } from '@/contexts/SupabaseContext';
import {
  getWeeklySchedule,
  getTodaySchedule,
  isStoreOpenNow,
  getDayName,
} from '@/lib/cakeService';

export const useCakeStoreStatus = () => {
  const { supabase } = useSupabase();
  const [schedule, setSchedule] = useState([]);
  const [todaySchedule, setTodaySchedule] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update current time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000); // Update every minute

    return () => clearInterval(timer);
  }, []);

  // Fetch schedule and check status
  const fetchAndCheckStatus = useCallback(async () => {
    try {
      setIsLoading(true);
      const [scheduleData, todayData] = await Promise.all([
        getWeeklySchedule(),
        getTodaySchedule(),
      ]);

      setSchedule(scheduleData);
      setTodaySchedule(todayData);

      // Check if store is open now
      const openNow = await isStoreOpenNow();
      setIsOpen(openNow);

      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching store status:', err);
      setIsOpen(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load schedule on mount and subscribe to changes
  useEffect(() => {
    fetchAndCheckStatus();

    if (!supabase) return;

    // Subscribe to real-time updates
    const subscription = supabase
      .channel('cake_store_schedule')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'cake_store_schedule' },
        () => fetchAndCheckStatus()
      )
      .subscribe();

    return () => {
      if (supabase && subscription) {
        supabase.removeChannel(subscription);
      }
    };
  }, [fetchAndCheckStatus, supabase]);

  // Re-check status when current time changes (minute changes)
  useEffect(() => {
    fetchAndCheckStatus();
  }, [currentTime, fetchAndCheckStatus]);

  // Get display information for today
  const getTodayInfo = useCallback(() => {
    if (!todaySchedule) {
      return {
        status: 'closed',
        message: 'المتجر مغلق اليوم',
        openTime: null,
        closeTime: null,
        dayName: getDayName(new Date().getDay(), 'ar'),
      };
    }

    if (!todaySchedule.is_open) {
      return {
        status: 'closed',
        message: 'المتجر مغلق اليوم',
        openTime: null,
        closeTime: null,
        dayName: getDayName(todaySchedule.day_of_week, 'ar'),
      };
    }

    return {
      status: isOpen ? 'open' : 'closed',
      message: isOpen ? 'المتجر مفتوح الآن' : 'المتجر مغلق حالياً',
      openTime: todaySchedule.open_time,
      closeTime: todaySchedule.close_time,
      dayName: getDayName(todaySchedule.day_of_week, 'ar'),
    };
  }, [todaySchedule, isOpen]);

  // Get remaining time until closing (in minutes) using Iraq timezone
  const getTimeUntilClosing = useCallback(() => {
    if (!isOpen || !todaySchedule?.close_time) return null;

    const baghdadTime = new Date().toLocaleString('en-US', { timeZone: 'Asia/Baghdad' });
    const now = new Date(baghdadTime);
    const [closeHour, closeMinute] = todaySchedule.close_time.split(':');
    const closeDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), parseInt(closeHour), parseInt(closeMinute));

    const diffMs = closeDate - now;
    const diffMins = Math.floor(diffMs / 60000);

    return diffMins > 0 ? diffMins : null;
  }, [isOpen, todaySchedule]);

  // Get time until opening (in minutes) using Iraq timezone
  const getTimeUntilOpening = useCallback(() => {
    if (isOpen || !todaySchedule?.open_time) return null;

    const baghdadTime = new Date().toLocaleString('en-US', { timeZone: 'Asia/Baghdad' });
    const now = new Date(baghdadTime);
    const [openHour, openMinute] = todaySchedule.open_time.split(':');
    const openDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), parseInt(openHour), parseInt(openMinute));

    const diffMs = openDate - now;
    const diffMins = Math.floor(diffMs / 60000);

    return diffMins > 0 ? diffMins : null;
  }, [isOpen, todaySchedule]);

  // Get the next opening time (which day and what time)
  const getNextOpeningInfo = useCallback(() => {
    if (!schedule || schedule.length === 0) return null;

    const baghdadTime = new Date().toLocaleString('en-US', { timeZone: 'Asia/Baghdad' });
    const now = new Date(baghdadTime);
    const currentDayOfWeek = now.getDay();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTimeStr = `${String(currentHour).padStart(2, '0')}:${String(currentMinute).padStart(2, '0')}`;

    // First, check if today has any opening later
    const todayData = schedule.find(d => d.day_of_week === currentDayOfWeek);
    if (todayData?.is_open && todayData?.open_time && todayData.open_time > currentTimeStr) {
      return {
        dayOfWeek: todayData.day_of_week,
        dayName: getDayName(todayData.day_of_week, 'ar'),
        openTime: todayData.open_time,
        isToday: true,
      };
    }

    // If not, find the next day that is open
    for (let i = 1; i <= 7; i++) {
      const dayToCheck = (currentDayOfWeek + i) % 7;
      const dayData = schedule.find(d => d.day_of_week === dayToCheck);

      if (dayData?.is_open && dayData?.open_time) {
        return {
          dayOfWeek: dayData.day_of_week,
          dayName: getDayName(dayData.day_of_week, 'ar'),
          openTime: dayData.open_time,
          isToday: false,
        };
      }
    }

    return null;
  }, [schedule]);

  return {
    // Status
    isOpen,
    schedule,
    todaySchedule,
    isLoading,
    error,
    currentTime,

    // Methods
    refetch: fetchAndCheckStatus,
    getTodayInfo,
    getTimeUntilClosing,
    getTimeUntilOpening,
    getNextOpeningInfo,
  };
};
