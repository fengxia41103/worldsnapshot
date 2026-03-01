import PropTypes from "prop-types";
import React from "react";
import { useNavigate } from "react-router-dom";

import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { Box, Chip, Paper, Typography } from "@mui/material";

const IndicatorCard = ({ indicator }) => {
  const navigate = useNavigate();

  const topicValue = indicator.topics?.[0]?.value || indicator.topics?.[0];
  const sourceValue = indicator.source?.value || indicator.source;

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
      onClick={() => navigate(`/topics/${encodeURIComponent(topicValue)}`)}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", mb: 2 }}>
        <TrendingUpIcon sx={{ mr: 2, color: "primary.main", fontSize: 32 }} />
        <Box sx={{ flex: 1 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
            {indicator.name}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {indicator.description || "No description available"}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
        {topicValue && (
          <Chip
            label={topicValue}
            size="small"
            color="primary"
            variant="outlined"
          />
        )}
        {sourceValue && (
          <Chip
            label={sourceValue}
            size="small"
            color="secondary"
            variant="outlined"
          />
        )}
      </Box>
    </Paper>
  );
};

IndicatorCard.propTypes = {
  indicator: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string,
    topics: PropTypes.array,
    source: PropTypes.oneOfType([PropTypes.object, PropTypes.string]),
  }).isRequired,
};

export default IndicatorCard;
