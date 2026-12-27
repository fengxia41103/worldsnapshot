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

import { sourceName, topicName } from "@Models/worldbank/fields";
import { searchIndicators } from "@Models/worldbank/search";

const WorldBankIndicatorList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [topicFilter, setTopicFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");

  const indicators = useSelector((state) => state.wb.indicators);
  const pinned = useSelector((state) => state.wb.selectedIndicators);

  // Pinned indicators sort first
  const indicatorsWithData = useMemo(() => new Set(pinned), [pinned]);

  // Get unique topics and sources
  const topics = useMemo(
    () => ["all", ...new Set(indicators.map(topicName).filter(Boolean))].sort(),
    [indicators],
  );

  const sources = useMemo(
    () =>
      ["all", ...new Set(indicators.map(sourceName).filter(Boolean))].sort(),
    [indicators],
  );

  // Filter indicators
  const filteredIndicators = useMemo(() => {
    // With a query, keep the search ranking; without one, list everything.
    const base = searchTerm.trim()
      ? searchIndicators(indicators, searchTerm)
      : indicators;
    const filtered = base.filter((indicator) => {
      const indicatorTopic = topicName(indicator);
      const matchesTopic =
        topicFilter === "all" || indicatorTopic === topicFilter;

      const indicatorSource = sourceName(indicator);
      const matchesSource =
        sourceFilter === "all" || indicatorSource === sourceFilter;

      return matchesTopic && matchesSource;
    });

    if (searchTerm.trim()) return filtered;

    // Sort: pinned indicators first, then alphabetically
    return [...filtered].sort((a, b) => {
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
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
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
            <Grid size={{ xs: 12 }} key={idx}>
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
            <Grid size={{ xs: 12 }} key={indicator.id}>
              <IndicatorCard indicator={indicator} />
            </Grid>
          ))}
          {filteredIndicators.length > 50 && (
            <Grid size={{ xs: 12 }}>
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
