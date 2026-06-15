import { extendTheme } from '@chakra-ui/react';

const theme = extendTheme({
  config: {
    initialColorMode: 'dark',
    useSystemColorMode: false,
  },
  fonts: {
    heading: 'var(--font-heading)',
    body: 'var(--font-body)',
    mono: 'var(--font-mono)',
  },
  colors: {
    brand: {
      50: 'var(--brand-50)',
      100: 'var(--brand-100)',
      200: 'var(--brand-200)',
      300: 'var(--brand-300)',
      400: 'var(--brand-400)',
      500: 'var(--brand-500)',
      600: 'var(--brand-600)',
      700: 'var(--brand-700)',
      800: 'var(--brand-800)',
      900: 'var(--brand-900)',
    },
    accent: {
      cyan: 'var(--accent-cyan)',
      pink: 'var(--accent-pink)',
      green: 'var(--accent-green)',
      orange: 'var(--accent-orange)',
    },
    surface: {
      dark: 'var(--surface-dark)',
      card: 'var(--surface-card)',
      cardHover: 'var(--surface-card-hover)',
      border: 'var(--surface-border)',
      borderLight: 'var(--surface-border-light)',
    },
  },
  radii: {
    none: '0px',
    sm: 'var(--border-radius-sm, 4px)',
    md: 'var(--border-radius-md, 8px)',
    lg: 'var(--border-radius-lg, 12px)',
    xl: 'var(--border-radius-xl, 16px)',
    '2xl': 'var(--border-radius-2xl, 24px)',
    full: '9999px',
  },
  styles: {
    global: {
      'html, body': {
        bg: 'surface.dark',
        color: 'whiteAlpha.900',
        scrollBehavior: 'smooth',
        overflowX: 'hidden',
        maxWidth: '100%',
      },
      '::-webkit-scrollbar': {
        width: '6px',
      },
      '::-webkit-scrollbar-track': {
        bg: 'surface.dark',
      },
      '::-webkit-scrollbar-thumb': {
        bg: 'brand.600',
        borderRadius: 'full',
      },
    },
  },
  components: {
    Button: {
      baseStyle: {
        fontWeight: '600',
        borderRadius: 'var(--border-radius-btn, 12px)',
      },
    },
  },
});

export default theme;
