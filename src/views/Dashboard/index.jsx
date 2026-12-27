import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useSearchParams } from "react-router-dom";

import {
  Box,
  Container,
  Grid,
  Link,
  MenuItem,
  Paper,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";

import { HERO_GRADIENT } from "@/theme/brand";

import ExpandableGridItem from "@Components/ui/ExpandableGridItem";
import CountryPicker from "@Components/wb/CountryPicker";
import IndicatorChartCard from "@Components/wb/IndicatorChartCard";
import IndicatorSelector from "@Components/wb/IndicatorSelector";
import ScatterCard from "@Components/wb/ScatterCard";
import ThemeIcon from "@Components/wb/ThemeIcon";
import WorldMapCard from "@Components/wb/WorldMapCard";

import {
  CURATED_INDICATORS,
  curatedLabel,
  SNAPSHOT,
  THEMES,
} from "@Models/catalog";
import useCountriesInUrl from "@Models/hooks/useCountriesInUrl";
import { removeSelectedIndicator } from "@Models/worldbank";

const MINE = {
  id: "mine",
  title: "My indicators",
  blurb: "Indicators you pinned from search or an indicator page",
};
const MAP = {
  id: "map",
  title: "World map",
  blurb: "Every country's latest value. Click a country for its profile",
};
const SCATTER = {
  id: "scatter",
  title: "Relationships",
  blurb: "How two indicators move together across every country",
};
const TABS = [SNAPSHOT, ...THEMES, MAP, SCATTER, MINE];

const DEFAULT_X = "NY.GDP.PCAP.CD";
const DEFAULT_Y = "SP.DYN.LE00.IN";
const curated = (id, fallback) =>
  CURATED_INDICATORS.find((i) => i.id === id) ||
  CURATED_INDICATORS.find((i) => i.id === fallback);

// Changes some query params and keeps the rest (countries, theme, indicator).
const withParams = (changes) => (prev) => {
  const next = new URLSearchParams(prev);
  Object.entries(changes).forEach(([k, v]) =>
    v == null ? next.delete(k) : next.set(k, v),
  );
  return next;
};

const Dashboard = () => {
  const dispatch = useDispatch();
  const [params, setParams] = useSearchParams();
  useCountriesInUrl();

  const countryCodes = useSelector((state) => state.wb.activeCountries);
  const indicators = useSelector((state) => state.wb.indicators);
  const pinned = useSelector((state) => state.wb.selectedIndicators);

  const tab = TABS.find((t) => t.id === params.get("theme")) || SNAPSHOT;
  const nameOf = (id) => indicators.find((i) => i.id === id)?.name;

  const mapIndicator =
    CURATED_INDICATORS.find((i) => i.id === params.get("indicator")) ||
    CURATED_INDICATORS[0];

  const xIndicator = curated(params.get("x"), DEFAULT_X);
  const yIndicator = curated(params.get("y"), DEFAULT_Y);
  const indicatorSelect = (label, value, key) => (
    <TextField
      select
      size="small"
      label={label}
      value={value}
      onChange={(e) => setParams(withParams({ [key]: e.target.value }))}
      sx={{ minWidth: 240 }}
    >
      {CURATED_INDICATORS.map((i) => (
        <MenuItem key={i.id} value={i.id}>
          {i.label}
        </MenuItem>
      ))}
    </TextField>
  );

  const cards =
    tab.id === MAP.id || tab.id === SCATTER.id
      ? []
      : tab.id === MINE.id
        ? pinned.map((id) => ({
            id,
            label: curatedLabel(id) || nameOf(id) || id,
          }))
        : tab.indicators;

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, md: 4 },
          mb: 3,
          color: "common.white",
          background: HERO_GRADIENT,
        }}
      >
        <Typography variant="h3" sx={{ fontWeight: 700 }}>
          Compare countries
        </Typography>
        <Typography variant="h6" sx={{ opacity: 0.85, mb: 3, fontWeight: 400 }}>
          {countryCodes.length} countries. Each keeps its color on every chart.
        </Typography>
        <Paper sx={{ p: 2 }}>
          <CountryPicker />
        </Paper>
      </Paper>

      <Tabs
        value={tab.id}
        onChange={(_e, id) =>
          setParams(withParams({ theme: id, indicator: null }))
        }
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 2, borderBottom: 1, borderColor: "divider" }}
      >
        {TABS.map((t) => (
          <Tab
            key={t.id}
            value={t.id}
            label={t.title}
            icon={<ThemeIcon theme={t.id} fontSize="small" />}
            iconPosition="start"
            sx={{ minHeight: 48 }}
          />
        ))}
      </Tabs>

      <Box
        sx={{
          mb: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Typography variant="body1" color="text.secondary">
          {tab.blurb}.
          {tab.id === MAP.id || tab.id === SCATTER.id
            ? ""
            : " Click a title for details, or switch between trend and ranking."}
        </Typography>
        {tab.id === MINE.id && <IndicatorSelector />}
      </Box>

      {tab.id === SCATTER.id ? (
        <ScatterCard
          xId={xIndicator.id}
          yId={yIndicator.id}
          xLabel={xIndicator.label}
          yLabel={yIndicator.label}
          action={
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              {indicatorSelect("X axis", xIndicator.id, "x")}
              {indicatorSelect("Y axis", yIndicator.id, "y")}
            </Box>
          }
        />
      ) : tab.id === MAP.id ? (
        <WorldMapCard
          key={mapIndicator.id}
          indicatorId={mapIndicator.id}
          title={mapIndicator.label}
          action={
            <TextField
              select
              size="small"
              label="Indicator"
              value={mapIndicator.id}
              onChange={(e) =>
                setParams(withParams({ indicator: e.target.value }))
              }
              sx={{ minWidth: 260 }}
            >
              {CURATED_INDICATORS.map((i) => (
                <MenuItem key={i.id} value={i.id}>
                  {i.label}
                </MenuItem>
              ))}
            </TextField>
          }
        />
      ) : cards.length === 0 ? (
        <Paper variant="outlined" sx={{ p: 6, textAlign: "center" }}>
          <Typography variant="h6" gutterBottom>
            Nothing pinned yet
          </Typography>
          <Typography color="text.secondary">
            Use "Add Indicator" above, or open any indicator from{" "}
            <Link component={RouterLink} to="/search">
              search
            </Link>{" "}
            and pin it to the dashboard.
          </Typography>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          {cards.map((card) => (
            <ExpandableGridItem
              key={`${tab.id}-${card.id}`}
              size={{ xs: 12, lg: 6 }}
            >
              {(expand) => (
                <IndicatorChartCard
                  {...expand}
                  indicatorId={card.id}
                  countryCodes={countryCodes}
                  title={card.label}
                  subtitle={nameOf(card.id)}
                  defaultView={tab.id === SNAPSHOT.id ? "ranking" : "trend"}
                  onRemove={
                    tab.id === MINE.id
                      ? () => dispatch(removeSelectedIndicator(card.id))
                      : undefined
                  }
                />
              )}
            </ExpandableGridItem>
          ))}
        </Grid>
      )}

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: "block", mt: 4 }}
      >
        Source: World Bank Open Data. Gaps mean the World Bank has no value for
        that year.
      </Typography>
    </Container>
  );
};

export default Dashboard;
