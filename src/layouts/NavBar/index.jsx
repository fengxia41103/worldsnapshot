import PropTypes from "prop-types";
import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { Box, Drawer, List, useMediaQuery, useTheme } from "@mui/material";

import NavBarItem from "@Layouts/NavBarItem";

const NAV_WIDTH = 240;
const NAV_RAIL_WIDTH = 72;

const NavBar = ({
  onMobileClose = () => {},
  openMobile = false,
  collapsed = false,
  items = [],
}) => {
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));

  // Close the mobile drawer after navigation. Only the path change should trigger it.
  useEffect(() => {
    if (openMobile && onMobileClose) {
      onMobileClose();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // The mobile drawer always shows labels.
  const rail = collapsed && !isMobile;

  const content = (
    <Box component="nav" aria-label="Main" sx={{ p: rail ? 1 : 2 }}>
      <List>
        {items.map((item) => (
          <NavBarItem
            key={item.title}
            href={item.href}
            title={item.title}
            icon={item.icon}
            badge={item.badge}
            nested={item.nested}
            collapsed={rail}
          />
        ))}
      </List>
    </Box>
  );

  return (
    <>
      {isMobile ? (
        <Drawer
          anchor="left"
          onClose={onMobileClose}
          open={openMobile}
          variant="temporary"
          sx={{
            "& .MuiDrawer-paper": {
              width: 280,
              boxSizing: "border-box",
            },
          }}
        >
          {content}
        </Drawer>
      ) : (
        <Box
          sx={{
            width: rail ? NAV_RAIL_WIDTH : NAV_WIDTH,
            flexShrink: 0,
            transition: theme.transitions.create("width", {
              duration: theme.transitions.duration.shorter,
            }),
            borderRight: 1,
            borderColor: "divider",
            height: "calc(100vh - 64px)",
            position: "sticky",
            top: 64,
            overflowX: "hidden",
            overflowY: "auto",
            "&::-webkit-scrollbar": { display: "none" },
            scrollbarWidth: "none",
          }}
        >
          {content}
        </Box>
      )}
    </>
  );
};

NavBar.propTypes = {
  onMobileClose: PropTypes.func,
  openMobile: PropTypes.bool,
  collapsed: PropTypes.bool,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      href: PropTypes.string,
      icon: PropTypes.node,
      title: PropTypes.string,
      badge: PropTypes.number,
      nested: PropTypes.bool,
    }),
  ),
};

export default NavBar;
