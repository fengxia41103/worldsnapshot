import PropTypes from "prop-types";
import React, { useState } from "react";

import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { Box, Chip, Stack, Typography } from "@mui/material";

/** One glossary entry: term, description and an optional expandable `more` node. */
const GlossaryDT = ({ term, description, more }) => {
  const [showMore, setShowMore] = useState(false);
  const toggle = () => setShowMore((prev) => !prev);

  return (
    <Stack>
      <Typography variant="h6" color="secondary">
        {term}
      </Typography>
      <Typography variant="body1" sx={{ mt: 3 }}>
        {description}
      </Typography>
      {more ? (
        <Box sx={{ mt: 3 }}>
          {showMore ? (
            <>
              <Chip
                color="secondary"
                label="Show less"
                icon={<ExpandLessIcon />}
                onClick={toggle}
              />
              <Box sx={{ mt: 3 }}>{more}</Box>
            </>
          ) : (
            <Chip
              color="primary"
              label="Show more"
              icon={<ExpandMoreIcon />}
              onClick={toggle}
            />
          )}
        </Box>
      ) : null}
    </Stack>
  );
};

GlossaryDT.propTypes = {
  term: PropTypes.string.isRequired,
  description: PropTypes.string,
  // any node to render when expanded
  more: PropTypes.node,
};

export default GlossaryDT;
