import React from "react";
import { Navigate } from "react-router-dom";

import DashboardIcon from "@mui/icons-material/Dashboard";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

import { NotFoundView } from "@fengxia41103/storybook";

import WorldBankCountryDetail from "@Components/wb/WorldBankCountryDetail";
import WorldBankCountryList from "@Components/wb/WorldBankCountryList";
import WorldBankIndicatorList from "@Components/wb/WorldBankIndicatorList";
import WorldBankIndicatorListBySource from "@Components/wb/WorldBankIndicatorListBySource";
import WorldBankIndicatorListByTopic from "@Components/wb/WorldBankIndicatorListByTopic";

import MainLayout from "@Layouts/MainLayout";

import Dashboard from "@Views/Dashboard";
import Home from "@Views/Home";
import IndicatorDetailPage from "@Views/IndicatorDetailPage";
import SearchResults from "@Views/SearchResults";

const navbar_items = [
  {
    href: "/dashboard",
    icon: <DashboardIcon />,
    title: "Dashboard",
  },
  {
    href: "/browse/indicators",
    icon: <DashboardIcon />,
    title: "Indicators",
  },
  {
    href: "/browse/countries",
    icon: <TrendingUpIcon />,
    title: "Countries",
  },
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
