import { useTranslation as useI18nTranslation } from 'react-i18next';
import type { i18n } from 'i18next';

interface UseTranslationReturn {
  t: (key: string, options?: Record<string, unknown>) => string;
  i18n: i18n;
  ready: boolean;
  currentLanguage: string;
  changeLanguage: (lng: string) => Promise<void>;
  isVietnamese: boolean;
  isEnglish: boolean;
}

export const useTranslation = (ns?: string): UseTranslationReturn => {
  const { t, i18n, ready } = useI18nTranslation(ns);

  const currentLanguage = i18n.language;
  const isVietnamese = currentLanguage === 'vi';
  const isEnglish = currentLanguage === 'en';

  const changeLanguage = async (lng: string) => {
    await i18n.changeLanguage(lng);
  };

  return {
    t,
    i18n,
    ready,
    currentLanguage,
    changeLanguage,
    isVietnamese,
    isEnglish,
  };
};

// Utility function for formatting currency based on locale
export const formatCurrency = (amount: number, language: string): string => {
  if (language === 'vi') {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  } else {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      // Convert VND to USD for display (you might want to use a proper exchange rate)
      minimumFractionDigits: 0,
    }).format(amount / 24000); // Rough VND to USD conversion
  }
};

// Utility function for formatting dates based on locale
export const formatDate = (date: Date, language: string): string => {
  const dayKeys = [
    'dateTime.days.sunday',
    'dateTime.days.monday',
    'dateTime.days.tuesday',
    'dateTime.days.wednesday',
    'dateTime.days.thursday',
    'dateTime.days.friday',
    'dateTime.days.saturday',
  ];

  const day = date.getDay();
  const dayKey = dayKeys[day];

  if (language === 'vi') {
    return `${dayKey}, ${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getFullYear()}`;
  } else {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  }
};