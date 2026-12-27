import { isEmpty } from "lodash";
import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";

import SearchIcon from "@mui/icons-material/Search";
import {
  Box,
  Container,
  Grid,
  InputAdornment,
  MenuItem,
  Select,
  Skeleton,
  TextField,
  Typography,
} from "@mui/material";

import CountryCard from "@Components/wb/CountryCard";

const WorldBankCountryList = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [regionFilter, setRegionFilter] = useState("all");

  const countries = useSelector((state) => state.wb.countries);

  // Get unique regions
  const regions = useMemo(
    () => [
      "all",
      ...new Set(
        countries
          .map((c) => c.region?.value)
          .filter((r) => r && r !== "Aggregates"),
      ),
    ],
    [countries],
  );

  // Filter countries
  const filteredCountries = useMemo(
    () =>
      countries.filter((country) => {
        const matchesSearch =
          country.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          country.id.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesRegion =
          regionFilter === "all" || country.region?.value === regionFilter;

        // Exclude aggregates
        const isNotAggregate = country.region?.value !== "Aggregates";

        return matchesSearch && matchesRegion && isNotAggregate;
      }),
    [countries, searchTerm, regionFilter],
  );

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
          Countries
        </Typography>
        <Typography variant="h6" color="text.secondary">
          {filteredCountries.length} countries
        </Typography>
      </Box>

      {/* Filters */}
      <Box sx={{ mb: 4, display: "flex", gap: 2, flexWrap: "wrap" }}>
        <TextField
          placeholder="Search countries..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
          }}
          sx={{ flex: 1, minWidth: 300 }}
        />

        <Select
          value={regionFilter}
          onChange={(e) => setRegionFilter(e.target.value)}
          sx={{ minWidth: 200 }}
        >
          <MenuItem value="all">All Regions</MenuItem>
          {regions.slice(1).map((region) => (
            <MenuItem key={region} value={region}>
              {region}
            </MenuItem>
          ))}
        </Select>
      </Box>

      {/* Country Grid */}
      {countries.length === 0 ? (
        <Grid container spacing={3}>
          {[...Array(6)].map((_, idx) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={idx}>
              <Skeleton variant="rectangular" height={150} />
            </Grid>
          ))}
        </Grid>
      ) : isEmpty(filteredCountries) ? (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h6" color="text.secondary">
            No countries found
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredCountries.map((country) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={country.id}>
              <CountryCard country={country} />
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default WorldBankCountryList;
