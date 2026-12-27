import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import PropTypes from "prop-types";
import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  Alert,
  Box,
  Card,
  CardContent,
  Grid,
  Link,
  List,
  ListItemButton,
  ListItemText,
  Skeleton,
  Typography,
} from "@mui/material";

import { formatValue } from "@/utils/format";

import {
  analyzeScatter,
  describeR,
  MIN_POINTS,
  scatterPoints,
} from "@Models/analysis/scatter";
import { countryColors } from "@Models/catalog";
import useLatestAll from "@Models/worldbank/useLatestAll";

import { buildScatterOptions } from "./scatterOptions";

const HEIGHT = 520;

const OutlierList = ({ title, items, yLabel, onSelect }) => (
  <Box>
    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
      {title}
    </Typography>
    {items.length === 0 ? (
      <Typography variant="body2" color="text.secondary">
        None
      </Typography>
    ) : (
      <List dense disablePadding>
        {items.map((p) => (
          <ListItemButton
            key={p.code}
            onClick={() => onSelect(p.code)}
            sx={{ borderRadius: 1, px: 1 }}
          >
            <ListItemText
              primary={p.name}
              secondary={`${yLabel}: ${formatValue(p.y)}, trend predicts ${formatValue(p.expected)}`}
            />
          </ListItemButton>
        ))}
      </List>
    )}
  </Box>
);

OutlierList.propTypes = {
  title: PropTypes.string.isRequired,
  items: PropTypes.array.isRequired,
  yLabel: PropTypes.string.isRequired,
  onSelect: PropTypes.func.isRequired,
};

/** Every country as a dot on two indicators, with a trend line and the biggest outliers. */
const ScatterCard = ({ xId, yId, xLabel, yLabel, action }) => {
  const navigate = useNavigate();
  const countries = useSelector((state) => state.wb.countries);
  const selected = useSelector((state) => state.wb.activeCountries);
  const xs = useLatestAll(xId);
  const ys = useLatestAll(yId);

  const realById = useMemo(
    () =>
      new Map(
        countries
          .filter(
            (c) => c.region?.value && c.region.value.trim() !== "Aggregates",
          )
          .map((c) => [c.id, c]),
      ),
    [countries],
  );
  const points = useMemo(
    () =>
      xs.status === "success" && ys.status === "success"
        ? scatterPoints(xs.data, ys.data, realById)
        : [],
    [xs, ys, realById],
  );
  const analysis = useMemo(() => analyzeScatter(points), [points]);
  const options = useMemo(
    () =>
      buildScatterOptions({
        points,
        analysis,
        xLabel,
        yLabel,
        highlight: new Map(Object.entries(countryColors(selected))),
        height: HEIGHT,
        onSelect: (code) => navigate(`/country/${code}`),
      }),
    [points, analysis, xLabel, yLabel, selected, navigate],
  );

  const loading = [xs.status, ys.status].some(
    (s) => s === "idle" || s === "loading",
  );
  const failed = xs.status === "error" ? xs.error : ys.error;
  const open = (code) => navigate(`/country/${code}`);

  let body;
  if (loading || realById.size === 0) {
    body = <Skeleton variant="rounded" height={HEIGHT} />;
  } else if (failed) {
    body = <Alert severity="warning">{failed.message}</Alert>;
  } else {
    body = (
      <>
        <HighchartsReact highcharts={Highcharts} options={options} />
        {points.length < MIN_POINTS ? (
          <Alert severity="info" sx={{ mt: 2 }}>
            Only {points.length} countries have both values, too few for a trend
            line.
          </Alert>
        ) : (
          <>
            <Typography sx={{ mt: 2 }}>
              <b>{points.length}</b> countries. Correlation r ={" "}
              <b>{analysis.r == null ? "n/a" : analysis.r.toFixed(2)}</b>
              {analysis.r != null && `: a ${describeR(analysis.r)}`}
              {(analysis.xScale === "logarithmic" ||
                analysis.yScale === "logarithmic") &&
                ", measured on the log scale shown"}
              .
            </Typography>
            <Grid container spacing={3} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12, md: 6 }}>
                <OutlierList
                  title="Higher than the trend predicts"
                  items={analysis.above}
                  yLabel={yLabel}
                  onSelect={open}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <OutlierList
                  title="Lower than the trend predicts"
                  items={analysis.below}
                  yLabel={yLabel}
                  onSelect={open}
                />
              </Grid>
            </Grid>
          </>
        )}
        <Typography variant="caption" color="text.secondary" component="p">
          Each dot is a country&apos;s latest value; years can differ. A
          correlation shows that two indicators move together, not that one
          causes the other. Selected countries are labeled; click a dot for its
          profile. Source:{" "}
          <Link
            href="https://data.worldbank.org/"
            target="_blank"
            rel="noopener noreferrer"
          >
            World Bank
          </Link>
          .
        </Typography>
      </>
    );
  }

  return (
    <Card variant="outlined">
      <CardContent>
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 2,
            mb: 2,
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {yLabel} vs {xLabel}
          </Typography>
          {action}
        </Box>
        {body}
      </CardContent>
    </Card>
  );
};

ScatterCard.propTypes = {
  xId: PropTypes.string.isRequired,
  yId: PropTypes.string.isRequired,
  xLabel: PropTypes.string.isRequired,
  yLabel: PropTypes.string.isRequired,
  action: PropTypes.node,
};

export default ScatterCard;
