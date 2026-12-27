import PropTypes from "prop-types";
import React, { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import SearchIcon from "@mui/icons-material/Search";
import {
  Dialog,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  ListSubheader,
  TextField,
  Typography,
} from "@mui/material";

import { paletteItems } from "./items";

/** Search over countries, indicators and themes, opened with Ctrl+K or the top bar. */
const CommandPalette = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const countries = useSelector((state) => state.wb.countries);
  const indicators = useSelector((state) => state.wb.indicators);

  const items = useMemo(
    () => paletteItems(query, { countries, indicators }),
    [query, countries, indicators],
  );

  const close = () => {
    setQuery("");
    setActive(0);
    onClose();
  };
  const go = (item) => {
    navigate(item.to);
    close();
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, items.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && items[active]) {
      e.preventDefault();
      go(items[active]);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      fullWidth
      maxWidth="sm"
      slotProps={{ paper: { sx: { position: "fixed", top: 64, m: 0 } } }}
    >
      <TextField
        autoFocus
        fullWidth
        placeholder="Search countries, indicators, themes"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            endAdornment: (
              <Typography variant="caption" color="text.secondary">
                Esc
              </Typography>
            ),
          },
          htmlInput: {
            "aria-label": "Search",
            "aria-controls": "palette-results",
          },
        }}
        sx={{
          "& fieldset": { border: "none" },
          borderBottom: 1,
          borderColor: "divider",
        }}
      />
      <List
        id="palette-results"
        dense
        sx={{ maxHeight: "60vh", overflow: "auto" }}
        role="listbox"
      >
        {items.map((item, idx) => (
          <React.Fragment key={item.key}>
            {item.group && item.group !== items[idx - 1]?.group && (
              <ListSubheader disableSticky>{item.group}</ListSubheader>
            )}
            <ListItemButton
              role="option"
              aria-selected={idx === active}
              selected={idx === active}
              onMouseEnter={() => setActive(idx)}
              onClick={() => go(item)}
            >
              <ListItemText
                primary={item.primary}
                secondary={item.secondary}
                slotProps={{ secondary: { noWrap: true } }}
              />
            </ListItemButton>
          </React.Fragment>
        ))}
      </List>
    </Dialog>
  );
};

CommandPalette.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
};

export default CommandPalette;
