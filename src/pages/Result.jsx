import React, { useMemo } from "react";
import {
  Box,
  Typography,
  Paper,
  Stack,
} from "@mui/material";
import { useSearchParams } from "react-router-dom";

const Result = () => {
  const [params] = useSearchParams();
  const qFromUrl = useMemo(() => params.get("q")?.trim() || "", [params]);

  return (
    <Stack spacing={3}>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>
        Trend Search
      </Typography>
      <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
        <Box>
          <Typography variant="subtitle1" fontWeight={600}>
            Results for: “{qFromUrl}”
          </Typography>

          <Typography sx={{ mt: 1 }} color="text.secondary">
            Hook your backend here to show breakdowns like categories, %
            mention share, and detected concepts.
          </Typography>

          <Box sx={{ mt: 2 }}>
            <Typography fontWeight={600}>Category signals (sample)</Typography>
            <Typography color="text.secondary">
              • Beverages: —% mentioning emerging concepts
            </Typography>
            <Typography color="text.secondary">
              • Dairy: —% mentioning emerging concepts
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Stack>
  );
};

export default Result;
