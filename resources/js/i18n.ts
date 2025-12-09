import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import en from './locales/en.json';
import ru from './locales/ru.json';

const resources = {
    en: {
        translation: en,
    },
    ru: {
        translation: ru,
    },
};

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        resources,
        lng: 'en', // Start with default, will be overridden by component
        fallbackLng: 'en',
        debug: false,

        detection: {
            order: ['localStorage', 'cookie', 'navigator', 'htmlTag'],
            lookupLocalStorage: 'i18nextLng',
            lookupCookie: 'i18nextLng',
            caches: ['localStorage', 'cookie'],
            checkWhitelist: true,
        },

        interpolation: {
            escapeValue: false,
        },

        returnEmptyString: false,
        returnKeyOnEmptyString: false,
    });

export default i18n;