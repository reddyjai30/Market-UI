import React from "react";
import { Stack, Typography } from "@mui/material";
import { PLATFORM_ICONS } from "../../utils/platformIcons";

const PlatformLegendItem = ({ icon, label, color }) => {
  const Icon = PLATFORM_ICONS[icon];

  return (
    <Stack direction="row" spacing={1} alignItems="center">
      <Icon sx={{ fontSize: 16, color }} />
      <Typography variant="body2">{label}</Typography>
    </Stack>
  );
};

export default PlatformLegendItem;
