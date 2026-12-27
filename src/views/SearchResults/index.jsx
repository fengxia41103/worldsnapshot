import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";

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

import ThemeIcon from "@Components/wb/ThemeIcon";

import { POPULAR_INDICATORS, THEMES } from "@Models/catalog";
import { searchCountries, searchIndicators } from "@Models/worldbank/search";

const LIMIT = 25;

const ResultList = ({ title, total, items, onOpen, primary, secondary }) => (
  <Box sx={{ mb: 4 }}>
    <Typography variant="h6" sx={{ mb: 1 }}>
      {title} ({total.toLocaleString()})
    </Typography>
    <Paper variant="outlined">
      <List disablePadding>
        {items.map((item, idx) => (
          <React.Fragment key={item.id}>
            {idx > 0 && <Divider />}
            <ListItem disablePadding>
              <ListItemButton onClick={() => onOpen(item)}>
                <ListItemText
                  primary={primary(item)}
                  secondary={secondary(item)}
                />
              </ListItemButton>
            </ListItem>
          </React.Fragment>
        ))}
      </List>
    </Paper>
    {total > items.length && (
      <Typography variant="caption" color="text.secondary">
        Showing the best {items.length}. Add words to narrow it down.
      </Typography>
    )}
  </Box>
);

const SearchResults = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState("all");
  const query = params.get("q") || "";

  const countries = useSelector((state) => state.wb.countries);
  const indicators = useSelector((state) => state.wb.indicators);

  const matchedCountries = useMemo(
    () => searchCountries(countries, query),
    [countries, query],
  );
  const matchedIndicators = useMemo(
    () => searchIndicators(indicators, query),
    [indicators, query],
  );
  const popular = useMemo(
    () =>
      POPULAR_INDICATORS.map((id) =>
        indicators.find((i) => i.id === id),
      ).filter(Boolean),
    [indicators],
  );

  const showCountries = filter !== "indicators" && matchedCountries.length > 0;
  const showIndicators = filter !== "countries" && matchedIndicators.length > 0;

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <TextField
        fullWidth
        autoFocus
        placeholder='Try "birth rate", "life expectancy", "Japan"'
        value={query}
        onChange={(e) =>
          setParams(e.target.value ? { q: e.target.value } : {}, {
            replace: true,
          })
        }
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          },
        }}
        sx={{ mb: 2 }}
      />

      {query && (
        <>
          <Box sx={{ mb: 3, display: "flex", gap: 1 }}>
            {[
              ["all", "All"],
              ["countries", `Countries (${matchedCountries.length})`],
              ["indicators", `Indicators (${matchedIndicators.length})`],
            ].map(([value, label]) => (
              <Chip
                key={value}
                label={label}
                onClick={() => setFilter(value)}
                color={filter === value ? "primary" : "default"}
              />
            ))}
          </Box>

          {showCountries && (
            <ResultList
              title="Countries"
              total={matchedCountries.length}
              items={matchedCountries.slice(0, 10)}
              onOpen={(c) => navigate(`/country/${c.id}`)}
              primary={(c) => c.name}
              secondary={(c) => `${c.id} · ${c.region?.value || ""}`}
            />
          )}

          {showIndicators && (
            <ResultList
              title="Indicators"
              total={matchedIndicators.length}
              items={matchedIndicators.slice(0, LIMIT)}
              onOpen={(i) => navigate(`/indicator/${i.id}`)}
              primary={(i) => i.name}
              secondary={(i) => `${i.source?.value || ""} · ${i.id}`}
            />
          )}

          {!showCountries && !showIndicators && (
            <Typography color="text.secondary" sx={{ py: 4 }}>
              {indicators.length === 0
                ? "Loading indicators..."
                : `No results for "${query}". Try fewer or different words, or browse a theme below.`}
            </Typography>
          )}
        </>
      )}

      {(!query || (!showCountries && !showIndicators)) && (
        <>
          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
            Popular indicators
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 4 }}>
            {popular.map((i) => (
              <Chip
                key={i.id}
                label={i.name}
                variant="outlined"
                onClick={() => navigate(`/indicator/${i.id}`)}
              />
            ))}
          </Box>

          <Typography variant="h6" sx={{ mb: 1 }}>
            Browse by theme
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            {THEMES.map((t) => (
              <Chip
                key={t.id}
                icon={<ThemeIcon theme={t.id} />}
                label={t.title}
                onClick={() => navigate(`/dashboard?theme=${t.id}`)}
              />
            ))}
          </Box>
        </>
      )}
    </Container>
  );
};

export default SearchResults;
