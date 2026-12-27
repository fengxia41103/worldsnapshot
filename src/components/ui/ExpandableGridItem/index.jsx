import PropTypes from "prop-types";
import React, { useCallback, useRef, useState } from "react";

import { Grid } from "@mui/material";

/**
 * A grid cell that can grow to the full row. Renders `children({ expanded, onToggleExpand })`
 * so the card inside decides where the toggle goes.
 */
const ExpandableGridItem = ({ size, children }) => {
  const [expanded, setExpanded] = useState(false);
  const ref = useRef(null);

  const onToggleExpand = useCallback(() => {
    setExpanded((was) => !was);
    // The cell may move to the next row; keep it on screen.
    requestAnimationFrame(() =>
      ref.current?.scrollIntoView?.({ block: "nearest", behavior: "smooth" }),
    );
  }, []);

  return (
    <Grid ref={ref} size={expanded ? 12 : size}>
      {children({ expanded, onToggleExpand })}
    </Grid>
  );
};

ExpandableGridItem.propTypes = {
  size: PropTypes.object.isRequired,
  children: PropTypes.func.isRequired,
};

export default ExpandableGridItem;
