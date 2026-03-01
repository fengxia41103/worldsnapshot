import { groupBy, isEmpty, map, sortBy } from "lodash";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import ViewStreamIcon from "@mui/icons-material/ViewStream";
import {
  Box,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";

import LazyIndicatorDetail from "@Components/wb/LazyIndicatorDetail";

const WorldBankIndicatorListByTopic = () => {
  const [columns, setColumns] = useState(2);

  // URL params
  const { topic } = useParams();
  const decodedTopic = decodeURIComponent(topic || "").trim();

  const indicators = useSelector((state) => state.wb.indicators);
  const activeData = useSelector((state) => state.wb.activeData);
  const countries = useSelector((state) => state.wb.countries);

  const myIndicators = indicators.filter((x) =>
    map(x.topics, (t) => t.value?.trim()).includes(decodedTopic),
  );

  // Group by first letter
  const groupByFirstLetter = groupBy(myIndicators, (x) =>
    x.name.trim().charAt(0).toUpperCase(),
  );

  const letterGroups = sortBy(
    map(groupByFirstLetter, (items, letter) => ({
      letter,
      items: sortBy(items, "name"),
    })),
    (x) => x.letter,
  );

  // Get countries for each indicator
  const getCountriesForIndicator = (indicatorId) => {
    const countryCodes = activeData
      .filter((d) => d.indicator === indicatorId)
      .map((d) => d.countryCode);

    return countries.filter((c) => countryCodes.includes(c.id));
  };

  // Calculate grid size based on columns
  const getGridSize = () => {
    switch (columns) {
      case 1:
        return 12;
      case 2:
        return { xs: 12, md: 6 };
      case 3:
        return { xs: 12, md: 6, lg: 4 };
      default:
        return 12;
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ display: "flex", gap: 3 }}>
        {/* A-Z Navigator */}
        {!isEmpty(myIndicators) && (
          <Box
            sx={{
              position: "sticky",
              top: 80,
              height: "fit-content",
              display: { xs: "none", md: "block" },
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 0.5,
                p: 2,
                bgcolor: "background.paper",
                borderRadius: 1,
                boxShadow: 1,
              }}
            >
              {letterGroups.map((group) => (
                <Box
                  key={group.letter}
                  component="a"
                  href={`#letter-${group.letter}`}
                  sx={{
                    px: 1.5,
                    py: 0.5,
                    textAlign: "center",
                    textDecoration: "none",
                    color: "primary.main",
                    fontWeight: 600,
                    borderRadius: 1,
                    transition: "all 0.2s",
                    "&:hover": {
                      bgcolor: "primary.light",
                      color: "primary.contrastText",
                    },
                  }}
                >
                  {group.letter}
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {/* Main Content */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          {/* Header */}
          <Box
            sx={{
              mb: 4,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <Box>
              <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
                {decodedTopic}
              </Typography>
              <Typography variant="h6" color="text.secondary">
                {myIndicators.length} indicators
              </Typography>
            </Box>

            {/* Column Toggle */}
            <ToggleButtonGroup
              value={columns}
              exclusive
              onChange={(e, newValue) => newValue && setColumns(newValue)}
              size="small"
            >
              <ToggleButton value={1}>
                <Tooltip title="Single Column">
                  <ViewStreamIcon />
                </Tooltip>
              </ToggleButton>
              <ToggleButton value={2}>
                <Tooltip title="Two Columns">
                  <ViewModuleIcon />
                </Tooltip>
              </ToggleButton>
              <ToggleButton value={3}>
                <Tooltip title="Three Columns">
                  <ViewColumnIcon />
                </Tooltip>
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>

          {/* Empty State */}
          {isEmpty(myIndicators) ? (
            <Card>
              <CardContent sx={{ textAlign: "center", py: 8 }}>
                <Typography variant="h6" color="text.secondary">
                  No indicators found for this topic
                </Typography>
              </CardContent>
            </Card>
          ) : (
            <>
              {/* Indicators grouped by letter */}
              {letterGroups.map((group) => (
                <Box
                  key={group.letter}
                  id={`letter-${group.letter}`}
                  sx={{ mb: 6 }}
                >
                  {/* Letter Header */}
                  <Typography
                    variant="h4"
                    sx={{
                      fontWeight: 700,
                      mb: 3,
                      pb: 1,
                      borderBottom: 2,
                      borderColor: "primary.main",
                      scrollMarginTop: 80,
                    }}
                  >
                    {group.letter}
                  </Typography>

                  {/* Indicators Grid */}
                  <Grid container spacing={3}>
                    {group.items.map((indicator) => {
                      const indicatorCountries = getCountriesForIndicator(
                        indicator.id,
                      );

                      return (
                        <Grid item {...getGridSize()} key={indicator.id}>
                          <Card elevation={2} sx={{ height: "100%" }}>
                            <CardContent>
                              <Typography
                                variant="h6"
                                sx={{ fontWeight: 600, mb: 1 }}
                              >
                                {indicator.name}
                              </Typography>
                              {indicator.description && (
                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{ mb: 2 }}
                                >
                                  {indicator.description}
                                </Typography>
                              )}

                              {/* Countries for this indicator */}
                              {indicatorCountries.length > 0 && (
                                <Box
                                  sx={{
                                    mb: 3,
                                    display: "flex",
                                    gap: 0.5,
                                    flexWrap: "wrap",
                                  }}
                                >
                                  {indicatorCountries.map((country) => (
                                    <Chip
                                      key={country.id}
                                      label={country.name}
                                      size="small"
                                      variant="outlined"
                                      color="primary"
                                    />
                                  ))}
                                </Box>
                              )}

                              <LazyIndicatorDetail indicator={indicator.id} />
                            </CardContent>
                          </Card>
                        </Grid>
                      );
                    })}
                  </Grid>
                </Box>
              ))}
            </>
          )}
        </Box>
      </Box>
    </Container>
  );
};

export default WorldBankIndicatorListByTopic;
