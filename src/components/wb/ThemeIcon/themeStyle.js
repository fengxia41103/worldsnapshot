import AutoGraphIcon from "@mui/icons-material/AutoGraph";
import DevicesIcon from "@mui/icons-material/Devices";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ForestIcon from "@mui/icons-material/Forest";
import GroupsIcon from "@mui/icons-material/Groups";
import PublicIcon from "@mui/icons-material/Public";
import PushPinIcon from "@mui/icons-material/PushPin";
import ScatterPlotIcon from "@mui/icons-material/ScatterPlot";
import SchoolIcon from "@mui/icons-material/School";
import TravelExploreIcon from "@mui/icons-material/TravelExplore";

// Icon and accent color per catalog theme (src/models/catalog.js).
export const THEME_STYLE = {
  snapshot: { Icon: TravelExploreIcon, color: "#2E5266" },
  economy: { Icon: AutoGraphIcon, color: "#1f77b4" },
  people: { Icon: GroupsIcon, color: "#ff7f0e" },
  health: { Icon: FavoriteIcon, color: "#d62728" },
  education: { Icon: SchoolIcon, color: "#9467bd" },
  environment: { Icon: ForestIcon, color: "#2ca02c" },
  technology: { Icon: DevicesIcon, color: "#17becf" },
  map: { Icon: PublicIcon, color: "#0b6e4f" },
  scatter: { Icon: ScatterPlotIcon, color: "#D3A625" },
  mine: { Icon: PushPinIcon, color: "#A88419" },
};
