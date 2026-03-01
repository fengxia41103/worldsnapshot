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

import { selectFilteredIndicators } from "@Models/worldbank";

const WorldBankIndicatorListBySource = () => {
  const { source } = useParams();

  const filteredIndicators = useSelector((state) =>
    selectFilteredIndicators(state),
  );

  const myIndicators = filteredIndicators
    .filter((x) => x.source.value === source)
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
      <Typography variant="h1">{source}</Typography>
      <Glossary terms={terms} />
    </FilterDrawer>
  );
};

export default WorldBankIndicatorListBySource;
