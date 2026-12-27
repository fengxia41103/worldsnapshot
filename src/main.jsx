import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";

import { CssBaseline, ThemeProvider } from "@mui/material";

import App from "@/App";
import theme from "@/theme";

import GlobalStore from "@Models/store";

import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <Provider store={GlobalStore}>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </Provider>,
);
