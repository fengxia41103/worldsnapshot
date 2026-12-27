import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import SearchIcon from "@mui/icons-material/Search";
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Container,
  Grid,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

import ThemeIcon from "@Components/wb/ThemeIcon";
import { THEME_STYLE } from "@Components/wb/ThemeIcon/themeStyle";

import { POPULAR_INDICATORS, SNAPSHOT, THEMES } from "@Models/catalog";

const Stat = ({ value, label, onClick }) => (
  <Box onClick={onClick} sx={{ cursor: "pointer", textAlign: "center", px: 3 }}>
    <Typography variant="h4" sx={{ fontWeight: 700 }}>
      {value ? value.toLocaleString() : "..."}
    </Typography>
    <Typography sx={{ opacity: 0.8 }}>{label}</Typography>
  </Box>
);

const Home = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const countryTotal = useSelector((state) => state.wb.countryTotal);
  const indicatorTotal = useSelector((state) => state.wb.indicatorTotal);
  const indicators = useSelector((state) => state.wb.indicators);

  const popular = POPULAR_INDICATORS.map((id) =>
    indicators.find((i) => i.id === id),
  ).filter(Boolean);

  const submit = (e) => {
    e.preventDefault();
    navigate(
      query.trim() ? `/search?q=${encodeURIComponent(query)}` : "/search",
    );
  };

  return (
    <Box sx={{ pb: 8 }}>
      {/* Hero */}
      <Paper
        elevation={0}
        sx={{
          color: "common.white",
          background:
            "linear-gradient(135deg, #21005D 0%, #6750A4 60%, #7D5260 100%)",
          py: { xs: 6, md: 10 },
          px: 2,
          mb: 6,
        }}
      >
        <Container maxWidth="md" sx={{ textAlign: "center" }}>
          <Typography
            variant="h1"
            sx={{
              fontWeight: 800,
              fontSize: { xs: "2.5rem", md: "4rem" },
              mb: 2,
            }}
          >
            World Snapshot
          </Typography>
          <Typography
            variant="h5"
            sx={{ opacity: 0.9, mb: 4, fontWeight: 400 }}
          >
            See how countries compare on the economy, people, health and more.
          </Typography>

          <Box component="form" onSubmit={submit} sx={{ mb: 3 }}>
            <TextField
              fullWidth
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search, for example "birth rate" or "Japan"'
              sx={{ bgcolor: "background.paper", borderRadius: 3 }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>

          <Button
            size="large"
            variant="contained"
            endIcon={<ArrowForwardIcon />}
            onClick={() => navigate("/dashboard")}
            sx={{
              mb: 4,
              bgcolor: "common.white",
              color: "primary.dark",
              fontWeight: 700,
              "&:hover": { bgcolor: "primary.light" },
            }}
          >
            Open the dashboard
          </Button>

          <Box
            sx={{ display: "flex", justifyContent: "center", flexWrap: "wrap" }}
          >
            <Stat
              value={countryTotal}
              label="countries and regions"
              onClick={() => navigate("/browse/countries")}
            />
            <Stat
              value={indicatorTotal}
              label="indicators"
              onClick={() => navigate("/browse/indicators")}
            />
          </Box>
        </Container>
      </Paper>

      <Container maxWidth="lg">
        {/* Themes */}
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          Start with a theme
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 3 }}>
          Each theme opens ready-made charts for eight major economies. Add or
          remove countries on the dashboard.
        </Typography>
        <Grid container spacing={3} sx={{ mb: 6 }}>
          {[SNAPSHOT, ...THEMES].map((t) => (
            <Grid key={t.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                variant="outlined"
                sx={{
                  height: "100%",
                  borderTop: 4,
                  borderTopColor: THEME_STYLE[t.id].color,
                  transition: "transform 0.2s, box-shadow 0.2s",
                  "&:hover": { transform: "translateY(-4px)", boxShadow: 6 },
                }}
              >
                <CardActionArea
                  sx={{ height: "100%" }}
                  onClick={() => navigate(`/dashboard?theme=${t.id}`)}
                >
                  <CardContent>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        mb: 1,
                      }}
                    >
                      <ThemeIcon theme={t.id} sx={{ fontSize: 36 }} />
                      <Typography variant="h5" sx={{ fontWeight: 700 }}>
                        {t.title}
                      </Typography>
                    </Box>
                    <Typography color="text.secondary" sx={{ mb: 2 }}>
                      {t.blurb}
                    </Typography>
                    <Typography variant="body2">
                      {t.indicators
                        .slice(0, 3)
                        .map((i) => i.label)
                        .join(" · ")}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Popular indicators */}
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>
          Popular indicators
        </Typography>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          {popular.map((i) => (
            <Chip
              key={i.id}
              label={i.name}
              variant="outlined"
              color="primary"
              onClick={() => navigate(`/indicator/${i.id}`)}
            />
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default Home;
