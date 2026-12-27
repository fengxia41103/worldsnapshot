import PropTypes from "prop-types";
import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import SearchIcon from "@mui/icons-material/Search";
import {
  Box,
  Card,
  CardActionArea,
  CardContent,
  Container,
  Grid,
  InputAdornment,
  Skeleton,
  TextField,
  Typography,
} from "@mui/material";

import { sourceCounts, topicCounts } from "@Models/worldbank/groups";

const KINDS = {
  topics: {
    title: "Topics",
    blurb:
      "World Bank subject areas. An indicator can belong to more than one topic.",
    count: topicCounts,
    href: (name) => `/topics/${encodeURIComponent(name)}`,
  },
  sources: {
    title: "Sources",
    blurb: "The databases the indicators come from, largest first.",
    count: sourceCounts,
    href: (name) => `/sources/${encodeURIComponent(name)}`,
  },
};

/** Index of all topics or all sources, as cards with indicator counts. */
const GroupIndex = ({ kind }) => {
  const config = KINDS[kind];
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const indicators = useSelector((state) => state.wb.indicators);

  const groups = useMemo(() => config.count(indicators), [config, indicators]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? groups.filter((g) => g.name.toLowerCase().includes(q)) : groups;
  }, [groups, query]);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
        {config.title}
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        {config.blurb}
      </Typography>

      <TextField
        fullWidth
        placeholder={`Filter ${config.title.toLowerCase()}`}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        sx={{ mb: 4, bgcolor: "background.paper" }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          },
          htmlInput: { "aria-label": `Filter ${config.title.toLowerCase()}` },
        }}
      />

      {indicators.length === 0 ? (
        <Grid container spacing={3}>
          {[...Array(6)].map((_, idx) => (
            <Grid key={idx} size={{ xs: 12, sm: 6, md: 4 }}>
              <Skeleton variant="rounded" height={96} />
            </Grid>
          ))}
        </Grid>
      ) : shown.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 6, textAlign: "center" }}>
          Nothing matches.
        </Typography>
      ) : (
        <Grid container spacing={3}>
          {shown.map((g) => (
            <Grid key={g.name} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card variant="outlined" sx={{ height: "100%" }}>
                <CardActionArea
                  sx={{ height: "100%" }}
                  onClick={() => navigate(config.href(g.name))}
                >
                  <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                      {g.name}
                    </Typography>
                    <Box
                      component="span"
                      sx={{ color: "text.secondary", typography: "body2" }}
                    >
                      {g.count.toLocaleString()}{" "}
                      {g.count === 1 ? "indicator" : "indicators"}
                    </Box>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

GroupIndex.propTypes = {
  kind: PropTypes.oneOf(["topics", "sources"]).isRequired,
};

export default GroupIndex;
