import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import SearchIcon from "@mui/icons-material/Search";
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  TextField,
  Typography,
} from "@mui/material";

import { addSelectedIndicator } from "@Models/worldbank";

const IndicatorSelector = () => {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const dispatch = useDispatch();
  const indicators = useSelector((state) => state.wb.indicators);
  const selectedIndicators = useSelector(
    (state) => state.wb.selectedIndicators,
  );

  const filteredIndicators = indicators
    .filter(
      (i) =>
        i.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !selectedIndicators.includes(i.id),
    )
    .slice(0, 20);

  const handleAdd = (indicatorId) => {
    dispatch(addSelectedIndicator(indicatorId));
    setOpen(false);
    setSearchTerm("");
  };

  return (
    <>
      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={() => setOpen(true)}
      >
        Add Indicator
      </Button>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Typography variant="h6">Select Indicator</Typography>
            <IconButton onClick={() => setOpen(false)}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            autoFocus
            placeholder="Search indicators..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ mb: 2 }}
          />

          {filteredIndicators.length === 0 ? (
            <Typography color="text.secondary" align="center" sx={{ py: 4 }}>
              {searchTerm ? "No indicators found" : "Start typing to search"}
            </Typography>
          ) : (
            <List>
              {filteredIndicators.map((indicator) => (
                <ListItem key={indicator.id} disablePadding>
                  <ListItemButton onClick={() => handleAdd(indicator.id)}>
                    <ListItemText
                      primary={indicator.name}
                      secondary={
                        indicator.description
                          ? indicator.description.substring(0, 100) + "..."
                          : ""
                      }
                    />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default IndicatorSelector;
