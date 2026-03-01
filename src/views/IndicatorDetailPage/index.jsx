import React from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import {
  Box,
  Card,
  CardContent,
  Chip,
  Container,
  Paper,
  Typography,
} from "@mui/material";

import WorldBankActiveCountryList from "@Components/wb/WorldBankActiveCountryList";
import WorldBankIndicatorDetail from "@Components/wb/WorldBankIndicatorDetail";

const IndicatorDetailPage = () => {
  const { id } = useParams();
  const indicators = useSelector((state) => state.wb.indicators);

  const indicator = indicators.find((i) => i.id === id);

  if (!indicator) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h5" color="text.secondary">
          Indicator not found
        </Typography>
      </Container>
    );
  }

  const topicValue = indicator.topics?.[0]?.value || indicator.topics?.[0];
  const sourceValue = indicator.source?.value || indicator.source;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Paper elevation={2} sx={{ p: 4, mb: 4 }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", mb: 3 }}>
          <TrendingUpIcon sx={{ fontSize: 64, mr: 3, color: "primary.main" }} />
          <Box sx={{ flex: 1 }}>
            <Typography variant="h3" sx={{ fontWeight: 700, mb: 1 }}>
              {indicator.name}
            </Typography>
            {indicator.description && (
              <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                {indicator.description}
              </Typography>
            )}
            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
              {topicValue && <Chip label={topicValue} color="primary" />}
              {sourceValue && <Chip label={sourceValue} color="secondary" />}
            </Box>
          </Box>
        </Box>
      </Paper>

      {/* Active Countries */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>
          Select Countries to Compare
        </Typography>
        <WorldBankActiveCountryList />
      </Box>

      {/* Graph */}
      <Card elevation={2}>
        <CardContent>
          <WorldBankIndicatorDetail indicator={id} />
        </CardContent>
      </Card>
    </Container>
  );
};

export default IndicatorDetailPage;
