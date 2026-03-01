import { isEmpty } from "lodash";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import CloseFullscreenIcon from "@mui/icons-material/CloseFullscreen";
import DashboardIcon from "@mui/icons-material/Dashboard";
import DeleteIcon from "@mui/icons-material/Delete";
import DeleteSweepIcon from "@mui/icons-material/DeleteSweep";
import FullscreenIcon from "@mui/icons-material/Fullscreen";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import ViewModuleIcon from "@mui/icons-material/ViewModule";
import ViewStreamIcon from "@mui/icons-material/ViewStream";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Dialog,
  Grid,
  IconButton,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from "@mui/material";

import LazyGraph from "@Components/wb/LazyGraph";
import WorldBankGraph from "@Components/wb/WorldBankGraph";

import { removeIndicatorData, resetDashboard } from "@Models/worldbank";

const Dashboard = () => {
  const [columns, setColumns] = useState(1); // 1, 2, or 3 columns
  const [fullscreenIndicator, setFullscreenIndicator] = useState(null);

  const dispatch = useDispatch();

  const activeData = useSelector((state) => state.wb.activeData);
  const indicators = useSelector((state) => state.wb.indicators);
  const countries = useSelector((state) => state.wb.countries);

  // Get unique indicators that have data
  const indicatorsWithData = [...new Set(activeData.map((d) => d.indicator))];

  // Get active countries
  const activeCountryCodes = [...new Set(activeData.map((d) => d.countryCode))];

  const activeCountries = countries.filter((c) =>
    activeCountryCodes.includes(c.id),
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
          <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
            <DashboardIcon
              sx={{ fontSize: 40, mr: 2, color: "primary.main" }}
            />
            <Typography variant="h3" sx={{ fontWeight: 700 }}>
              Dashboard
            </Typography>
          </Box>
          <Typography variant="h6" color="text.secondary">
            {indicatorsWithData.length} indicators across{" "}
            {activeCountries.length} countries
          </Typography>
        </Box>

        {/* Actions */}
        <Box sx={{ display: "flex", gap: 2 }}>
          {/* Reset Button */}
          {indicatorsWithData.length > 0 && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteSweepIcon />}
              onClick={() => dispatch(resetDashboard())}
            >
              Reset Dashboard
            </Button>
          )}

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
      </Box>

      {/* Active Countries */}
      {activeCountries.length > 0 && (
        <Box sx={{ mb: 4 }}>
          <Typography variant="subtitle1" color="text.secondary" gutterBottom>
            Active Countries:
          </Typography>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            {activeCountries.map((country) => (
              <Typography
                key={country.id}
                variant="body2"
                sx={{
                  px: 2,
                  py: 0.5,
                  bgcolor: "primary.light",
                  color: "primary.contrastText",
                  borderRadius: 1,
                }}
              >
                {country.name}
              </Typography>
            ))}
          </Box>
        </Box>
      )}

      {/* Charts */}
      {isEmpty(indicatorsWithData) ? (
        <Card>
          <CardContent sx={{ textAlign: "center", py: 8 }}>
            <DashboardIcon
              sx={{ fontSize: 64, color: "text.secondary", mb: 2 }}
            />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No data available
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Visit a country page and add indicators to see charts here
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={3}>
          {indicatorsWithData.map((indicatorId) => {
            const indicator = indicators.find((i) => i.id === indicatorId);
            if (!indicator) return null;

            const indicatorCountries = getCountriesForIndicator(indicatorId);

            // Skip if no countries have data for this indicator
            if (indicatorCountries.length === 0) return null;

            return (
              <Grid item {...getGridSize()} key={indicatorId}>
                <Card elevation={2} sx={{ height: "100%" }}>
                  <CardContent>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        mb: 1,
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 600, flex: 1 }}
                      >
                        {indicator.name}
                      </Typography>
                      <Box>
                        <IconButton
                          size="small"
                          onClick={() => setFullscreenIndicator(indicatorId)}
                        >
                          <FullscreenIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() =>
                            dispatch(removeIndicatorData(indicatorId))
                          }
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>
                    </Box>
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

                    <LazyGraph indicator={indicatorId} />
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Fullscreen Dialog */}
      {fullscreenIndicator && (
        <Dialog
          open={true}
          onClose={() => setFullscreenIndicator(null)}
          maxWidth={false}
          fullWidth
          PaperProps={{
            sx: {
              width: "95vw",
              height: "95vh",
              maxWidth: "none",
              m: 2,
            },
          }}
        >
          <Box
            sx={{
              p: 3,
              height: "100%",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                mb: 2,
              }}
            >
              <Box sx={{ flex: 1 }}>
                <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
                  {indicators.find((i) => i.id === fullscreenIndicator)?.name}
                </Typography>
                {indicators.find((i) => i.id === fullscreenIndicator)
                  ?.description && (
                  <Typography variant="body2" color="text.secondary">
                    {
                      indicators.find((i) => i.id === fullscreenIndicator)
                        ?.description
                    }
                  </Typography>
                )}
              </Box>
              <IconButton onClick={() => setFullscreenIndicator(null)}>
                <CloseFullscreenIcon />
              </IconButton>
            </Box>

            <Box sx={{ flex: 1, overflow: "auto" }}>
              <WorldBankGraph indicator={fullscreenIndicator} />
            </Box>
          </Box>
        </Dialog>
      )}
    </Container>
  );
};

export default Dashboard;
