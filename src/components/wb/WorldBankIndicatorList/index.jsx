import { every, isEmpty } from "lodash";
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  Box,
  FormControl,
  FormControlLabel,
  Radio,
  RadioGroup,
  Stack,
  Typography,
} from "@mui/material";

import { CountTable, SearchTextInput } from "@fengxia41103/storybook";

import FilterDrawer from "@Components/common/FilterDrawer";
import WorldBankActiveCountryList from "@Components/wb/WorldBankActiveCountryList";
import WorldBankIndicatorFilterKeywordList from "@Components/wb/WorldBankIndicatorFilterKeywordList";

import {
  selectFilteredIndicators,
  toggleIndicatorFilterKeyword,
} from "@Models/worldbank";

const WorldBankIndicatorList = () => {
  const [group, setGroup] = useState("source");
  const [searching, setSearching] = useState("");

  const dispatch = useDispatch();

  const group_by_change = (event) => {
    setGroup(event.target.value);
  };

  const search_filter_change = (event) => {
    const keyword = event.target.value.trim().toUpperCase();
    setSearching(keyword);

    dispatch(toggleIndicatorFilterKeyword(keyword));
  };

  const menu = (
    <Box>
      <Typography variant="subtitle2" color="text.secondary" gutterBottom>
        Group By
      </Typography>
      <FormControl component="fieldset">
        <RadioGroup
          aria-label="Group By"
          name="group_by"
          value={group}
          onChange={group_by_change}
        >
          <FormControlLabel value="source" control={<Radio />} label="Source" />
          <FormControlLabel value="topic" control={<Radio />} label="Topics" />
        </RadioGroup>
      </FormControl>
    </Box>
  );

  const indicators = useSelector((state) => state.wb.indicators);

  const filteredIndicators = useSelector((state) =>
    selectFilteredIndicators(state),
  );

  const getGroupBy = (x) => {
    switch (group) {
      case "source":
        return x.source.value;
      case "topic":
        return x.topics?.[0]?.value;
    }
  };

  return (
    <FilterDrawer
      filterContent={
        <>
          <WorldBankActiveCountryList />
          <Box mt={3}>
            <WorldBankIndicatorFilterKeywordList />
          </Box>
          <Box mt={3}>{menu}</Box>
        </>
      }
    >
      <SearchTextInput
        debounceTimeout={600}
        title="Filter by indicator names"
        searching={searching}
        searchChangeHandler={search_filter_change}
      />

      <Stack direction="row" spacing={2} alignItems="center" mb={2}>
        <Typography variant="h3">Total:</Typography>
        <Typography variant="h2" color="primary">
          {indicators.length}
        </Typography>
        <Typography variant="h3">indicators</Typography>
      </Stack>

      <CountTable
        data={filteredIndicators}
        count_by_lambda={getGroupBy}
        title={`Indicators by ${group}`}
        // MUST: appending a trailing "s"!
        link_to_base={`/${group}s`}
      />
    </FilterDrawer>
  );
};

export default WorldBankIndicatorList;
