import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import IndicatorGroupPage from "@Components/wb/IndicatorGroupPage";

const WorldBankIndicatorListBySource = () => {
  const { source } = useParams();
  const decodedSource = decodeURIComponent(source || "").trim();
  const indicators = useSelector((state) => state.wb.indicators);

  const inSource = useMemo(
    () => indicators.filter((x) => x.source?.value === decodedSource),
    [indicators, decodedSource],
  );

  return (
    <IndicatorGroupPage
      title={decodedSource}
      kind="Source"
      indicators={inSource}
    />
  );
};

export default WorldBankIndicatorListBySource;
