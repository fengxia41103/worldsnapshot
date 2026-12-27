import { useState } from "react";

/**
 * How many items of a filtered list to show. Starts at `page` and grows by `page` with
 * `showMore()`; starts over whenever `resetKey` (the current filters) changes.
 */
const usePaged = (resetKey, page) => {
  const [state, setState] = useState({ key: resetKey, shown: page });
  const shown = state.key === resetKey ? state.shown : page;
  const showMore = () => setState({ key: resetKey, shown: shown + page });
  return { shown, showMore };
};

export default usePaged;
