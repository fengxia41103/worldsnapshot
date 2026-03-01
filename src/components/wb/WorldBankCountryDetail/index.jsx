import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import DeleteIcon from "@mui/icons-material/Delete";
import PublicIcon from "@mui/icons-material/Public";
import {
  Box,
  Card,
  CardContent,
  Chip,
  Container,
  IconButton,
  Paper,
  Typography,
} from "@mui/material";

import IndicatorSelector from "@Components/wb/IndicatorSelector";
import WorldBankIndicatorDetail from "@Components/wb/WorldBankIndicatorDetail";

import {
  removeSelectedIndicator,
  toggleActiveCountry,
} from "@Models/worldbank";

const WorldBankCountryDetail = () => {
  const { countryCode } = useParams();
  const dispatch = useDispatch();

  const countries = useSelector((state) => state.wb.countries);
  const indicators = useSelector((state) => state.wb.indicators);
  const selectedIndicators = useSelector(
    (state) => state.wb.selectedIndicators,
  );
  const activeCountries = useSelector((state) => state.wb.activeCountries);

  const country = countries.find((c) => c.id === countryCode);

  // Set this country as active
  useEffect(() => {
    if (countryCode && !activeCountries.includes(countryCode)) {
      dispatch(toggleActiveCountry(countryCode));
    }
  }, [countryCode, activeCountries, dispatch]);

  if (!country) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h5" color="text.secondary">
          Country not found
        </Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Country Header */}
      <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", mb: 3 }}>
          <PublicIcon sx={{ fontSize: 64, mr: 3, color: "primary.main" }} />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
              {country.name}
            </Typography>
            <Typography variant="h6" color="text.secondary" sx={{ mb: 2 }}>
              {country.id}
            </Typography>
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {country.region?.value && (
                <Chip label={country.region.value} color="primary" />
              )}
              {country.incomeLevel?.value && (
                <Chip label={country.incomeLevel.value} color="secondary" />
              )}
              {country.capitalCity && (
                <Chip
                  label={`Capital: ${country.capitalCity}`}
                  variant="outlined"
                />
              )}
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* Actions */}
      <Box sx={{ mb: 4 }}>
        <IndicatorSelector />
      </Box>

      {/* Selected Indicators */}
      {selectedIndicators.length === 0 ? (
        <Paper sx={{ p: 8, textAlign: "center" }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            No indicators selected
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Click "Add Indicator" to start visualizing data
          </Typography>
        </Paper>
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {selectedIndicators.map((indicatorId) => {
            const indicator = indicators.find((i) => i.id === indicatorId);
            if (!indicator) return null;

            return (
              <Card key={indicatorId} elevation={2}>
                <CardContent>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      mb: 2,
                    }}
                  >
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                        {indicator.name}
                      </Typography>
                      {indicator.description && (
                        <Typography variant="body2" color="text.secondary">
                          {indicator.description}
                        </Typography>
                      )}
                    </Box>
                    <IconButton
                      onClick={() =>
                        dispatch(removeSelectedIndicator(indicatorId))
                      }
                      color="error"
                      size="small"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </Box>

                  <WorldBankIndicatorDetail indicator={indicatorId} />
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}
    </Container>
  );
};

export default WorldBankCountryDetail;
