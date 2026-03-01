import { isEmpty } from "lodash";
import PropTypes from "prop-types";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import {
  Box,
  CircularProgress,
  FormControl,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";

import { HighchartGraph } from "@fengxia41103/storybook";

const WorldBankGraph = (props) => {
  const { indicator } = props;
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState("column");

  const activeData = useSelector((state) => state.wb.activeData);
  const activeDataErrors = useSelector((state) => state.wb.activeDataErrors);
  const activeCountries = useSelector((state) => state.wb.activeCountries);

  const indicatorData = activeData.filter((x) => x.indicator === indicator);
  const indicatorErrors = activeDataErrors.filter(
    (x) => x.indicator === indicator,
  );

  useEffect(() => {
    // Check if we have data or errors for all active countries
    const processedCountries = [
      ...indicatorData.map((x) => x.countryCode),
      ...indicatorErrors.map((x) => x.countryCode),
    ];

    const hasAllResponses = activeCountries.every((countryCode) =>
      processedCountries.includes(countryCode),
    );

    // Stop loading if all responses received OR if we have at least some data/errors
    if (
      hasAllResponses ||
      indicatorData.length > 0 ||
      indicatorErrors.length > 0
    ) {
      setLoading(false);
    }
  }, [indicatorData, indicatorErrors, activeCountries]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (indicatorErrors.length > 0) {
    // Remove duplicate errors (same country + error message)
    const uniqueErrors = indicatorErrors.filter(
      (err, index, self) =>
        index ===
        self.findIndex(
          (e) => e.countryCode === err.countryCode && e.error === err.error,
        ),
    );

    return (
      <Box sx={{ p: 3, bgcolor: "error.main", borderRadius: 1 }}>
        {uniqueErrors.map((err, idx) => (
          <Typography
            key={idx}
            variant="body2"
            color="common.white"
            gutterBottom
          >
            <strong>{err.countryCode}:</strong> {err.error}
          </Typography>
        ))}
      </Box>
    );
  }

  if (isEmpty(indicatorData)) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="body1" color="common.white">
          Data is not available for this indicator.
        </Typography>
      </Box>
    );
  }

  // get categories
  const [firstSet] = indicatorData;
  const { data: firstSetData } = firstSet;

  // Check if data array is empty
  if (isEmpty(firstSetData)) {
    return (
      <Box sx={{ p: 4, textAlign: "center" }}>
        <Typography variant="body1" color="common.white">
          No data available for this indicator.
        </Typography>
      </Box>
    );
  }

  const categories = firstSetData.map((x) => x.year);

  const chartData = indicatorData.map((x) => ({
    name: x.countryCode,
    data: x.data.map((x) => x.value),
  }));

  // Render graphs
  const footer = "Source: The World Bank";
  return (
    <Box sx={{ width: 1 }}>
      {/* Chart Type Selector */}
      <Box sx={{ mb: 2, display: "flex", justifyContent: "flex-end" }}>
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <Select
            value={chartType}
            onChange={(e) => setChartType(e.target.value)}
            displayEmpty
          >
            <MenuItem value="column">Column</MenuItem>
            <MenuItem value="bar">Bar</MenuItem>
            <MenuItem value="line">Line</MenuItem>
            <MenuItem value="area">Area</MenuItem>
            <MenuItem value="scatter">Scatter</MenuItem>
            <MenuItem value="pie">Pie</MenuItem>
          </Select>
        </FormControl>
      </Box>

      <HighchartGraph
        title=""
        type={chartType}
        categories={categories}
        data={chartData}
        footer={footer}
        legendEnabled
      />
    </Box>
  );
};

WorldBankGraph.propTypes = {
  indicator: PropTypes.string.isRequired,
  data: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.number,
    }),
  ),
};

export default WorldBankGraph;
