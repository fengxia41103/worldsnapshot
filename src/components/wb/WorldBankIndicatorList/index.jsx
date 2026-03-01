import { isEmpty } from "lodash";
import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";

import SearchIcon from "@mui/icons-material/Search";
import {
  Box,
  Container,
  Grid,
  InputAdornment,
  MenuItem,
  Select,
  Skeleton,
  TextField,
  Typography,
} from "@mui/material";

import IndicatorCard from "@Components/wb/IndicatorCard";

const WorldBankIndicatorList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [topicFilter, setTopicFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");

  const indicators = useSelector((state) => state.wb.indicators);
  const activeData = useSelector((state) => state.wb.activeData);

  // Get indicators with data
  const indicatorsWithData = useMemo(
    () => new Set(activeData.map((d) => d.indicator)),
    [activeData],
  );

  // Get unique topics and sources
  const topics = useMemo(
    () =>
      [
        "all",
        ...new Set(
          indicators
            .map((i) => i.topics?.[0]?.value || i.topics?.[0])
            .filter((t) => t),
        ),
      ].sort(),
    [indicators],
  );

  const sources = useMemo(
    () =>
      [
        "all",
        ...new Set(
          indicators.map((i) => i.source?.value || i.source).filter((s) => s),
        ),
      ].sort(),
    [indicators],
  );

  // Filter indicators
  const filteredIndicators = useMemo(() => {
    const filtered = indicators.filter((indicator) => {
      const matchesSearch =
        indicator.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (indicator.description &&
          indicator.description
            .toLowerCase()
            .includes(searchTerm.toLowerCase()));

      const indicatorTopic =
        indicator.topics?.[0]?.value || indicator.topics?.[0];
      const matchesTopic =
        topicFilter === "all" || indicatorTopic === topicFilter;

      const indicatorSource = indicator.source?.value || indicator.source;
      const matchesSource =
        sourceFilter === "all" || indicatorSource === sourceFilter;

      return matchesSearch && matchesTopic && matchesSource;
    });

    // Sort: indicators with data first, then alphabetically
    return filtered.sort((a, b) => {
      const aHasData = indicatorsWithData.has(a.id);
      const bHasData = indicatorsWithData.has(b.id);

      if (aHasData && !bHasData) return -1;
      if (!aHasData && bHasData) return 1;
      return a.name.localeCompare(b.name);
    });
  }, [indicators, searchTerm, topicFilter, sourceFilter, indicatorsWithData]);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
          Indicators
        </Typography>
        <Typography variant="h6" color="text.secondary">
          {filteredIndicators.length} indicators
        </Typography>
      </Box>

      {/* Filters */}
      <Box sx={{ mb: 4, display: "flex", gap: 2, flexWrap: "wrap" }}>
        <TextField
          placeholder="Search indicators..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ flex: 1, minWidth: 300 }}
        />

        <Select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          sx={{ minWidth: 200 }}
        >
          <MenuItem value="all">All Topics</MenuItem>
          {topics.slice(1).map((topic) => (
            <MenuItem key={topic} value={topic}>
              {topic}
            </MenuItem>
          ))}
        </Select>

        <Select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          sx={{ minWidth: 200 }}
        >
          <MenuItem value="all">All Sources</MenuItem>
          {sources.slice(1).map((source) => (
            <MenuItem key={source} value={source}>
              {source}
            </MenuItem>
          ))}
        </Select>
      </Box>

      {/* Indicator Grid */}
      {indicators.length === 0 ? (
        <Grid container spacing={3}>
          {[...Array(10)].map((_, idx) => (
            <Grid item xs={12} key={idx}>
              <Skeleton variant="rectangular" height={120} />
            </Grid>
          ))}
        </Grid>
      ) : isEmpty(filteredIndicators) ? (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No indicators found
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredIndicators.slice(0, 50).map((indicator) => (
            <Grid item xs={12} key={indicator.id}>
              <IndicatorCard indicator={indicator} />
            </Grid>
          ))}
          {filteredIndicators.length > 50 && (
            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary" align="center">
                Showing 50 of {filteredIndicators.length} indicators. Use
                filters to narrow results.
              </Typography>
            </Grid>
          )}
        </Grid>
      )}
    </Container>
  );
};

export default WorldBankIndicatorList;
