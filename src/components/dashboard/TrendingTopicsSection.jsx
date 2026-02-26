import React, { useMemo } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Skeleton,
  Stack,
  Typography,
  alpha,
} from "@mui/material";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";

const getErrorMessage = (error) => {
  if (!error) return null;
  if (typeof error === "string") return error;
  return error?.message || "Something went wrong while loading trending topics.";
};

const Dot = ({ color }) => (
  <Box
    sx={{
      width: 10,
      height: 10,
      borderRadius: "50%",
      bgcolor: color || "text.secondary",
      boxShadow: (theme) => `0 0 0 4px ${alpha(color || theme.palette.text.secondary, 0.12)}`,
      flex: "0 0 auto",
    }}
  />
);

const TrendingTopicsSection = ({
  title = "Trending Topics",
  subtitle = "Most frequently mentioned topics across all sources (Last 7 Days)",
  data,
  loading = false,
  error = null,
  limit = 12,
}) => {
  const errorMsg = getErrorMessage(error);

  const topics = useMemo(() => {
    const items = Array.isArray(data?.items) ? data.items : [];
    return items
      .filter((x) => x?.topic)
      .slice()
      .sort((a, b) => Number(b?.count ?? 0) - Number(a?.count ?? 0))
      .slice(0, limit);
  }, [data, limit]);

  return (
    <Card sx={{ borderRadius: 3, height: "100%" }}>
      <CardContent sx={{ p: 2.5 }}>
        <Stack spacing={0.6}>
          <Typography fontWeight={800} fontSize={18}>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {subtitle}
          </Typography>
        </Stack>

        <Divider sx={{ my: 2 }} />

        {errorMsg ? (
          <Alert severity="error" variant="outlined">
            {errorMsg}
          </Alert>
        ) : loading ? (
          <Stack spacing={1}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Stack key={i} direction="row" alignItems="center" spacing={1.2}>
                <Skeleton variant="circular" width={12} height={12} />
                <Skeleton variant="rounded" width={180} height={34} />
                <Skeleton variant="rounded" width={34} height={24} sx={{ ml: "auto" }} />
              </Stack>
            ))}
          </Stack>
        ) : topics.length ? (
          <Stack spacing={1}>
            {topics.map((t, idx) => {
              const color = t?.color;
              const count = Number(t?.count ?? 0);

              return (
                <Stack
                  key={t.topic}
                  direction="row"
                  alignItems="center"
                  spacing={1.2}
                  sx={{
                    p: 1,
                    borderRadius: 2,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: (theme) => alpha(theme.palette.background.paper, 0.6),
                  }}
                >
                  <Dot color={color} />

                  <Chip
                    label={t.topic}
                    size="small"
                    sx={{
                      fontWeight: 700,
                      maxWidth: 280,
                      justifyContent: "flex-start",
                      ".MuiChip-label": { overflow: "hidden", textOverflow: "ellipsis" },
                      backgroundColor: (theme) => alpha(color || theme.palette.text.primary, 0.10),
                      border: (theme) => `1px solid ${alpha(color || theme.palette.text.primary, 0.18)}`,
                    }}
                  />

                  <Box sx={{ flex: 1 }} />

                  {idx === 0 && (
                    <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mr: 0.5 }}>
                      <EmojiEventsRoundedIcon sx={{ fontSize: 18, color: color || "warning.main" }} />
                      <Typography variant="caption" fontWeight={700} color="text.secondary">
                        Top
                      </Typography>
                    </Stack>
                  )}

                  <Box
                    sx={{
                      minWidth: 34,
                      height: 26,
                      px: 1,
                      borderRadius: 2,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 12,
                      fontWeight: 800,
                      bgcolor: (theme) => alpha(theme.palette.text.primary, 0.06),
                    }}
                  >
                    {count}
                  </Box>
                </Stack>
              );
            })}
          </Stack>
        ) : (
          <Typography variant="body2" color="text.secondary">
            No trending topics available.
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};

export default TrendingTopicsSection;
