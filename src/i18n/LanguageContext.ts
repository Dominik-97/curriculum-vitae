import React, { createContext, useContext, ReactNode } from 'react';
import { Language, Translations, translations } from './index';

interface LanguageContextType {
  language: Language;
  t: (key: string, defaultValue?: string) => string;
  translations: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

function getTranslationValue(translations: Translations, key: string): string | undefined {
  const keys = key.split('.');
  let value: unknown = translations;
  
  for (const k of keys) {
    if (value && typeof value === 'object' && k in value) {
      value = (value as Record<string, unknown>)[k];
    } else {
      return undefined;
    }
  }
  
  return typeof value === 'string' ? value : undefined;
}

interface LanguageProviderProps {
  children: ReactNode;
  language: Language;
}

export function LanguageProvider({ children, language }: LanguageProviderProps) {
  const value: LanguageContextType = {
    language,
    translations: translations[language],
    t: (key, fallback = key) => getTranslationValue(translations[language], key) || fallback,
  };

  return React.createElement(
    LanguageContext.Provider,
    { value },
    children
  );
}

export { LanguageContext };
