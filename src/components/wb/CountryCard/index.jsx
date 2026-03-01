import PropTypes from "prop-types";
import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PublicIcon from "@mui/icons-material/Public";
import { Box, Chip, Paper, Typography } from "@mui/material";

const CountryCard = ({ country }) => {
  const navigate = useNavigate();
  const activeCountries = useSelector((state) => state.wb.activeCountries);

  const isActive = activeCountries.includes(country.id);

  return (
    <Paper
      elevation={1}
      sx={{
        p: 3,
        cursor: "pointer",
        transition: "all 0.2s",
        border: isActive ? 1 : 0,
        borderColor: isActive ? "success.main" : "transparent",
        bgcolor: isActive ? "success.light" : "background.paper",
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
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {country.name}
            </Typography>
            {isActive && (
              <CheckCircleIcon sx={{ color: "success.main", fontSize: 20 }} />
            )}
          </Box>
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
        {isActive && <Chip label="Active" size="small" color="success" />}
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
