import PropTypes from "prop-types";
import React, { useEffect, useRef, useState } from "react";

import { Box } from "@mui/material";

import WorldBankIndicatorDetail from "@Components/wb/WorldBankIndicatorDetail";

const LazyIndicatorDetail = ({ indicator }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasLoaded) {
            setIsVisible(true);
            setHasLoaded(true);
          }
        });
      },
      {
        rootMargin: "100px", // Start loading 100px before entering viewport
        threshold: 0.1,
      },
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      if (containerRef.current) {
        observer.unobserve(containerRef.current);
      }
    };
  }, [hasLoaded]);

  return (
    <Box ref={containerRef} sx={{ minHeight: 400 }}>
      {isVisible && <WorldBankIndicatorDetail indicator={indicator} />}
    </Box>
  );
};

LazyIndicatorDetail.propTypes = {
  indicator: PropTypes.string.isRequired,
};

export default LazyIndicatorDetail;
