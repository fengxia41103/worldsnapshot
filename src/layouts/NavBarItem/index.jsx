import PropTypes from "prop-types";
import React from "react";
import { NavLink } from "react-router-dom";

import {
  Badge,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
} from "@mui/material";

const NavBarItem = (props) => {
  const { href, icon, title, badge } = props;

  return (
    <ListItem disablePadding sx={{ mb: 0.5 }}>
      <ListItemButton
        component={NavLink}
        to={href}
        sx={{
          borderRadius: 1,
          "&.active": {
            backgroundColor: "primary.main",
            color: "primary.contrastText",
            "& .MuiListItemIcon-root": {
              color: "primary.contrastText",
            },
            "&:hover": {
              color: "common.black",
              "& .MuiListItemIcon-root": {
                color: "common.black",
              },
            },
          },
          "&:hover": {
            backgroundColor: "action.hover",
          },
        }}
      >
        <ListItemIcon sx={{ minWidth: 40 }}>{icon}</ListItemIcon>
        <ListItemText primary={title} />
        {badge !== undefined && badge !== null && (
          <Badge badgeContent={badge} color="primary" />
        )}
      </ListItemButton>
    </ListItem>
  );
};

NavBarItem.propTypes = {
  href: PropTypes.string,
  icon: PropTypes.node,
  title: PropTypes.string,
  badge: PropTypes.number,
};

export default NavBarItem;
