import PropTypes from "prop-types";
import React from "react";
import { Link as RouterLink } from "react-router-dom";

import MenuIcon from "@mui/icons-material/Menu";
import MenuOpenIcon from "@mui/icons-material/MenuOpen";
import SearchIcon from "@mui/icons-material/Search";
import {
  AppBar,
  Box,
  Button,
  IconButton,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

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

        <RouterLink
          to="/"
          style={{
            display: "flex",
            alignItems: "center",
            textDecoration: "none",
            color: "inherit",
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            World Snapshot
          </Typography>
        </RouterLink>

        <Box sx={{ flexGrow: 1 }} />

        {!isMobile && (
          <Button
            color="inherit"
            startIcon={<SearchIcon />}
            component={RouterLink}
            to="/search"
            sx={{ mr: 2 }}
          >
            Search
          </Button>
        )}

        {isMobile && (
          <>
            <IconButton
              color="inherit"
              component={RouterLink}
              to="/search"
              sx={{ mr: 1 }}
            >
              <SearchIcon />
            </IconButton>
            <IconButton color="inherit" onClick={onMobileNavOpen} edge="end">
              <MenuIcon />
            </IconButton>
          </>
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
