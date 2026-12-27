import React from "react";
import { Link as RouterLink } from "react-router-dom";

import { Box, Container, Link, Paper, Typography } from "@mui/material";

import { HERO_GRADIENT } from "@/theme/brand";

const Section = ({ title, children }) => (
  <Box component="section" sx={{ mb: 4 }}>
    <Typography variant="h5" component="h2" sx={{ fontWeight: 700, mb: 1 }}>
      {title}
    </Typography>
    {children}
  </Box>
);

const P = ({ children }) => (
  <Typography sx={{ mb: 1.5, maxWidth: 760 }}>{children}</Typography>
);

const External = ({ href, children }) => (
  <Link href={href} target="_blank" rel="noopener noreferrer">
    {children}
  </Link>
);

const About = () => (
  <Container maxWidth="lg" sx={{ py: 2 }}>
    <Paper
      elevation={0}
      sx={{
        p: { xs: 3, md: 5 },
        mb: 4,
        color: "common.white",
        background: HERO_GRADIENT,
      }}
    >
      <Typography variant="h3" component="h1" sx={{ fontWeight: 800 }}>
        About World Snapshot
      </Typography>
      <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 400 }}>
        Compare countries on the World Bank&apos;s open development data.
      </Typography>
    </Paper>

    <Section title="The data">
      <P>
        Every number comes from{" "}
        <External href="https://data.worldbank.org/">
          World Bank Open Data
        </External>
        , read live from its public API. The World Bank publishes it under the{" "}
        <External href="https://datacatalog.worldbank.org/public-licenses">
          Creative Commons Attribution 4.0
        </External>{" "}
        license. World Snapshot does not change the values; it charts them.
      </P>
      <P>
        Countries report on different schedules, so the latest year differs
        between countries and indicators. Charts and tiles always show the year
        of each value. Regions and income groups appear in charts but are left
        out of country ranks.
      </P>
    </Section>

    <Section title="How to use it">
      <P>
        Open the{" "}
        <Link component={RouterLink} to="/dashboard">
          dashboard
        </Link>{" "}
        to compare up to 12 countries by theme, or the world map to see every
        country at once. Press Ctrl+K (Cmd+K on a Mac) to search from any page.
        Pin an indicator to keep it under My indicators.
      </P>
      <P>
        The dashboard address includes your countries, so you can share a link
        to the same view. Browse{" "}
        <Link component={RouterLink} to="/browse/topics">
          topics
        </Link>{" "}
        or{" "}
        <Link component={RouterLink} to="/browse/sources">
          sources
        </Link>{" "}
        to explore beyond the curated themes.
      </P>
    </Section>

    <Section title="Privacy">
      <P>
        There is no account and no server of ours. Your selected countries,
        pinned indicators, recently viewed pages and navigation layout are kept
        in this browser&apos;s local storage only. Clearing site data resets
        them.
      </P>
    </Section>

    <Section title="Credits">
      <P>
        The layout follows{" "}
        <External href="https://datausa.io/">DATA USA</External>. Charts and
        maps use{" "}
        <External href="https://www.highcharts.com/">Highcharts</External>,
        which is free for non-commercial use; the UI uses{" "}
        <External href="https://mui.com/">Material UI</External>. The source
        code is on{" "}
        <External href="https://github.com/fengxia41103/worldsnapshot">
          GitHub
        </External>
        .
      </P>
    </Section>
  </Container>
);

export default About;
