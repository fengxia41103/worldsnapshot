import PropTypes from "prop-types";
import React, { useState } from "react";
import { Outlet } from "react-router-dom";

import { Box, Grid } from "@mui/material";

import NavBar from "@Layouts/NavBar";
import TopBar from "@Layouts/TopBar";

const MainLayout = (props) => {
  const { sideNavs } = props;
  const [isMobileNavOpen, setMobileNavOpen] = useState(false);
  const [isDesktopNavOpen, setDesktopNavOpen] = useState(true);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <TopBar
        onMobileNavOpen={() => setMobileNavOpen(true)}
        onDesktopNavToggle={() => setDesktopNavOpen(!isDesktopNavOpen)}
        isNavOpen={isDesktopNavOpen}
      />
      <Box sx={{ display: "flex", flexGrow: 1, mt: 8 }}>
        <Grid container spacing={0}>
          {isDesktopNavOpen && (
            <Grid item xs={12} lg={2}>
              <NavBar
                onMobileClose={() => setMobileNavOpen(false)}
                openMobile={isMobileNavOpen}
                openDesktop={isDesktopNavOpen}
                items={sideNavs}
              />
            </Grid>
          )}
          <Grid item xs={12} lg={isDesktopNavOpen ? 10 : 12}>
            <Box sx={{ p: "1em", mt: 12 }}>
              <Outlet />
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

MainLayout.propTypes = {
  sideNavs: PropTypes.arrayOf(
    PropTypes.shape({
      href: PropTypes.string,
      icon: PropTypes.node,
      title: PropTypes.string,
    }),
  ).isRequired,
};

export default MainLayout;
