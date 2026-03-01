import React, { useEffect, useState } from "react";

const GoogleDescriptionFetcher = ({ term, description, children }) => {
  const [finalDescription, setFinalDescription] = useState(description);

  useEffect(() => {
    if (!description) {
      fetch(
        `https://www.googleapis.com/customsearch/v1?key=YOUR_API_KEY&cx=YOUR_CX&q=${encodeURIComponent(
          term,
        )}`,
      )
        .then((res) => res.json())
        .then((data) => setFinalDescription(data.items?.[0]?.snippet || ""))
        .catch(() => setFinalDescription(""));
    }
  }, [term, description]);

  return children(finalDescription);
};

export default GoogleDescriptionFetcher;
