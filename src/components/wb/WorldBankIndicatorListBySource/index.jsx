import { groupBy, map, sortBy } from "lodash";
import React, { useState } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { Box, Drawer, IconButton, Typography } from "@mui/material";

import { Glossary } from "@fengxia41103/storybook";

import WorldBankActiveCountryList from "@Components/wb/WorldBankActiveCountryList";
import WorldBankIndicatorDetail from "@Components/wb/WorldBankIndicatorDetail";
import WorldBankIndicatorFilterKeywordList from "@Components/wb/WorldBankIndicatorFilterKeywordList";

import { selectFilteredIndicators } from "@Models/worldbank";

const WorldBankIndicatorListBySource = () => {
  const [filterOpen, setFilterOpen] = useState(true);
  const { source } = useParams();

  const filteredIndicators = useSelector((state) =>
    selectFilteredIndicators(state),
  );

  const myIndicators = filteredIndicators
    .filter((x) => x.source.value === source)
    .map((x) => ({
      ...x,
      more: <WorldBankIndicatorDetail indicator={x.id} />,
    }));

  const groupByFirstLetter = groupBy(myIndicators, (x) =>
    x.name.trim().charAt(0),
  );

  const terms = sortBy(
    map(groupByFirstLetter, (items, firstLetter) => ({
      index: firstLetter,
      items,
    })),
    (x) => x.index,
  );

  return (
    <Box sx={{ display: "flex" }}>
      <Drawer
        variant="persistent"
        open={filterOpen}
        sx={{
          width: filterOpen ? 150 : 0,
          flexShrink: 0,
          transition: "width 0.3s",
          "& .MuiDrawer-paper": {
            width: 150,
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
            <Typography variant="h6">Filter</Typography>
            <IconButton onClick={() => setFilterOpen(false)}>
              <ChevronLeftIcon />
            </IconButton>
          </Box>
          <WorldBankActiveCountryList />
          <WorldBankIndicatorFilterKeywordList />
        </Box>
      </Drawer>

      <Box sx={{ flexGrow: 1, p: 3 }}>
        {!filterOpen && (
          <IconButton onClick={() => setFilterOpen(true)} sx={{ mb: 2 }}>
            <ChevronRightIcon />
          </IconButton>
        )}
        <Typography variant="h1">{source}</Typography>
        <Glossary terms={terms} />
      </Box>
    </Box>
  );
};

export default WorldBankIndicatorListBySource;
