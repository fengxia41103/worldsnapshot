import PropTypes from "prop-types";
import React, { useEffect, useRef, useState } from "react";

import { Box, Skeleton } from "@mui/material";

import WorldBankGraph from "@Components/wb/WorldBankGraph";

const LazyGraph = ({ indicator }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasLoaded) {
            // Use requestAnimationFrame to batch DOM updates
            requestAnimationFrame(() => {
              setIsVisible(true);
              setHasLoaded(true);
            });
          }
        });
      },
      {
        rootMargin: "200px", // Start loading 200px before entering viewport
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
    <Box ref={containerRef}>
      {isVisible ? (
        <WorldBankGraph indicator={indicator} />
      ) : (
        <Skeleton variant="rectangular" height={400} />
      )}
    </Box>
  );
};

LazyGraph.propTypes = {
  indicator: PropTypes.string.isRequired,
};

export default LazyGraph;
