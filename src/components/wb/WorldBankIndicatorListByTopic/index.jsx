import React, { useMemo } from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import IndicatorGroupPage from "@Components/wb/IndicatorGroupPage";

const WorldBankIndicatorListByTopic = () => {
  const { topic } = useParams();
  const decodedTopic = decodeURIComponent(topic || "").trim();
  const indicators = useSelector((state) => state.wb.indicators);

  const inTopic = useMemo(
    () =>
      indicators.filter((x) =>
        (x.topics || []).some((t) => t.value?.trim() === decodedTopic),
      ),
    [indicators, decodedTopic],
  );

  return (
    <IndicatorGroupPage
      title={decodedTopic}
      kind="Topic"
      indicators={inTopic}
    />
  );
};

export default WorldBankIndicatorListByTopic;
