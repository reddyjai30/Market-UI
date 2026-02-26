import React from "react";
import { Card, Stack, Typography, Divider } from "@mui/material";

const SettingsHeaderSection = () => {
  return (
    <Card sx={{ p: 3 }}>
      <Stack spacing={1}>
        <Typography variant="h5">
          Scraping Settings
        </Typography>

        <Typography variant="body2" color="text.secondary">
          Manage connected platforms and control automatic nightly scraping
          to keep your data fresh and up to date.
        </Typography>

        <Divider />
        
        <Typography variant="caption" color="text.secondary">
          Changes made here affect all active platforms.
        </Typography>
      </Stack>
    </Card>
  );
};

export default SettingsHeaderSection;
