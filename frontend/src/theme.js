import { createTheme } from '@mui/material/styles';

// A custom theme for this app
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2', // Un azul clásico de Material Design
    },
    secondary: {
      main: '#dc004e', // Un rosa vibrante para acentos
    },
    error: {
      main: '#f44336', // Rojo estándar para errores
    },
    background: {
      default: '#f4f6f8', // Un gris muy claro para el fondo
      paper: '#ffffff',   // Blanco para las superficies como Cards
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h4: {
        fontWeight: 600,
    },
    h5: {
        fontWeight: 500,
    }
  }
});

export default theme;
