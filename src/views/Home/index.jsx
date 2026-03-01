import React from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import SearchIcon from "@mui/icons-material/Search";
import { Box, Container, Fade, Grid, Paper, Typography } from "@mui/material";

const CategoryCard = ({ title, count, icon, onClick, loading }) => (
  <Paper
    elevation={2}
    sx={{
      p: 4,
      textAlign: "center",
      cursor: loading ? "default" : "pointer",
      transition: "all 0.3s",
      "&:hover": loading
        ? {}
        : {
            transform: "translateY(-4px)",
            boxShadow: 6,
          },
    }}
    onClick={loading ? undefined : onClick}
  >
    {icon}
    <Typography variant="h2" color="primary" sx={{ my: 2, fontWeight: 700 }}>
      {loading ? "..." : count.toLocaleString()}
    </Typography>
    <Typography variant="h5" color="text.secondary">
      {title}
    </Typography>
  </Paper>
);

const Home = () => {
  const navigate = useNavigate();
  const countryTotal = useSelector((state) => state.wb.countryTotal);
  const indicatorTotal = useSelector((state) => state.wb.indicatorTotal);

  return (
    <Box sx={{ bgcolor: "background.default", minHeight: "100vh", py: 8 }}>
      <Container maxWidth="lg">
        {/* Hero Section */}
        <Fade in timeout={800}>
          <Box sx={{ textAlign: "center", mb: 8 }}>
            <Typography
              variant="h1"
              sx={{
                fontWeight: 700,
                mb: 2,
                fontSize: { xs: "2.5rem", md: "3.5rem" },
              }}
            >
              World Snapshot
            </Typography>
            <Typography
              variant="h5"
              color="text.secondary"
              sx={{ mb: 4, fontWeight: 400 }}
            >
              The definitive place to explore World Bank economic data
            </Typography>

            {/* Search Bar */}
            <Paper
              elevation={3}
              sx={{
                display: "flex",
                alignItems: "center",
                p: 2,
                maxWidth: 600,
                mx: "auto",
                cursor: "pointer",
              }}
              onClick={() => navigate("/search")}
            >
              <SearchIcon sx={{ mr: 2, color: "text.secondary" }} />
              <Typography color="text.secondary">
                Search countries, indicators...
              </Typography>
            </Paper>
          </Box>
        </Fade>

        {/* Category Cards */}
        <Grid container spacing={4} sx={{ mb: 8 }}>
          <Grid item xs={12} md={6}>
            <CategoryCard
              title="Countries"
              count={countryTotal}
              loading={countryTotal === 0}
              onClick={() => navigate("/browse/countries")}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <CategoryCard
              title="Indicators"
              count={indicatorTotal}
              loading={indicatorTotal === 0}
              onClick={() => navigate("/browse/indicators")}
            />
          </Grid>
        </Grid>

        {/* Description */}
        <Box sx={{ textAlign: "center", mb: 6 }}>
          <Typography variant="h4" sx={{ mb: 3, fontWeight: 600 }}>
            Browse through economic indicators and country profiles
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ maxWidth: 800, mx: "auto" }}
          >
            World Snapshot puts World Bank data in your hands. Instead of
            searching through multiple data sources, our platform provides an
            open, easy-to-use interface that turns data into knowledge.
          </Typography>
        </Box>
      </Container>
    </Box>
  );
};

export default Home;
