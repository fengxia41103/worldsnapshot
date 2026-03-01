import { faker } from "@faker-js/faker";
import PropTypes from "prop-types";
import React, { useContext, useEffect } from "react";
import { useLocation } from "react-router-dom";

import {
  Box,
  Divider,
  Drawer,
  List,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";

import GlobalContext from "@/context";

import NavBarItem from "@Layouts/NavBarItem";

const NavBar = ({ onMobileClose, openMobile, openDesktop, items }) => {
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
    <Box
      sx={{ height: "100%", display: "flex", flexDirection: "column", pt: 2 }}
    >
      <Box sx={{ px: 2, pb: 2 }}>
        <Typography variant="h6" color="text.secondary">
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
              badge={item.badge}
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
            width: "100%",
            height: "100vh",
            position: "sticky",
            top: 64,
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
  openDesktop: PropTypes.bool,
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
  items: [],
};

export default NavBar;
