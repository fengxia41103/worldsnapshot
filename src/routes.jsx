import React from "react";
import { Navigate } from "react-router-dom";

import DashboardIcon from "@mui/icons-material/Dashboard";
import HomeIcon from "@mui/icons-material/Home";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ListAltIcon from "@mui/icons-material/ListAlt";
import PublicIcon from "@mui/icons-material/Public";
import SearchIcon from "@mui/icons-material/Search";

import { lazyWithReload } from "@/utils/lazyWithReload";

import NotFoundView from "@Components/ui/NotFoundView";
import ThemeIcon from "@Components/wb/ThemeIcon";

import MainLayout from "@Layouts/MainLayout";

import { THEMES } from "@Models/catalog";

// Each page is its own chunk, loaded on first visit. MainLayout wraps them in <Suspense>.
const Home = lazyWithReload(() => import("@Views/Home"));
const Dashboard = lazyWithReload(() => import("@Views/Dashboard"));
const SearchResults = lazyWithReload(() => import("@Views/SearchResults"));
const IndicatorDetailPage = lazyWithReload(
  () => import("@Views/IndicatorDetailPage"),
);
const WorldBankCountryDetail = lazyWithReload(
  () => import("@Components/wb/WorldBankCountryDetail"),
);
const WorldBankCountryList = lazyWithReload(
  () => import("@Components/wb/WorldBankCountryList"),
);
const WorldBankIndicatorList = lazyWithReload(
  () => import("@Components/wb/WorldBankIndicatorList"),
);
const WorldBankIndicatorListBySource = lazyWithReload(
  () => import("@Components/wb/WorldBankIndicatorListBySource"),
);
const GroupIndex = lazyWithReload(() => import("@Components/wb/GroupIndex"));
const About = lazyWithReload(() => import("@Views/About"));
const WorldBankIndicatorListByTopic = lazyWithReload(
  () => import("@Components/wb/WorldBankIndicatorListByTopic"),
);

// Side navigation. Theme links open the dashboard on that theme; "My indicators" gets a badge
// with the pinned count in MainLayout.
const navbar_items = [
  { href: "/", icon: <HomeIcon />, title: "Home" },
  { href: "/dashboard", icon: <DashboardIcon />, title: "Dashboard" },
  ...THEMES.map((t) => ({
    href: `/dashboard?theme=${t.id}`,
    icon: <ThemeIcon theme={t.id} fontSize="small" />,
    title: t.title,
    nested: true,
  })),
  {
    href: "/dashboard?theme=map",
    icon: <ThemeIcon theme="map" fontSize="small" />,
    title: "World map",
    nested: true,
  },
  {
    href: "/dashboard?theme=scatter",
    icon: <ThemeIcon theme="scatter" fontSize="small" />,
    title: "Relationships",
    nested: true,
  },
  {
    href: "/dashboard?theme=mine",
    icon: <ThemeIcon theme="mine" fontSize="small" />,
    title: "My indicators",
    nested: true,
  },
  { href: "/search", icon: <SearchIcon />, title: "Search" },
  {
    href: "/browse/indicators",
    icon: <ListAltIcon />,
    title: "All indicators",
  },
  { href: "/browse/countries", icon: <PublicIcon />, title: "Countries" },
  { href: "/about", icon: <InfoOutlinedIcon />, title: "About" },
];

const routes = [
  // application specific
  {
    path: "/",
    element: <MainLayout sideNavs={navbar_items} />,
    children: [
      // New homepage
      { path: "/", element: <Home /> },

      // Dashboard
      { path: "dashboard", element: <Dashboard /> },

      // Search
      { path: "search", element: <SearchResults /> },

      // Browse routes
      { path: "browse/indicators", element: <WorldBankIndicatorList /> },
      { path: "browse/countries", element: <WorldBankCountryList /> },
      { path: "browse/topics", element: <GroupIndex kind="topics" /> },
      { path: "browse/sources", element: <GroupIndex kind="sources" /> },
      { path: "about", element: <About /> },

      // Detail routes
      { path: "indicator/:id", element: <IndicatorDetailPage /> },
      { path: "sources/:source", element: <WorldBankIndicatorListBySource /> },
      { path: "topics/:topic", element: <WorldBankIndicatorListByTopic /> },
      { path: "country/:countryCode", element: <WorldBankCountryDetail /> },

      // Legacy redirects
      {
        path: "indicators",
        element: <Navigate to="/browse/indicators" replace />,
      },
      {
        path: "countries",
        element: <Navigate to="/browse/countries" replace />,
      },

      { path: "404", element: <NotFoundView /> },
    ],
  },

  // catch all, 404
  { path: "*", element: <Navigate to="/404" /> },
];

export default routes;
