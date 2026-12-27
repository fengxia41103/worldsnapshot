import PropTypes from "prop-types";
import React from "react";

import { Box, Container, Typography } from "@mui/material";

const NotFoundView = ({
  title = "Page not found",
  message = "We do not have what you are looking for.",
}) => (
  <Box
    sx={{
      minHeight: "60vh",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
    }}
  >
    <Container maxWidth="sm">
      <Typography variant="h3" color="primary" gutterBottom>
        {title}
      </Typography>
      <Typography variant="body1">{message}</Typography>
    </Container>
  </Box>
);

NotFoundView.propTypes = {
  title: PropTypes.string,
  message: PropTypes.string,
};

export default NotFoundView;
