import PropTypes from "prop-types";
import React, { useState } from "react";

import {
  Badge,
  Box,
  List,
  ListItem,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import GlossaryDT from "@Components/ui/GlossaryDT";

/** Dictionary-style list. `terms` is grouped by `index` (for example a first letter), one tab per group. */
const Glossary = ({ terms }) => {
  const [onTab, setOnTab] = useState(0);

  if (terms.length === 0) return null;
  const active = terms[Math.min(onTab, terms.length - 1)];

  return (
    <Box>
      <Tabs
        value={terms.indexOf(active)}
        onChange={(_event, value) => setOnTab(value)}
        variant="scrollable"
        scrollButtons="auto"
        aria-label="Glossary"
      >
        {terms.map(({ index, items }) => (
          <Tab
            key={index}
            label={
              <Badge badgeContent={items.length} color="primary" max={9999}>
                <Typography
                  variant="h5"
                  sx={{ textTransform: "uppercase", fontWeight: 500, px: 1 }}
                >
                  {index}
                </Typography>
              </Badge>
            }
          />
        ))}
      </Tabs>
      <List>
        {active.items.map((item) => (
          <ListItem key={item.id} divider>
            <GlossaryDT
              term={item.name}
              description={item.description}
              more={item.more || null}
            />
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

Glossary.propTypes = {
  terms: PropTypes.arrayOf(
    PropTypes.shape({
      index: PropTypes.string.isRequired,
      items: PropTypes.arrayOf(
        PropTypes.shape({
          id: PropTypes.string,
          name: PropTypes.string,
          description: PropTypes.string,
          more: PropTypes.node,
        }),
      ).isRequired,
    }),
  ).isRequired,
};

export default Glossary;
