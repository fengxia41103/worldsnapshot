import { groupBy, map, sortBy } from "lodash";
import React from "react";
import { useSelector } from "react-redux";
import { useParams } from "react-router-dom";

import { Box, Stack, Typography } from "@mui/material";

import { Glossary } from "@fengxia41103/storybook";

import WorldBankActiveCountryList from "@Components/wb/WorldBankActiveCountryList";
import WorldBankIndicatorDetail from "@Components/wb/WorldBankIndicatorDetail";
import WorldBankIndicatorFilterKeywordList from "@Components/wb/WorldBankIndicatorFilterKeywordList";

const WorldBankIndicatorListByTopic = () => {
  // URL params
  const { topic } = useParams();
  const decodedTopic = decodeURIComponent(topic).trim();

  const indicators = useSelector((state) => state.wb.indicators);

  const myIndicators = indicators
    // only matching the topic I want
    // MUST: topic string can have trailing whitespace! err!
    .filter((x) => map(x.topics, (t) => t.value?.trim()).includes(decodedTopic))

    .map((x) => ({
      ...x,

      // a countries comparison graph on this indicator
      more: <WorldBankIndicatorDetail indicator={x.id} />,
    }));

  const groupByFirstLetter = groupBy(myIndicators, (x) =>
    // the `.name` string sometimes have prefix whitespace!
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
    <Box>
      <Stack direction="row" spacing={2}>
        <WorldBankActiveCountryList />
        <WorldBankIndicatorFilterKeywordList />
      </Stack>

      <Typography variant="h1">{decodedTopic}</Typography>

      <Glossary terms={terms} />
    </Box>
  );
};

export default WorldBankIndicatorListByTopic;
