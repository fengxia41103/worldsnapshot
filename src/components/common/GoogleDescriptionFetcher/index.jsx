import React, { useEffect, useState } from "react";

const GoogleDescriptionFetcher = ({ term, description, children }) => {
  const [finalDescription, setFinalDescription] = useState(description);

  useEffect(() => {
    if (!description || description.trim() === "") {
      // Try Wikipedia first, fallback to generic search
      const searchTerm = term.replace(/\([^)]*\)/g, "").trim(); // Remove parentheses content

      fetch(
        `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(
          searchTerm,
        )}`,
      )
        .then((res) => res.json())
        .then((data) => {
          const desc = data.extract || data.description || "";
          if (desc) {
            console.log(`Fetched description for "${term}":`, desc);
            setFinalDescription(desc);
          } else {
            throw new Error("No Wikipedia result");
          }
        })
        .catch(() => {
          // Fallback: use a generic description based on the term
          const genericDesc = `${term} is an economic indicator used for comparative analysis.`;
          console.log(`Using generic description for "${term}"`);
          setFinalDescription(genericDesc);
        });
    }
  }, [term, description]);

  return children(finalDescription);
};

export default GoogleDescriptionFetcher;
