import React, { useState } from "react";
import { Link as RouterLink } from "react-router-dom";

import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Button, ListItemText, Menu, MenuItem } from "@mui/material";

const LINKS = [
  { to: "/browse/countries", label: "Countries", hint: "Profiles and ranks" },
  { to: "/browse/indicators", label: "Indicators", hint: "All 29,000+" },
  { to: "/browse/topics", label: "Topics", hint: "Health, trade, energy..." },
  { to: "/browse/sources", label: "Sources", hint: "World Bank databases" },
];

/** "Browse" dropdown in the top bar. */
const BrowseMenu = () => {
  const [anchor, setAnchor] = useState(null);
  const open = Boolean(anchor);
  const close = () => setAnchor(null);

  return (
    <>
      <Button
        color="inherit"
        endIcon={<ExpandMoreIcon />}
        onClick={(e) => setAnchor(e.currentTarget)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? "browse-menu" : undefined}
        id="browse-button"
        sx={{ textTransform: "none", px: 1.5 }}
      >
        Browse
      </Button>
      <Menu
        id="browse-menu"
        anchorEl={anchor}
        open={open}
        onClose={close}
        slotProps={{ list: { "aria-labelledby": "browse-button" } }}
      >
        {LINKS.map((l) => (
          <MenuItem key={l.to} component={RouterLink} to={l.to} onClick={close}>
            <ListItemText primary={l.label} secondary={l.hint} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default BrowseMenu;
