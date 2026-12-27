import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import PropTypes from "prop-types";
import React, { useMemo } from "react";

import { buildOptions } from "./options";

Highcharts.setOptions({ lang: { thousandsSep: "," } });

const HighchartGraph = ({
  title,
  type,
  categories,
  data,
  footer,
  xLabel,
  yLabel,
  legendEnabled = true,
  height = 600,
  keepNegative = false,
  dataLabels = false,
}) => {
  const options = useMemo(
    () =>
      buildOptions({
        title,
        type,
        categories,
        data,
        footer,
        xLabel,
        yLabel,
        legendEnabled,
        height,
        keepNegative,
        dataLabels,
      }),
    [
      title,
      type,
      categories,
      data,
      footer,
      xLabel,
      yLabel,
      legendEnabled,
      height,
      keepNegative,
      dataLabels,
    ],
  );

  return <HighchartsReact highcharts={Highcharts} options={options} />;
};

HighchartGraph.propTypes = {
  title: PropTypes.string,
  type: PropTypes.string.isRequired,
  categories: PropTypes.arrayOf(PropTypes.string).isRequired,
  data: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string,
      color: PropTypes.string,
      // numbers, null (a gap), or Highcharts point objects such as { y, color }
      data: PropTypes.arrayOf(
        PropTypes.oneOfType([PropTypes.number, PropTypes.object]),
      ),
    }),
  ).isRequired,
  footer: PropTypes.string,
  xLabel: PropTypes.string,
  yLabel: PropTypes.string,
  legendEnabled: PropTypes.bool,
  height: PropTypes.number,
  keepNegative: PropTypes.bool,
  dataLabels: PropTypes.bool,
};

export default HighchartGraph;
