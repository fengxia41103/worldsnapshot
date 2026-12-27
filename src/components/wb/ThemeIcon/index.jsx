import PropTypes from "prop-types";
import React from "react";

import { THEME_STYLE } from "./themeStyle";

const ThemeIcon = ({ theme, ...props }) => {
  const { Icon, color } = THEME_STYLE[theme] || THEME_STYLE.snapshot;
  return <Icon {...props} sx={{ color, ...props.sx }} />;
};

ThemeIcon.propTypes = {
  theme: PropTypes.string.isRequired,
  sx: PropTypes.object,
};

export default ThemeIcon;
