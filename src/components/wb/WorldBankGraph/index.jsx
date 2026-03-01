import { isEmpty } from "lodash";
import PropTypes from "prop-types";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import { Box, CircularProgress, Typography } from "@mui/material";

import { HighchartGraph } from "@fengxia41103/storybook";

const WorldBankGraph = (props) => {
  const { indicator } = props;
  const [loading, setLoading] = useState(true);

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

    if (hasAllResponses) {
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
    return (
      <Box sx={{ p: 3, bgcolor: "error.light", borderRadius: 1 }}>
        {indicatorErrors.map((err, idx) => (
          <Typography key={idx} variant="body2" color="error.dark" gutterBottom>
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
      <HighchartGraph
        title=""
        type="column"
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
