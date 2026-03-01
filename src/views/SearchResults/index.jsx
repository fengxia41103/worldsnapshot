import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import SearchIcon from "@mui/icons-material/Search";
import {
  Box,
  Chip,
  Container,
  Divider,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

const SearchResults = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  const countries = useSelector((state) => state.wb.countries);
  const indicators = useSelector((state) => state.wb.indicators);

  // Parse search term into tokens
  const searchTokens = searchTerm
    .toLowerCase()
    .split(/[\s,]+/) // Split by whitespace and comma
    .filter((token) => token.length > 0);

  const filteredCountries =
    filter === "all" || filter === "countries"
      ? countries.filter((c) => {
          const searchLower = searchTerm.toLowerCase();
          const nameLower = c.name.toLowerCase();
          const idLower = c.id.toLowerCase();

          // Try full phrase match first
          if (
            nameLower.includes(searchLower) ||
            idLower.includes(searchLower)
          ) {
            return true;
          }

          // If no full match and we have tokens, try token matching
          if (searchTokens.length > 1) {
            return searchTokens.some(
              (token) => nameLower.includes(token) || idLower.includes(token),
            );
          }

          return false;
        })
      : [];

  const filteredIndicators =
    filter === "all" || filter === "indicators"
      ? indicators.filter((i) => {
          const searchLower = searchTerm.toLowerCase();
          const nameLower = i.name.toLowerCase();
          const descLower = (i.description || "").toLowerCase();

          // Try full phrase match first
          if (
            nameLower.includes(searchLower) ||
            descLower.includes(searchLower)
          ) {
            return true;
          }

          // If no full match and we have tokens, try token matching
          if (searchTokens.length > 1) {
            return searchTokens.some(
              (token) => nameLower.includes(token) || descLower.includes(token),
            );
          }

          return false;
        })
      : [];

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Search Input */}
      <TextField
        fullWidth
        autoFocus
        placeholder="Search countries, indicators..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon />
            </InputAdornment>
          ),
        }}
        sx={{ mb: 3 }}
      />

      {/* Filters */}
      <Box sx={{ mb: 3, display: "flex", gap: 1 }}>
        <Chip
          label="All"
          onClick={() => setFilter("all")}
          color={filter === "all" ? "primary" : "default"}
        />
        <Chip
          label={`Countries (${filteredCountries.length})`}
          onClick={() => setFilter("countries")}
          color={filter === "countries" ? "primary" : "default"}
        />
        <Chip
          label={`Indicators (${filteredIndicators.length})`}
          onClick={() => setFilter("indicators")}
          color={filter === "indicators" ? "primary" : "default"}
        />
      </Box>

      {/* Results */}
      {searchTerm && (
        <>
          {/* Countries */}
          {filteredCountries.length > 0 && (
            <Box sx={{ mb: 4 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Countries ({filteredCountries.length})
              </Typography>
              <Paper>
                <List>
                  {filteredCountries.slice(0, 10).map((country, idx) => (
                    <React.Fragment key={country.id}>
                      {idx > 0 && <Divider />}
                      <ListItem disablePadding>
                        <ListItemButton
                          onClick={() => navigate(`/country/${country.id}`)}
                        >
                          <ListItemText
                            primary={country.name}
                            secondary={`${country.id} • ${
                              country.region?.value || "N/A"
                            }`}
                          />
                        </ListItemButton>
                      </ListItem>
                    </React.Fragment>
                  ))}
                </List>
              </Paper>
            </Box>
          )}

          {/* Indicators */}
          {filteredIndicators.length > 0 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Indicators ({filteredIndicators.length})
              </Typography>
              <Paper>
                <List>
                  {filteredIndicators.slice(0, 10).map((indicator, idx) => (
                    <React.Fragment key={indicator.id}>
                      {idx > 0 && <Divider />}
                      <ListItem disablePadding>
                        <ListItemButton
                          onClick={() => navigate(`/indicator/${indicator.id}`)}
                        >
                          <ListItemText
                            primary={indicator.name}
                            secondary={
                              indicator.description
                                ? indicator.description.substring(0, 150) +
                                  "..."
                                : ""
                            }
                          />
                        </ListItemButton>
                      </ListItem>
                    </React.Fragment>
                  ))}
                </List>
              </Paper>
            </Box>
          )}

          {/* No Results */}
          {filteredCountries.length === 0 &&
            filteredIndicators.length === 0 && (
              <Box sx={{ textAlign: "center", py: 8 }}>
                <Typography variant="h6" color="text.secondary">
                  No results found for "{searchTerm}"
                </Typography>
              </Box>
            )}
        </>
      )}

      {/* Empty State */}
      {!searchTerm && (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <SearchIcon sx={{ fontSize: 64, color: "text.secondary", mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            Start typing to search
          </Typography>
        </Box>
      )}
    </Container>
  );
};

export default SearchResults;
