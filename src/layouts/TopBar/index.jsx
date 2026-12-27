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

import BrowseMenu from "./BrowseMenu";

const TopBar = ({
  onMobileNavOpen,
  onDesktopNavToggle,
  onSearchOpen,
  isNavOpen = true,
}) => {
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
            aria-label={isNavOpen ? "Collapse navigation" : "Expand navigation"}
            aria-expanded={isNavOpen}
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

        <Box sx={{ display: "flex", ml: { xs: 1, sm: 3 }, gap: 0.5 }}>
          <BrowseMenu />
          <Button
            color="inherit"
            component={RouterLink}
            to="/about"
            sx={{
              textTransform: "none",
              px: 1.5,
              display: { xs: "none", sm: "inline-flex" },
            }}
          >
            About
          </Button>
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {!isMobile && (
          <Button
            color="inherit"
            startIcon={<SearchIcon />}
            onClick={onSearchOpen}
            sx={{ mr: 2, textTransform: "none" }}
          >
            Search
            <Box
              component="kbd"
              sx={{
                ml: 1.5,
                px: 0.75,
                fontSize: 12,
                border: 1,
                borderRadius: 1,
                opacity: 0.8,
                fontFamily: "inherit",
              }}
            >
              Ctrl K
            </Box>
          </Button>
        )}

        {isMobile && (
          <>
            <IconButton
              color="inherit"
              onClick={onSearchOpen}
              aria-label="Search"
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
  onSearchOpen: PropTypes.func,
};

export default TopBar;
