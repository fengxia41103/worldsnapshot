import { createTheme, responsiveFontSizes } from "@mui/material/styles";

import { BRAND } from "./brand";
import shadows from "./shadows";
import typography from "./typography";

// DATA USA inspired palette: dark blue, slate, gold accent on white and light gray.
const palette = {
  primary: {
    main: BRAND.blue,
    light: BRAND.mist,
    dark: BRAND.navy,
    contrastText: "#FFFFFF",
  },
  secondary: {
    main: BRAND.slate,
    light: "#C9D5DD",
    dark: "#4A6170",
    contrastText: "#FFFFFF",
  },
  // Accent for calls to action and highlights. Dark text: white on gold fails contrast.
  accent: {
    main: BRAND.gold,
    light: "#F3E3B3",
    dark: BRAND.goldDark,
    contrastText: "#1B2A33",
  },
  error: {
    main: "#C0392B", // the plan's #E74C3C is too light for white text
    light: "#F9DEDC",
    dark: "#7B241C",
    contrastText: "#FFFFFF",
  },
  success: {
    main: "#1E8449", // the plan's #27AE60, darkened for text contrast
    light: "#D4EFDF",
    dark: "#145A32",
    contrastText: "#FFFFFF",
  },
  background: {
    default: "#F5F5F5",
    paper: "#FFFFFF",
  },
  text: {
    primary: "#2C3E50",
    secondary: "#5D6D7E", // the plan's #7F8C8D is below 4.5:1 on white
  },
  divider: "#D5DCE1",
};

const theme = responsiveFontSizes(
  createTheme({
    spacing: 4, // M3 uses 4px base spacing
    palette,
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
