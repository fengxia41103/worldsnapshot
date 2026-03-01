import PropTypes from "prop-types";
import React from "react";
import { useNavigate } from "react-router-dom";

import PublicIcon from "@mui/icons-material/Public";
import { Box, Chip, Paper, Typography } from "@mui/material";

const CountryCard = ({ country }) => {
  const navigate = useNavigate();

  return (
    <Paper
      elevation={1}
      sx={{
        p: 3,
        cursor: "pointer",
        transition: "all 0.2s",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: 4,
        },
      }}
      onClick={() => navigate(`/country/${country.id}`)}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", mb: 2 }}>
        <PublicIcon sx={{ mr: 2, color: "primary.main", fontSize: 40 }} />
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
            {country.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {country.id}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        {country.region?.value && (
          <Chip
            label={country.region.value}
            size="small"
            color="primary"
            variant="outlined"
          />
        )}
        {country.incomeLevel?.value && (
          <Chip
            label={country.incomeLevel.value}
            size="small"
            color="secondary"
            variant="outlined"
          />
        )}
      </Box>
    </Paper>
  );
};

CountryCard.propTypes = {
  country: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    region: PropTypes.shape({
      value: PropTypes.string,
    }),
    incomeLevel: PropTypes.shape({
      value: PropTypes.string,
    }),
  }).isRequired,
};

export default CountryCard;
