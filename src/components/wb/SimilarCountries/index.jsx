import PropTypes from "prop-types";
import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { Link as RouterLink } from "react-router-dom";

import CompareArrowsIcon from "@mui/icons-material/CompareArrows";
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Grid,
  Skeleton,
  Typography,
} from "@mui/material";

import { similarCountries } from "@Models/analysis/similar";
import { SIMILARITY_INDICATORS } from "@Models/catalog";
import { selectRealCountryIds } from "@Models/worldbank";
import useLatestMany from "@Models/worldbank/useLatestMany";

const LIMIT = 5;

/** The countries whose indicator profile is closest to `countryCode`. */
const SimilarCountries = ({ countryCode, visible }) => {
  const countries = useSelector((state) => state.wb.countries);
  const realIds = useSelector(selectRealCountryIds);
  const { status, data } = useLatestMany(SIMILARITY_INDICATORS, visible);

  const similar = useMemo(
    () =>
      status === "success" && realIds.size > 0
        ? similarCountries(countryCode, data, realIds, { limit: LIMIT })
        : [],
    [status, data, realIds, countryCode],
  );
  const byId = useMemo(
    () => new Map(countries.map((c) => [c.id, c])),
    [countries],
  );

  if (status === "idle" || status === "loading") {
    return (
      <Grid container spacing={2}>
        {[...Array(LIMIT)].map((_, i) => (
          <Grid key={i} size={{ xs: 12, sm: 6, md: 2.4 }}>
            <Skeleton variant="rounded" height={92} />
          </Grid>
        ))}
      </Grid>
    );
  }
  if (similar.length === 0) {
    return (
      <Typography color="text.secondary">
        {status === "error"
          ? "Could not load the data to compare."
          : "Not enough data to find similar countries."}
      </Typography>
    );
  }

  const compareHref = `/dashboard?countries=${[countryCode, ...similar.map((s) => s.code)].join(",")}&theme=snapshot`;

  return (
    <>
      <Grid container spacing={2}>
        {similar.map((s) => {
          const c = byId.get(s.code);
          return (
            <Grid key={s.code} size={{ xs: 12, sm: 6, md: 2.4 }}>
              <Card variant="outlined" sx={{ height: "100%" }}>
                <CardActionArea
                  component={RouterLink}
                  to={`/country/${s.code}`}
                  sx={{ height: "100%" }}
                >
                  <CardContent>
                    <Typography sx={{ fontWeight: 700 }}>
                      {c?.name || s.code}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {[c?.region?.value?.trim(), c?.incomeLevel?.value]
                        .filter(Boolean)
                        .join(" · ")}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          );
        })}
      </Grid>
      <Box sx={{ mt: 2 }}>
        <Button
          component={RouterLink}
          to={compareHref}
          startIcon={<CompareArrowsIcon />}
          variant="outlined"
        >
          Compare these on the dashboard
        </Button>
      </Box>
    </>
  );
};

SimilarCountries.propTypes = {
  countryCode: PropTypes.string.isRequired,
  visible: PropTypes.bool.isRequired,
};

export default SimilarCountries;
