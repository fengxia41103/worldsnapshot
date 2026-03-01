import { groupBy, map, sortBy } from "lodash";
import React from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import { Typography } from "@mui/material";

import { Glossary } from "@fengxia41103/storybook";

import FilterDrawer from "@Components/common/FilterDrawer";
import WorldBankActiveCountryList from "@Components/wb/WorldBankActiveCountryList";
import WorldBankIndicatorDetail from "@Components/wb/WorldBankIndicatorDetail";
import WorldBankIndicatorFilterKeywordList from "@Components/wb/WorldBankIndicatorFilterKeywordList";

const WorldBankIndicatorListBySource = () => {
  const { source } = useParams();
  const decodedSource = decodeURIComponent(source).trim();

  const indicators = useSelector((state) => state.wb.indicators);

  const myIndicators = indicators
    .filter((x) => x.source.value === decodedSource)
    .map((x) => ({
      ...x,
      more: <WorldBankIndicatorDetail indicator={x.id} />,
    }));

  const groupByFirstLetter = groupBy(myIndicators, (x) =>
    x.name.trim().charAt(0),
  );

  const terms = sortBy(
    map(groupByFirstLetter, (items, firstLetter) => ({
      index: firstLetter,
      items,
    })),
    (x) => x.index,
  );

  return (
    <FilterDrawer
      filterContent={
        <>
          <WorldBankActiveCountryList />
          <WorldBankIndicatorFilterKeywordList />
        </>
      }
    >
      <Typography variant="h1">{decodedSource}</Typography>
      <Glossary terms={terms} />
    </FilterDrawer>
  );
};

export default WorldBankIndicatorListBySource;
