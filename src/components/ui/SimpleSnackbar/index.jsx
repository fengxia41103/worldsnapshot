import PropTypes from "prop-types";
import React, { useState } from "react";

import { Snackbar } from "@mui/material";

/** Bottom-right toast that hides itself after 3 seconds. Renders nothing without `msg`. */
const SimpleSnackbar = ({ msg }) => {
  // Track the message that was dismissed, so a new message opens it again.
  const [dismissed, setDismissed] = useState(null);

  if (!msg) return null;

  return (
    <Snackbar
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      open={dismissed !== msg}
      onClose={() => setDismissed(msg)}
      autoHideDuration={3000}
      message={msg}
    />
  );
};

SimpleSnackbar.propTypes = {
  msg: PropTypes.string,
};

export default SimpleSnackbar;
