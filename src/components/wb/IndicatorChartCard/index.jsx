import PropTypes from "prop-types";
import React, { useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";

import BarChartIcon from "@mui/icons-material/BarChart";
import CloseIcon from "@mui/icons-material/Close";
import CloseFullscreenIcon from "@mui/icons-material/CloseFullscreen";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import {
  Alert,
  Box,
  Card,
  CardContent,
  IconButton,
  Link,
  Skeleton,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";

import HighchartGraph from "@Components/ui/HighchartGraph";
import LazyMount from "@Components/ui/LazyMount";

import { countryColors } from "@Models/catalog";
import useIndicatorSeries from "@Models/worldbank/useIndicatorSeries";

import { rankingChart, trendSeries } from "./chartData";

const CHART_HEIGHT = 320;
const EXPANDED_HEIGHT = 520;

const ChartBody = ({ indicatorId, countryCodes, view, visible, height }) => {
  const { status, data, error } = useIndicatorSeries(
    indicatorId,
    countryCodes,
    visible,
  );
  // Colors follow the selected-country order, so they match the country picker.
  const colors = useMemo(() => countryColors(countryCodes), [countryCodes]);

  if (status === "idle" || status === "loading") {
    return <Skeleton variant="rounded" height={height} />;
  }
  if (status === "error") {
    return <Alert severity="warning">{error.message}</Alert>;
  }
  if (data.series.length === 0 || data.years.length === 0) {
    return (
      <Alert severity="info">
        The World Bank has no data for these countries.
      </Alert>
    );
  }
  if (view === "ranking") {
    const { categories, series } = rankingChart(data, colors);
    return (
      <HighchartGraph
        type="bar"
        categories={categories}
        data={series}
        height={Math.max(height, categories.length * 34 + 60)}
        legendEnabled={false}
        keepNegative
        dataLabels
      />
    );
  }
  return (
    <HighchartGraph
      type="line"
      categories={data.years}
      data={trendSeries(data, colors)}
      height={height}
      keepNegative
    />
  );
};

ChartBody.propTypes = {
  indicatorId: PropTypes.string.isRequired,
  countryCodes: PropTypes.arrayOf(PropTypes.string).isRequired,
  view: PropTypes.oneOf(["trend", "ranking"]).isRequired,
  visible: PropTypes.bool.isRequired,
  height: PropTypes.number.isRequired,
};

/** A dashboard card: one indicator for the selected countries, as a trend or a ranking. */
const IndicatorChartCard = ({
  indicatorId,
  countryCodes,
  title,
  subtitle,
  defaultView = "trend",
  onRemove,
  lazy = true,
  expanded = false,
  onToggleExpand,
}) => {
  const [view, setView] = useState(defaultView);
  const height = expanded ? EXPANDED_HEIGHT : CHART_HEIGHT;

  return (
    <Card variant="outlined" sx={{ height: "100%" }}>
      <CardContent>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1, mb: 1 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Link
              component={RouterLink}
              to={`/indicator/${indicatorId}`}
              underline="hover"
              color="inherit"
            >
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                {title}
              </Typography>
            </Link>
            {subtitle && subtitle !== title && (
              <Typography variant="caption" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <ToggleButtonGroup
            size="small"
            exclusive
            value={view}
            onChange={(_e, next) => next && setView(next)}
            aria-label="Chart view"
          >
            <ToggleButton value="trend" aria-label="Trend over time">
              <Tooltip title="Trend over time">
                <ShowChartIcon fontSize="small" />
              </Tooltip>
            </ToggleButton>
            <ToggleButton value="ranking" aria-label="Latest ranking">
              <Tooltip title="Latest values, ranked">
                <BarChartIcon fontSize="small" />
              </Tooltip>
            </ToggleButton>
          </ToggleButtonGroup>
          {onToggleExpand && (
            <Tooltip title={expanded ? "Shrink chart" : "Expand to full width"}>
              <IconButton
                size="small"
                onClick={onToggleExpand}
                aria-label={expanded ? "Shrink chart" : "Expand chart"}
                aria-pressed={expanded}
              >
                {expanded ? (
                  <CloseFullscreenIcon fontSize="small" />
                ) : (
                  <OpenInFullIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>
          )}
          {onRemove && (
            <Tooltip title="Remove from my indicators">
              <IconButton size="small" onClick={onRemove} aria-label="Remove">
                <CloseIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </Box>

        {lazy ? (
          <LazyMount minHeight={height}>
            {(visible) => (
              <ChartBody
                indicatorId={indicatorId}
                countryCodes={countryCodes}
                view={view}
                visible={visible}
                height={height}
              />
            )}
          </LazyMount>
        ) : (
          <ChartBody
            indicatorId={indicatorId}
            countryCodes={countryCodes}
            view={view}
            visible
            height={height}
          />
        )}
      </CardContent>
    </Card>
  );
};

IndicatorChartCard.propTypes = {
  indicatorId: PropTypes.string.isRequired,
  countryCodes: PropTypes.arrayOf(PropTypes.string).isRequired,
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  defaultView: PropTypes.oneOf(["trend", "ranking"]),
  onRemove: PropTypes.func,
  lazy: PropTypes.bool,
  expanded: PropTypes.bool,
  onToggleExpand: PropTypes.func,
};

export default IndicatorChartCard;
