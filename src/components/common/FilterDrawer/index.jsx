import PropTypes from "prop-types";
import React, { useState } from "react";

import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { Box, Drawer, IconButton, Typography } from "@mui/material";

const FilterDrawer = ({ filterContent, children, title = "Filter" }) => {
  const [filterOpen, setFilterOpen] = useState(true);

  return (
    <Box sx={{ display: "flex" }}>
      <Drawer
        variant="persistent"
        open={filterOpen}
        sx={{
          width: filterOpen ? 300 : 0,
          flexShrink: 0,
          transition: "width 0.3s",
          "& .MuiDrawer-paper": {
            width: 300,
            position: "relative",
            boxSizing: "border-box",
          },
        }}
      >
        <Box sx={{ p: 2 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 2,
            }}
          >
            <Typography variant="h6">{title}</Typography>
            <IconButton onClick={() => setFilterOpen(false)}>
              <ChevronLeftIcon />
            </IconButton>
          </Box>
          {filterContent}
        </Box>
      </Drawer>

      <Box sx={{ flexGrow: 1, p: 3 }}>
        {!filterOpen && (
          <IconButton onClick={() => setFilterOpen(true)} sx={{ mb: 2 }}>
            <ChevronRightIcon />
          </IconButton>
        )}
        {children}
      </Box>
    </Box>
  );
};

FilterDrawer.propTypes = {
  filterContent: PropTypes.node.isRequired,
  children: PropTypes.node.isRequired,
  title: PropTypes.string,
};

export default FilterDrawer;
