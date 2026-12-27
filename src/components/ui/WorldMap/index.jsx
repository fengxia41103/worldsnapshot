import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import "highcharts/modules/map";
import PropTypes from "prop-types";
import React, { useMemo } from "react";

import { Alert, Skeleton } from "@mui/material";

import { useCachedRequest } from "@Models/worldbank/requestCache";

import { buildMapOptions } from "./mapOptions";

const TOPOLOGY_URL = `${import.meta.env.BASE_URL}maps/world.topo.json`;

const loadTopology = async () => {
  const response = await fetch(TOPOLOGY_URL);
  if (!response.ok)
    throw new Error(`World map failed to load (HTTP ${response.status})`);
  return response.json();
};

/**
 * Choropleth of countries. `data` is [{ code (ISO3), value, year }]. Loaded lazily (React.lazy)
 * so the map module and shapes stay out of the main bundle.
 */
const WorldMap = ({ data, name, height = 420, onSelect }) => {
  const topo = useCachedRequest("topology|world", loadTopology);
  const options = useMemo(
    () =>
      topo.status === "success"
        ? buildMapOptions({ topology: topo.data, data, name, height, onSelect })
        : null,
    [topo.status, topo.data, data, name, height, onSelect],
  );

  if (topo.status === "error")
    return <Alert severity="warning">{topo.error.message}</Alert>;
  if (!options) return <Skeleton variant="rounded" height={height} />;
  return (
    <HighchartsReact
      highcharts={Highcharts}
      constructorType="mapChart"
      options={options}
    />
  );
};

WorldMap.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      code: PropTypes.string.isRequired,
      value: PropTypes.number,
      year: PropTypes.string,
    }),
  ).isRequired,
  name: PropTypes.string.isRequired,
  height: PropTypes.number,
  onSelect: PropTypes.func,
};

export default WorldMap;
