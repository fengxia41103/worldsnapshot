import PropTypes from "prop-types";
import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";

import SearchIcon from "@mui/icons-material/Search";
import {
  Box,
  Button,
  Container,
  Grid,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

import ExpandableGridItem from "@Components/ui/ExpandableGridItem";
import CountryPicker from "@Components/wb/CountryPicker";
import IndicatorChartCard from "@Components/wb/IndicatorChartCard";

import { searchIndicators } from "@Models/worldbank/search";

import { groupOrder } from "./groupOrder";

const PAGE = 12;

/** Charts for a group of indicators (a topic or a source), a page at a time. */
const IndicatorGroupPage = ({ title, kind, indicators }) => {
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE);
  const countryCodes = useSelector((state) => state.wb.activeCountries);

  const ordered = useMemo(
    () =>
      query.trim()
        ? searchIndicators(indicators, query)
        : groupOrder(indicators),
    [indicators, query],
  );

  return (
    <Container maxWidth="xl" sx={{ py: 2 }}>
      <Typography variant="overline" color="text.secondary">
        {kind}
      </Typography>
      <Typography variant="h3" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
      <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
        {indicators.length.toLocaleString()} indicators
      </Typography>

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <CountryPicker />
      </Paper>

      <TextField
        fullWidth
        size="small"
        placeholder={`Filter ${kind.toLowerCase()} indicators`}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setShown(PAGE);
        }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          },
        }}
        sx={{ mb: 3 }}
      />

      {ordered.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 6, textAlign: "center" }}>
          {indicators.length === 0 ? "Loading..." : "No indicators match."}
        </Typography>
      ) : (
        <>
          <Grid container spacing={3}>
            {ordered.slice(0, shown).map((indicator) => (
              <ExpandableGridItem key={indicator.id} size={{ xs: 12, lg: 6 }}>
                {(expand) => (
                  <IndicatorChartCard
                    {...expand}
                    indicatorId={indicator.id}
                    countryCodes={countryCodes}
                    title={indicator.name}
                    subtitle={indicator.source?.value}
                  />
                )}
              </ExpandableGridItem>
            ))}
          </Grid>
          {shown < ordered.length && (
            <Box sx={{ textAlign: "center", mt: 3 }}>
              <Button variant="outlined" onClick={() => setShown(shown + PAGE)}>
                Show more ({(ordered.length - shown).toLocaleString()} left)
              </Button>
            </Box>
          )}
        </>
      )}
    </Container>
  );
};

IndicatorGroupPage.propTypes = {
  title: PropTypes.string.isRequired,
  kind: PropTypes.string.isRequired,
  indicators: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default IndicatorGroupPage;
