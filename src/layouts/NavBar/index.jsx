import { faker } from "@faker-js/faker";
import PropTypes from "prop-types";
import React, { useContext, useEffect } from "react";
import { useLocation } from "react-router-dom";

import {
  Box,
  Divider,
  Drawer,
  List,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import GlobalContext from "@/context";

import NavBarItem from "@Layouts/NavBarItem";

const NavBar = ({
  onMobileClose,
  openMobile,
  openDesktop,
  items,
  drawerWidth,
}) => {
  const { user: username } = useContext(GlobalContext);
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"));

  useEffect(() => {
    if (openMobile && onMobileClose) {
      onMobileClose();
    }
  }, [location.pathname]);

  const content = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Toolbar />
      <Box sx={{ p: 2 }}>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Navigation
        </Typography>
      </Box>
      <Divider />
      <Box sx={{ flexGrow: 1, p: 2 }}>
        <List>
          {items.map((item) => (
            <NavBarItem
              key={item.title}
              href={item.href}
              title={item.title}
              icon={item.icon}
            />
          ))}
        </List>
      </Box>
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
              width: drawerWidth,
              boxSizing: "border-box",
            },
          }}
        >
          {content}
        </Drawer>
      ) : (
        <Drawer
          anchor="left"
          open={openDesktop}
          variant="persistent"
          sx={{
            width: openDesktop ? drawerWidth : 0,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: drawerWidth,
              boxSizing: "border-box",
            },
          }}
        >
          {content}
        </Drawer>
      )}
    </>
  );
};

NavBar.propTypes = {
  onMobileClose: PropTypes.func,
  openMobile: PropTypes.bool,
  openDesktop: PropTypes.bool,
  drawerWidth: PropTypes.number,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      href: PropTypes.string,
      icon: PropTypes.node,
      title: PropTypes.string,
    }),
  ),
};

NavBar.defaultProps = {
  onMobileClose: () => {},
  openMobile: false,
  openDesktop: true,
  drawerWidth: 280,
  items: [],
};

export default NavBar;
