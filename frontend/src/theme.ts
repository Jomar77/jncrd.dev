import { extendTheme } from '@chakra-ui/react';

const theme = extendTheme({
  config: {
    initialColorMode: 'dark',
    useSystemColorMode: false,
  },
  fonts: {
    heading: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`,
    body: `'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`,
  },
  colors: {
    brand: {
      50: '#e8e0ff',
      100: '#c4b5fd',
      200: '#a78bfa',
      300: '#8b5cf6',
      400: '#7c3aed',
      500: '#6d28d9',
      600: '#5b21b6',
      700: '#4c1d95',
      800: '#3b0764',
      900: '#2e1065',
    },
    accent: {
      cyan: '#22d3ee',
      pink: '#f472b6',
      green: '#34d399',
      orange: '#fb923c',
    },
    surface: {
      dark: '#0d0d0d',
      card: '#1a1a1a',
      cardHover: '#212121',
      border: '#2a2a2a',
      borderLight: '#333333',
    },
  },
  styles: {
    global: {
      'html, body': {
        bg: 'surface.dark',
        color: 'whiteAlpha.900',
        scrollBehavior: 'smooth',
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
        borderRadius: 'xl',
      },
    },
  },
});

export default theme;
