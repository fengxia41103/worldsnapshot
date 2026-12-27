import PropTypes from "prop-types";
import React, { Suspense, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  Alert,
  Box,
  Card,
  CardContent,
  Skeleton,
  Typography,
} from "@mui/material";

import { lazyWithReload } from "@/utils/lazyWithReload";

import LazyMount from "@Components/ui/LazyMount";

import { selectRealCountryIds } from "@Models/worldbank";
import useLatestAll from "@Models/worldbank/useLatestAll";

const WorldMap = lazyWithReload(() => import("@Components/ui/WorldMap"));

const HEIGHT = 420;

const MapBody = ({ indicatorId, title, visible }) => {
  const navigate = useNavigate();
  const realIds = useSelector(selectRealCountryIds);
  const { status, data, error } = useLatestAll(indicatorId, visible);
  const onSelect = useCallback(
    (code) => navigate(`/country/${code}`),
    [navigate],
  );

  // Regions and income groups have no shape; keep real countries only.
  const countries = useMemo(
    () => (data || []).filter((d) => realIds.size === 0 || realIds.has(d.code)),
    [data, realIds],
  );

  if (status === "idle" || status === "loading") {
    return <Skeleton variant="rounded" height={HEIGHT} />;
  }
  if (status === "error")
    return <Alert severity="warning">{error.message}</Alert>;
  if (countries.length === 0) {
    return (
      <Alert severity="info">No country has a value for this indicator.</Alert>
    );
  }

  const years = countries.map((c) => Number(c.year));
  return (
    <>
      <Suspense fallback={<Skeleton variant="rounded" height={HEIGHT} />}>
        <WorldMap
          data={countries}
          name={title}
          height={HEIGHT}
          onSelect={onSelect}
        />
      </Suspense>
      <Typography variant="caption" color="text.secondary">
        Latest value per country, {Math.min(...years)} to {Math.max(...years)} ·{" "}
        {countries.length} countries · click a country for its profile
      </Typography>
    </>
  );
};

MapBody.propTypes = {
  indicatorId: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  visible: PropTypes.bool.isRequired,
};

/** One indicator's latest value for every country, as a world map. */
const WorldMapCard = ({ indicatorId, title, action }) => (
  <Card variant="outlined">
    <CardContent>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 2,
          mb: 1,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          {title}
        </Typography>
        {action}
      </Box>
      <LazyMount minHeight={HEIGHT}>
        {(visible) => (
          <MapBody indicatorId={indicatorId} title={title} visible={visible} />
        )}
      </LazyMount>
    </CardContent>
  </Card>
);

WorldMapCard.propTypes = {
  indicatorId: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  action: PropTypes.node,
};

export default WorldMapCard;
