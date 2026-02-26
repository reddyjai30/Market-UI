import React from "react";
import { Card, Stack, Typography, Divider } from "@mui/material";

const HeaderSection = () => {
  return (
    <Card sx={{ p: 3 }}>
      <Stack spacing={1}>
        <Typography variant="h5">
          Scraping Sources
        </Typography>

        <Typography variant="body2" color="text.secondary">
          Manage keywords and source pages used for social media data scraping.
        </Typography>

        <Divider />

        <Typography variant="caption" color="text.secondary">
          Only enabled keywords and sources are included in scraping runs.
        </Typography>
      </Stack>
    </Card>
  );
};

export default HeaderSection;
