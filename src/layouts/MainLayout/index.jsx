import PropTypes from "prop-types";
import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Outlet } from "react-router-dom";

import { Alert, Box, LinearProgress } from "@mui/material";

import CommandPalette from "@Components/wb/CommandPalette";

import NavBar from "@Layouts/NavBar";
import TopBar from "@Layouts/TopBar";

import { loadNavCollapsed, saveNavCollapsed } from "@Models/persist";

const MainLayout = (props) => {
  const { sideNavs } = props;
  const [isMobileNavOpen, setMobileNavOpen] = useState(false);
  const [isNavCollapsed, setNavCollapsed] = useState(loadNavCollapsed);
  const toggleNav = () => {
    saveNavCollapsed(!isNavCollapsed);
    setNavCollapsed(!isNavCollapsed);
  };
  const [isPaletteOpen, setPaletteOpen] = useState(false);

  // Ctrl+K / Cmd+K opens the search palette from anywhere.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const pinnedCount = useSelector(
    (state) => state.wb.selectedIndicators.length,
  );
  const referenceError = useSelector((state) => state.wb.referenceError);

  // Badge on "My indicators" with the number of pinned indicators
  const navItems = useMemo(
    () =>
      sideNavs.map((item) =>
        item.href === "/dashboard?theme=mine"
          ? { ...item, badge: pinnedCount }
          : item,
      ),
    [sideNavs, pinnedCount],
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      <TopBar
        onMobileNavOpen={() => setMobileNavOpen(true)}
        onDesktopNavToggle={toggleNav}
        isNavOpen={!isNavCollapsed}
        onSearchOpen={() => setPaletteOpen(true)}
      />
      <CommandPalette
        open={isPaletteOpen}
        onClose={() => setPaletteOpen(false)}
      />
      <Box sx={{ display: "flex", flexGrow: 1, mt: 8 }}>
        <NavBar
          onMobileClose={() => setMobileNavOpen(false)}
          openMobile={isMobileNavOpen}
          collapsed={isNavCollapsed}
          items={navItems}
        />
        {/* minWidth 0 lets charts shrink when the navigation expands. */}
        <Box component="main" sx={{ flexGrow: 1, minWidth: 0 }}>
          <Box sx={{ p: "1em", mt: 12 }}>
            {referenceError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {referenceError}. Check your connection and reload the page.
              </Alert>
            )}
            {/* Pages are code-split (routes.jsx); show a bar while one loads. */}
            <Suspense fallback={<LinearProgress />}>
              <Outlet />
            </Suspense>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

MainLayout.propTypes = {
  sideNavs: PropTypes.arrayOf(
    PropTypes.shape({
      href: PropTypes.string,
      icon: PropTypes.node,
      title: PropTypes.string,
    }),
  ).isRequired,
};

export default MainLayout;
