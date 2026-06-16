import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#0e1a28',
      dark: '#0a121d',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#fb641b',
      dark: '#e05310',
      contrastText: '#ffffff',
    },
    info: {
      main: '#2874f0',
      dark: '#145ec7',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f7f9fc',
      paper: '#ffffff',
    },
    text: {
      primary: '#191c1e',
      secondary: '#44474c',
    },
    error: {
      main: '#ba1a1a',
      light: '#ffdad6',
      dark: '#93000a',
    },
    custom: {
      primaryContainer: '#232f3e',
      tertiary: '#00173f',
      tertiaryContainer: '#002b68',
      surfaceContainerLowest: '#ffffff',
      surfaceContainerLow: '#f2f4f7',
      surfaceContainer: '#eceef1',
      surfaceContainerHigh: '#e6e8eb',
      surfaceContainerHighest: '#e0e3e6',
      outline: '#75777c',
      outlineVariant: '#c5c6cc',
    }
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
    h1: {
      fontSize: '48px',
      fontWeight: 700,
      lineHeight: '56px',
      letterSpacing: '-0.02em',
    },
    h2: {
      fontSize: '32px',
      fontWeight: 700,
      lineHeight: '40px',
      letterSpacing: '-0.01em',
    },
    h3: {
      fontSize: '24px',
      fontWeight: 600,
      lineHeight: '32px',
    },
    h4: {
      fontSize: '20px',
      fontWeight: 600,
      lineHeight: '28px',
    },
    h5: {
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: '24px',
    },
    body1: {
      fontSize: '16px',
      fontWeight: 400,
      lineHeight: '24px',
    },
    body2: {
      fontSize: '14px',
      fontWeight: 400,
      lineHeight: '20px',
    },
    button: {
      fontSize: '16px',
      fontWeight: 600,
      lineHeight: '24px',
      textTransform: 'none',
    },
    caption: {
      fontSize: '12px',
      fontWeight: 500,
      lineHeight: '16px',
    }
  },
  shape: {
    borderRadius: 4,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '4px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
        size: 'small',
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#c5c6cc',
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: '#75777c',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#002b68',
          },
        },
      },
    },
  },
});

export default theme;
