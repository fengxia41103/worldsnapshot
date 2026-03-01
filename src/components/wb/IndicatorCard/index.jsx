import PropTypes from "prop-types";
import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { Box, Chip, Paper, Typography } from "@mui/material";

const IndicatorCard = ({ indicator }) => {
  const navigate = useNavigate();
  const activeData = useSelector((state) => state.wb.activeData);

  const topicValue = indicator.topics?.[0]?.value || indicator.topics?.[0];
  const sourceValue = indicator.source?.value || indicator.source;

  // Check if this indicator has data
  const hasData = activeData.some((d) => d.indicator === indicator.id);

  return (
    <Paper
      elevation={1}
      sx={{
        p: 3,
        cursor: "pointer",
        transition: "all 0.2s",
        border: hasData ? 2 : 0,
        borderColor: hasData ? "success.main" : "transparent",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: 4,
        },
      }}
      onClick={() => {
        if (topicValue) {
          navigate(`/topics/${encodeURIComponent(topicValue)}`);
        } else {
          navigate(`/indicator/${indicator.id}`);
        }
      }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", mb: 2 }}>
        <TrendingUpIcon sx={{ mr: 2, color: "primary.main", fontSize: 32 }} />
        <Box sx={{ flex: 1 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {indicator.name}
            </Typography>
            {hasData && (
              <CheckCircleIcon sx={{ color: "success.main", fontSize: 20 }} />
            )}
          </Box>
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
        {hasData && <Chip label="Has Data" size="small" color="success" />}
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
