import PropTypes from "prop-types";
import React from "react";
import { Link, useLocation } from "react-router-dom";

import {
  Badge,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
} from "@mui/material";

import { isActiveHref } from "./isActiveHref";

const NavBarItem = ({
  href,
  icon,
  title,
  badge,
  nested = false,
  collapsed = false,
}) => {
  const location = useLocation();
  const active = isActiveHref(href, location);
  const hasBadge = badge !== undefined && badge !== null;

  const button = (
    <ListItemButton
      component={Link}
      to={href}
      aria-label={collapsed ? title : undefined}
      className={active ? "active" : undefined}
      aria-current={active ? "page" : undefined}
      sx={{
        borderRadius: 1,
        pl: collapsed ? 1.5 : nested ? 4 : 2,
        pr: collapsed ? 1.5 : 2,
        py: nested ? 0.5 : 1,
        justifyContent: collapsed ? "center" : "flex-start",
        "&.active": {
          backgroundColor: "primary.main",
          color: "primary.contrastText",
          "& .MuiListItemIcon-root, & .MuiListItemIcon-root .MuiSvgIcon-root": {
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
      <ListItemIcon sx={{ minWidth: collapsed ? 0 : 40 }}>
        {collapsed && hasBadge ? (
          <Badge badgeContent={badge} color="primary">
            {icon}
          </Badge>
        ) : (
          icon
        )}
      </ListItemIcon>
      {!collapsed && (
        <ListItemText
          primary={title}
          slotProps={{ primary: { variant: nested ? "body2" : "body1" } }}
        />
      )}
      {!collapsed && hasBadge && <Badge badgeContent={badge} color="primary" />}
    </ListItemButton>
  );

  return (
    <ListItem disablePadding sx={{ mb: 0.5 }}>
      {collapsed ? (
        <Tooltip title={title} placement="right">
          {button}
        </Tooltip>
      ) : (
        button
      )}
    </ListItem>
  );
};

NavBarItem.propTypes = {
  href: PropTypes.string,
  icon: PropTypes.node,
  title: PropTypes.string,
  badge: PropTypes.number,
  nested: PropTypes.bool,
  collapsed: PropTypes.bool,
};

export default NavBarItem;
