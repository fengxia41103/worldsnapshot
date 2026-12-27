import PropTypes from "prop-types";
import React, { useEffect, useRef, useState } from "react";

import { Box } from "@mui/material";

/**
 * Renders `children(visible)`. `visible` turns true once the box comes near the viewport and
 * stays true. Without IntersectionObserver (old browsers) it is true at once.
 */
const LazyMount = ({ children, rootMargin = "300px", minHeight = 0 }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === "undefined",
  );

  useEffect(() => {
    if (visible) return undefined;
    const node = ref.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    if (node) observer.observe(node);
    return () => observer.disconnect();
  }, [visible, rootMargin]);

  return (
    <Box ref={ref} sx={{ minHeight }}>
      {children(visible)}
    </Box>
  );
};

LazyMount.propTypes = {
  children: PropTypes.func.isRequired,
  rootMargin: PropTypes.string,
  minHeight: PropTypes.number,
};

export default LazyMount;
