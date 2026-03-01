import { createTheme, responsiveFontSizes } from "@mui/material/styles";

import shadows from "./shadows";
import typography from "./typography";

// Material Design 3 Color Palette
// Based on M3 dynamic color system
const m3Colors = {
  primary: {
    main: "#6750A4", // Primary 40
    light: "#EADDFF", // Primary 90
    dark: "#21005D", // Primary 10
    contrastText: "#FFFFFF",
  },
  secondary: {
    main: "#625B71", // Secondary 40
    light: "#E8DEF8", // Secondary 90
    dark: "#1D192B", // Secondary 10
    contrastText: "#FFFFFF",
  },
  tertiary: {
    main: "#7D5260", // Tertiary 40
    light: "#FFD8E4", // Tertiary 90
    dark: "#31111D", // Tertiary 10
    contrastText: "#FFFFFF",
  },
  error: {
    main: "#B3261E", // Error 40
    light: "#F9DEDC", // Error 90
    dark: "#410E0B", // Error 10
    contrastText: "#FFFFFF",
  },
  success: {
    main: "#146C2E", // Custom green
    light: "#C4EED0",
    dark: "#0A3818",
    contrastText: "#FFFFFF",
  },
  background: {
    default: "#FEF7FF", // Surface
    paper: "#FFFBFE", // Surface variant
  },
  text: {
    primary: "#1C1B1F", // On surface
    secondary: "#49454F", // On surface variant
  },
  divider: "#79747E", // Outline
};

const theme = responsiveFontSizes(
  createTheme({
    spacing: 4, // M3 uses 4px base spacing
    palette: m3Colors,
    shape: {
      borderRadius: 12, // M3 uses larger, more rounded corners
    },
    shadows,
    typography: {
      ...typography,
      // M3 Typography scale
      fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
      h1: {
        fontSize: "3.5rem",
        fontWeight: 400,
        lineHeight: 1.2,
      },
      h2: {
        fontSize: "2.8rem",
        fontWeight: 400,
        lineHeight: 1.2,
      },
      h3: {
        fontSize: "2.25rem",
        fontWeight: 400,
        lineHeight: 1.3,
      },
      h4: {
        fontSize: "1.75rem",
        fontWeight: 400,
        lineHeight: 1.4,
      },
      h5: {
        fontSize: "1.5rem",
        fontWeight: 400,
        lineHeight: 1.4,
      },
      h6: {
        fontSize: "1.25rem",
        fontWeight: 500,
        lineHeight: 1.4,
      },
      body1: {
        fontSize: "1rem",
        fontWeight: 400,
        lineHeight: 1.5,
      },
      body2: {
        fontSize: "0.875rem",
        fontWeight: 400,
        lineHeight: 1.43,
      },
      button: {
        fontSize: "0.875rem",
        fontWeight: 500,
        textTransform: "none", // M3 doesn't use all caps
      },
    },
    components: {
      // M3 Component customizations
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 20, // M3 full corner radius for buttons
            padding: "10px 24px",
            boxShadow: "none",
          },
          contained: {
            boxShadow: "none",
            "&:hover": {
              boxShadow:
                "0px 1px 2px rgba(0, 0, 0, 0.3), 0px 1px 3px 1px rgba(0, 0, 0, 0.15)",
            },
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            boxShadow:
              "0px 1px 2px rgba(0, 0, 0, 0.3), 0px 1px 3px 1px rgba(0, 0, 0, 0.15)",
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            borderRadius: 12,
          },
          elevation1: {
            boxShadow:
              "0px 1px 2px rgba(0, 0, 0, 0.3), 0px 1px 3px 1px rgba(0, 0, 0, 0.15)",
          },
          elevation2: {
            boxShadow:
              "0px 1px 2px rgba(0, 0, 0, 0.3), 0px 2px 6px 2px rgba(0, 0, 0, 0.15)",
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 8,
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            "& .MuiOutlinedInput-root": {
              borderRadius: 4, // M3 uses smaller radius for text fields
            },
          },
        },
      },
    },
    table: {
      minWidth: 650,
    },
  }),
);

export default theme;
