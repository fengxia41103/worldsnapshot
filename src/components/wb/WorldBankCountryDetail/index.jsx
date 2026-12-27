import PropTypes from "prop-types";
import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";

import AddIcon from "@mui/icons-material/Add";
import CheckIcon from "@mui/icons-material/Check";
import DashboardIcon from "@mui/icons-material/Dashboard";
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Container,
  Grid,
  LinearProgress,
  Paper,
  Skeleton,
  Typography,
} from "@mui/material";

import { HERO_GRADIENT } from "@/theme/brand";
import { formatValue } from "@/utils/format";

import ExpandableGridItem from "@Components/ui/ExpandableGridItem";
import LazyMount from "@Components/ui/LazyMount";
import IndicatorChartCard from "@Components/wb/IndicatorChartCard";
import SimilarCountries from "@Components/wb/SimilarCountries";
import ThemeIcon from "@Components/wb/ThemeIcon";
import { THEME_STYLE } from "@Components/wb/ThemeIcon/themeStyle";

import { peerGroups } from "@Models/analysis/peers";
import {
  curatedLabel,
  MAX_COUNTRIES,
  SIMILARITY_INDICATORS,
  THEMES,
} from "@Models/catalog";
import {
  addRecentCountry,
  selectRealCountryIds,
  toggleActiveCountry,
} from "@Models/worldbank";
import { rankOf } from "@Models/worldbank/api";
import useLatestAll from "@Models/worldbank/useLatestAll";

import { ordinal } from "./ordinal";

/** Latest value of one indicator for this country and its rank among all countries. */
const StatTile = ({
  indicatorId,
  label,
  countryCode,
  color,
  visible,
  peers = [],
}) => {
  const navigate = useNavigate();
  const realIds = useSelector(selectRealCountryIds);
  const { status, data } = useLatestAll(indicatorId, visible);

  let body;
  if (status === "idle" || status === "loading") {
    body = <Skeleton variant="text" height={48} />;
  } else {
    const own =
      status === "success" && data.find((d) => d.code === countryCode);
    const rank =
      own && realIds.size > 0 ? rankOf(data, countryCode, realIds) : null;
    const peerText =
      status === "success"
        ? peers
            .map((p) => {
              const v = data.find((d) => d.code === p.code);
              return v ? `${p.label} ${formatValue(v.value)}` : null;
            })
            .filter(Boolean)
            .join(" · ")
        : "";
    body = own ? (
      <>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          {formatValue(own.value)}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {own.year}
          {rank && ` · ${ordinal(rank.rank)} highest of ${rank.of}`}
        </Typography>
        {rank && (
          <LinearProgress
            variant="determinate"
            aria-label="Position among countries"
            value={((rank.of - rank.rank + 1) / rank.of) * 100}
            sx={{
              mt: 1,
              height: 6,
              borderRadius: 3,
              bgcolor: "action.hover",
              "& .MuiLinearProgress-bar": { bgcolor: color },
            }}
          />
        )}
        {peerText && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mt: 1 }}
          >
            {peerText}
          </Typography>
        )}
      </>
    ) : (
      <Typography color="text.secondary" sx={{ py: 1 }}>
        {status === "error" ? "Could not load" : "No data"}
      </Typography>
    );
  }

  return (
    <Card variant="outlined" sx={{ height: "100%" }}>
      <CardActionArea
        sx={{ height: "100%" }}
        onClick={() => navigate(`/indicator/${indicatorId}`)}
      >
        <CardContent>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {label}
          </Typography>
          {body}
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

StatTile.propTypes = {
  indicatorId: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  countryCode: PropTypes.string.isRequired,
  color: PropTypes.string.isRequired,
  visible: PropTypes.bool.isRequired,
  peers: PropTypes.arrayOf(
    PropTypes.shape({ code: PropTypes.string, label: PropTypes.string }),
  ),
};

const WorldBankCountryDetail = () => {
  const { countryCode } = useParams();
  const dispatch = useDispatch();

  const countries = useSelector((state) => state.wb.countries);
  const indicators = useSelector((state) => state.wb.indicators);
  const pinned = useSelector((state) => state.wb.selectedIndicators);
  const activeCountries = useSelector((state) => state.wb.activeCountries);

  const country = countries.find((c) => c.id === countryCode);

  // Remember the visit once the country is known (unknown codes are not recorded).
  const found = Boolean(country);
  useEffect(() => {
    if (found) dispatch(addRecentCountry(countryCode));
  }, [dispatch, countryCode, found]);

  if (!country) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h5" color="text.secondary">
          {countries.length === 0 ? "Loading..." : "Country not found"}
        </Typography>
      </Container>
    );
  }

  const compared = activeCountries.includes(countryCode);
  const full = !compared && activeCountries.length >= MAX_COUNTRIES;
  const nameOf = (id) => indicators.find((i) => i.id === id)?.name || id;
  const peers = peerGroups(country);

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 3, md: 4 },
          mb: 4,
          color: "common.white",
          background: HERO_GRADIENT,
        }}
      >
        <Typography variant="h3" sx={{ fontWeight: 700 }}>
          {country.name}
        </Typography>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap", my: 2 }}>
          {[country.region?.value, country.incomeLevel?.value]
            .filter((v) => v && v !== "Aggregates" && v !== "Not classified")
            .map((v) => (
              <Chip
                key={v}
                label={v}
                sx={{ bgcolor: "rgba(255,255,255,0.18)", color: "inherit" }}
              />
            ))}
          {country.capitalCity && (
            <Chip
              label={`Capital: ${country.capitalCity}`}
              sx={{ bgcolor: "rgba(255,255,255,0.18)", color: "inherit" }}
            />
          )}
        </Box>
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <Button
            variant="contained"
            disabled={full}
            startIcon={compared ? <CheckIcon /> : <AddIcon />}
            onClick={() => dispatch(toggleActiveCountry(countryCode))}
            sx={{
              bgcolor: "common.white",
              color: "primary.dark",
              "&:hover": { bgcolor: "primary.light" },
            }}
          >
            {compared
              ? "In comparison"
              : full
                ? `Comparison is full (${MAX_COUNTRIES})`
                : "Add to comparison"}
          </Button>
          <Button
            component={RouterLink}
            to="/dashboard"
            startIcon={<DashboardIcon />}
            sx={{ color: "common.white" }}
          >
            Open dashboard
          </Button>
        </Box>
      </Paper>

      <Box sx={{ mb: 5 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 0.5 }}>
          Most similar countries
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Closest across {SIMILARITY_INDICATORS.length} per-person and rate
          indicators below, each weighted equally. Size (total GDP and
          population) is left out.
        </Typography>
        <LazyMount minHeight={92}>
          {(visible) => (
            <SimilarCountries countryCode={countryCode} visible={visible} />
          )}
        </LazyMount>
      </Box>

      {THEMES.map((theme) => (
        <Box key={theme.id} sx={{ mb: 5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <ThemeIcon theme={theme.id} />
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {theme.title}
            </Typography>
            <Button
              size="small"
              component={RouterLink}
              to={`/dashboard?theme=${theme.id}`}
              sx={{ ml: "auto" }}
            >
              Compare
            </Button>
          </Box>
          <LazyMount minHeight={120}>
            {(visible) => (
              <Grid container spacing={2}>
                {theme.indicators.map((i) => (
                  <Grid key={i.id} size={{ xs: 12, sm: 6, md: 4 }}>
                    <StatTile
                      indicatorId={i.id}
                      label={i.label}
                      countryCode={countryCode}
                      color={THEME_STYLE[theme.id].color}
                      visible={visible}
                      peers={peers}
                    />
                  </Grid>
                ))}
              </Grid>
            )}
          </LazyMount>
        </Box>
      ))}

      {pinned.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
            <ThemeIcon theme="mine" />
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              My indicators, compared with its peers
            </Typography>
          </Box>
          <Grid container spacing={3}>
            {pinned.map((id) => (
              <ExpandableGridItem key={id} size={{ xs: 12, md: 6 }}>
                {(expand) => (
                  <IndicatorChartCard
                    {...expand}
                    indicatorId={id}
                    countryCodes={[countryCode, ...peers.map((p) => p.code)]}
                    title={curatedLabel(id) || nameOf(id)}
                    subtitle={nameOf(id)}
                  />
                )}
              </ExpandableGridItem>
            ))}
          </Grid>
        </Box>
      )}

      <Typography variant="caption" color="text.secondary">
        Ranks count countries only, not regions or income groups. "Highest"
        means the largest value, which is not always better.
      </Typography>
    </Container>
  );
};

export default WorldBankCountryDetail;
