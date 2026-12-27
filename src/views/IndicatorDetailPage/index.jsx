import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";

import PushPinIcon from "@mui/icons-material/PushPin";
import PushPinOutlinedIcon from "@mui/icons-material/PushPinOutlined";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Container,
  Grid,
  Paper,
  Typography,
} from "@mui/material";

import CountryPicker from "@Components/wb/CountryPicker";
import IndicatorChartCard from "@Components/wb/IndicatorChartCard";
import WorldMapCard from "@Components/wb/WorldMapCard";

import {
  addRecentIndicator,
  addSelectedIndicator,
  removeSelectedIndicator,
} from "@Models/worldbank";
import { relatedIndicators } from "@Models/worldbank/search";

const IndicatorDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const indicators = useSelector((state) => state.wb.indicators);
  const countryCodes = useSelector((state) => state.wb.activeCountries);
  const pinned = useSelector((state) => state.wb.selectedIndicators);

  const navigate = useNavigate();
  const indicator = indicators.find((i) => i.id === id);
  const related = useMemo(
    () => (indicator ? relatedIndicators(indicators, indicator) : []),
    [indicators, indicator],
  );

  // Remember the visit once the indicator is known (unknown ids are not recorded).
  const found = Boolean(indicator);
  useEffect(() => {
    if (found) dispatch(addRecentIndicator(id));
  }, [dispatch, id, found]);

  if (!indicator) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h5" color="text.secondary">
          {indicators.length === 0 ? "Loading..." : "Indicator not found"}
        </Typography>
      </Container>
    );
  }

  const topicValue = indicator.topics?.[0]?.value;
  const sourceValue = indicator.source?.value;
  const isPinned = pinned.includes(id);

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Paper variant="outlined" sx={{ p: 4, mb: 3 }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 3 }}>
          <TrendingUpIcon sx={{ fontSize: 56, color: "primary.main" }} />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
              {indicator.name}
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", mb: 2 }}>
              {topicValue && (
                <Chip
                  label={topicValue}
                  color="primary"
                  component={RouterLink}
                  to={`/topics/${encodeURIComponent(topicValue)}`}
                  clickable
                />
              )}
              {sourceValue && <Chip label={sourceValue} variant="outlined" />}
              <Chip label={indicator.id} variant="outlined" />
            </Box>
            {indicator.description && (
              <Typography variant="body2" color="text.secondary">
                {indicator.description}
              </Typography>
            )}
          </Box>
          <Button
            variant={isPinned ? "outlined" : "contained"}
            startIcon={isPinned ? <PushPinIcon /> : <PushPinOutlinedIcon />}
            onClick={() =>
              dispatch(
                isPinned
                  ? removeSelectedIndicator(id)
                  : addSelectedIndicator(id),
              )
            }
          >
            {isPinned ? "Pinned" : "Pin to dashboard"}
          </Button>
        </Box>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <CountryPicker />
      </Paper>

      <IndicatorChartCard
        indicatorId={id}
        countryCodes={countryCodes}
        title="Selected countries"
        lazy={false}
      />

      <Box sx={{ mt: 3 }}>
        <WorldMapCard indicatorId={id} title="Around the world" />
      </Box>

      {related.length > 0 && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
            Related indicators
          </Typography>
          <Grid container spacing={2}>
            {related.map((r) => (
              <Grid key={r.id} size={{ xs: 12, sm: 6, md: 3 }}>
                <Card variant="outlined" sx={{ height: "100%" }}>
                  <CardActionArea
                    sx={{ height: "100%" }}
                    onClick={() => navigate(`/indicator/${r.id}`)}
                  >
                    <CardContent>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {r.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {r.source?.value}
                      </Typography>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Container>
  );
};

export default IndicatorDetailPage;
