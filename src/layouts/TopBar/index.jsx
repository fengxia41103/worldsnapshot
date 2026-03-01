import PropTypes from "prop-types";
import React from "react";
import { Link as RouterLink } from "react-router-dom";

import MenuIcon from "@mui/icons-material/Menu";
import MenuOpenIcon from "@mui/icons-material/MenuOpen";
import {
  AppBar,
  Box,
  IconButton,
  Toolbar,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import { Logo } from "@fengxia41103/storybook";

const TopBar = ({ onMobileNavOpen, onDesktopNavToggle, isNavOpen }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));

  return (
    <AppBar
      position="fixed"
      sx={{
        zIndex: (theme) => theme.zIndex.drawer + 1,
        boxShadow: 1,
      }}
    >
      <Toolbar>
        {!isMobile && (
          <IconButton
            color="inherit"
            onClick={onDesktopNavToggle}
            edge="start"
            sx={{ mr: 2 }}
          >
            {isNavOpen ? <MenuOpenIcon /> : <MenuIcon />}
          </IconButton>
        )}

        <RouterLink to="/" style={{ display: "flex", alignItems: "center" }}>
          <Logo />
        </RouterLink>

        <Box sx={{ flexGrow: 1 }} />

        {isMobile && (
          <IconButton color="inherit" onClick={onMobileNavOpen} edge="end">
            <MenuIcon />
          </IconButton>
        )}
      </Toolbar>
    </AppBar>
  );
};

TopBar.propTypes = {
  onMobileNavOpen: PropTypes.func,
  onDesktopNavToggle: PropTypes.func,
  isNavOpen: PropTypes.bool,
};

TopBar.defaultProps = {
  isNavOpen: true,
};

export default TopBar;
