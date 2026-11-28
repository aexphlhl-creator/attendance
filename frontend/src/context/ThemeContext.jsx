import { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import PropTypes from 'prop-types';

export const ThemeContext = createContext(null);

export const PALETTE = {
  light: {
    // Canvas & Card surfaces - Inspired by Robusta (#f9f9f3 background, #ffffff cards, #ecece6 borders)
    background: '#f9f9f3',
    backgroundLight: '#ecece6',
    cardBg: '#FFFFFF',
    modalBg: '#FFFFFF',
    inputBg: '#FFFFFF',
    subtleHeader: '#ecece6',

    // Typography
    text: '#2c2c2c',
    textInvert: '#FFFFFF',
    textSecondary: '#555555',
    placeholder: '#777777',

    // Borders & dividers
    border: '#e5e5dc',
    inputBorder: '#dcdcd4',
    hover: '#f2f2eb',
    inputHover: '#f9f9f3',
    disabled: '#dcdcd4',

    // Brand & Live Accents (Robusta Signature Orange / Red)
    primary: '#ff5833',
    brandPrimary: '#ff5833',
    brandHover: '#de3400',
    liveAccent: '#ff5833',
    liveText: '#FFFFFF',
    success: '#56b149',
    successBg: '#e8f5e7',
    warning: '#f0ad4e',
    error: '#de3400',
    info: '#337ab7',

    // Table styling
    tableHeaderBg: '#ecece6',
    tableHeaderText: '#2c2c2c',
    tableRowHover: '#f5f5ee',
    tableStripedRow: '#FFFFFF',
    tableBorder: '#e5e5dc',
  },
  dark: {
    // Canvas & Elevated Card surfaces
    background: '#18191c',
    backgroundLight: '#24252a',
    cardBg: '#222327',
    modalBg: '#222327',
    inputBg: '#2c2d33',
    subtleHeader: '#2c2d33',

    // Typography
    text: '#FFFFFF',
    textInvert: '#18191c',
    textSecondary: '#a1a1aa',
    placeholder: '#71717a',

    // Borders & dividers
    border: '#35363e',
    inputBorder: '#42434d',
    hover: '#2c2d33',
    inputHover: '#2c2d33',
    disabled: '#42434d',

    // Brand & Live Accents
    primary: '#ff5833',
    brandPrimary: '#ff5833',
    brandHover: '#ff795c',
    liveAccent: '#ff5833',
    liveText: '#FFFFFF',
    success: '#56b149',
    successBg: 'rgba(86, 177, 73, 0.16)',
    warning: '#f0ad4e',
    error: '#f87171',
    info: '#60a5fa',

    // Table styling
    tableHeaderBg: '#2c2d33',
    tableHeaderText: '#a1a1aa',
    tableRowHover: '#2a2b30',
    tableStripedRow: '#222327',
    tableBorder: '#35363e',
  },
};

export const ThemeProvider = ({ children }) => {
  const [themePreference, setThemePreferenceState] = useState(() => {
    try {
      return localStorage.getItem('themePreference') || 'system';
    } catch {
      return 'system';
    }
  });

  const getSystemDark = () => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  };

  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      const pref = localStorage.getItem('themePreference') || 'system';
      if (pref === 'dark') return true;
      if (pref === 'light') return false;
      return getSystemDark();
    } catch {
      return false;
    }
  });

  // Listen to OS system theme changes when preference is 'system'
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handler = (e) => {
      if (themePreference === 'system') {
        setIsDarkMode(e.matches);
      }
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handler);
    } else {
      mediaQuery.addListener(handler);
    }

    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handler);
      } else {
        mediaQuery.removeListener(handler);
      }
    };
  }, [themePreference]);

  // Apply dark mode class to document root
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    if (document.body) {
      document.body.classList.toggle('dark', isDarkMode);
    }
    document.documentElement.style.colorScheme = isDarkMode ? 'dark' : 'light';
    try {
      localStorage.setItem('isDarkMode', JSON.stringify(isDarkMode));
    } catch {
      // Ignore storage errors
    }
  }, [isDarkMode]);

  const setThemePreference = useCallback((choice) => {
    setThemePreferenceState(choice);
    try {
      localStorage.setItem('themePreference', choice);
    } catch {
      // Ignore
    }

    if (choice === 'dark') {
      setIsDarkMode(true);
    } else if (choice === 'light') {
      setIsDarkMode(false);
    } else {
      setIsDarkMode(getSystemDark());
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDarkMode((prev) => {
      const next = !prev;
      const nextPref = next ? 'dark' : 'light';
      setThemePreferenceState(nextPref);
      try {
        localStorage.setItem('themePreference', nextPref);
        localStorage.setItem('isDarkMode', JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const themeColors = isDarkMode ? PALETTE.dark : PALETTE.light;

  /**
   * Helper: High-Contrast Active Pill/Tab styling (Robusta Orange)
   */
  const getPillClass = useCallback(
    (isActive) => {
      if (isActive) {
        return '!bg-[#ff5833] !text-white font-extrabold shadow-xs';
      }
      return isDarkMode
        ? 'text-slate-300 hover:text-white font-semibold'
        : 'text-slate-700 hover:text-[#de3400] font-semibold';
    },
    [isDarkMode]
  );

  /**
   * Helper: Standard Card Surface styling
   */
  const getCardSurfaceClass = useCallback(
    (extra = '') => {
      return `${
        isDarkMode ? 'bg-[#222327] border-[#35363e] text-white' : 'bg-white border-[#e5e5dc] text-[#2c2c2c]'
      } border rounded-3xl transition-colors ${extra}`;
    },
    [isDarkMode]
  );

  /**
   * Helper: Subtle header/table strip styling
   */
  const getSubtleHeaderClass = useCallback(
    (extra = '') => {
      return `${
        isDarkMode ? 'bg-[#2c2d33] text-slate-300 border-[#35363e]' : 'bg-[#ecece6] text-[#2c2c2c] border-[#e5e5dc]'
      } border-b ${extra}`;
    },
    [isDarkMode]
  );

  /**
   * Helper: Primary Live CTA styling
   */
  const getLiveCtaClass = useCallback(
    (extra = '') => {
      return `bg-[#ff5833] hover:bg-[#de3400] text-white font-bold transition-all shadow-md cursor-pointer ${extra}`;
    },
    []
  );

  /**
   * Helper: Live Badge styling
   */
  const getLiveBadgeClass = useCallback(
    (extra = '') => {
      return `${
        isDarkMode
          ? 'bg-emerald-950/60 text-[#4ADE80] border border-emerald-800'
          : 'bg-[#DCFCE7] text-[#16A34A] border border-emerald-200'
      } font-bold px-2.5 py-0.5 rounded-full text-xs ${extra}`;
    },
    [isDarkMode]
  );

  /**
   * Single Source of Truth Surface Helpers
   * Bound directly to CSS variables to guarantee 100% theme uniformity with zero hardcoded drift
   */
  const getCardStyle = useCallback(
    () => ({
      backgroundColor: 'var(--bg-surface)',
      borderColor: 'var(--border-color)',
      color: 'var(--text-primary)',
    }),
    []
  );

  const getSubtleStyle = useCallback(
    () => ({
      backgroundColor: 'var(--bg-subtle)',
      borderColor: 'var(--border-color)',
      color: 'var(--text-primary)',
    }),
    []
  );

  const getInputStyle = useCallback(
    () => ({
      backgroundColor: 'var(--bg-surface)',
      borderColor: 'var(--border-color)',
      color: 'var(--text-primary)',
    }),
    []
  );

  /**
   * Helper: Rock-solid inline Pill/Tab styling
   */
  const getPillStyle = useCallback(
    (isActive) => ({
      backgroundColor: isActive ? '#ff5833' : 'transparent',
      color: isActive ? '#FFFFFF' : (isDarkMode ? '#94A3B8' : '#475569'),
      fontWeight: isActive ? 800 : 600,
    }),
    [isDarkMode]
  );

  const value = useMemo(
    () => ({
      isDarkMode,
      setIsDarkMode,
      themePreference,
      setThemePreference,
      toggleTheme,
      themeColors,
      getPillClass,
      getCardSurfaceClass,
      getSubtleHeaderClass,
      getLiveCtaClass,
      getLiveBadgeClass,
      getCardStyle,
      getSubtleStyle,
      getInputStyle,
      getPillStyle,
    }),
    [
      isDarkMode,
      themePreference,
      setThemePreference,
      toggleTheme,
      themeColors,
      getPillClass,
      getCardSurfaceClass,
      getSubtleHeaderClass,
      getLiveCtaClass,
      getLiveBadgeClass,
      getCardStyle,
      getSubtleStyle,
      getInputStyle,
      getPillStyle,
    ]
  );

  return (
    <ThemeContext.Provider value={value}>
      <ConfigProvider
        theme={{
          algorithm: isDarkMode ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
          token: {
            colorPrimary: '#ff5833',
            colorBgLayout: themeColors.background,
            colorBgContainer: themeColors.cardBg,
            colorBgElevated: themeColors.modalBg,
            colorBorder: themeColors.border,
            colorText: themeColors.text,
            colorTextSecondary: themeColors.textSecondary,
            fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif",
            borderRadius: 6,
          },
          components: {
            Button: {
              primaryColor: '#FFFFFF',
              defaultColor: isDarkMode ? '#FFFFFF' : '#2c2c2c',
              defaultBg: isDarkMode ? '#2c2d33' : '#FFFFFF',
              defaultBorderColor: isDarkMode ? '#35363e' : '#dcdcd4',
            },
            Modal: {
              contentBg: isDarkMode ? '#222327' : '#FFFFFF',
              headerBg: isDarkMode ? '#222327' : '#FFFFFF',
              titleColor: isDarkMode ? '#FFFFFF' : '#2c2c2c',
            },
            Input: {
              colorBgContainer: isDarkMode ? '#2c2d33' : '#FFFFFF',
              colorBorder: isDarkMode ? '#35363e' : '#dcdcd4',
              colorText: isDarkMode ? '#FFFFFF' : '#2c2c2c',
              colorTextPlaceholder: isDarkMode ? '#71717a' : '#888888',
            },
            Select: {
              colorBgContainer: isDarkMode ? '#1A2234' : '#FFFFFF',
              colorBorder: isDarkMode ? '#1E293B' : '#E2E8F0',
              colorText: isDarkMode ? '#FFFFFF' : '#0F172A',
              colorTextPlaceholder: isDarkMode ? '#64748B' : '#94A3B8',
              optionSelectedBg: isDarkMode ? '#1E293B' : '#F1F5F9',
              optionSelectedColor: isDarkMode ? '#D4FF5E' : '#131926',
            },
            Layout: {
              siderBg: isDarkMode ? '#0B0F17' : '#FFFFFF',
              headerBg: themeColors.cardBg,
              headerHeight: 64,
            },
            Menu: {
              darkItemBg: '#0B0F17',
              darkItemSelectedBg: '#131926',
              darkItemColor: '#CBD5E1',
              darkItemSelectedColor: '#FFFFFF',
            },
            Table: {
              headerBg: themeColors.tableHeaderBg,
              headerColor: themeColors.tableHeaderText,
              rowHoverBg: themeColors.tableRowHover,
            },
          },
        }}
      >
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  );
};

ThemeProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
};

export default ThemeContext;
