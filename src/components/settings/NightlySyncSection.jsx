import React from "react";
import {
  Card,
  Stack,
  Typography,
  Switch,
  Box,
  Button,
  Chip,
  Divider,
  Skeleton,
  Alert,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import ScheduleIcon from "@mui/icons-material/Schedule";

import {
  useGetScraperInfoQuery,
  useUpdateNightlyScrapingMutation,
  useRunScraperMutation,
  useGetStatusQuery,
} from "../../services/scraperApi";

const formatDateTime = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString();
};

const chipForState = (state = "idle") => {
  const s = String(state).toLowerCase();

  if (s === "running") return { label: "Running", color: "info", variant: "filled" };
  if (s === "failed") return { label: "Failed", color: "error", variant: "filled" };
  if (s === "done") return { label: "Done", color: "success", variant: "filled" };

  return { label: "Idle", color: "default", variant: "outlined" };
};

const NightlySyncSection = () => {
  const { data: status, isLoading: statusLoading, refetch } = useGetStatusQuery(undefined, {
    pollingInterval: 2000,
  });

  const { data, isLoading, isError, error } = useGetScraperInfoQuery();
  const [updateNightlyScraping] = useUpdateNightlyScrapingMutation();
  const [runScraper] = useRunScraperMutation();

  const enabled = Boolean(data?.enabled);
  const nightlyScraping = Boolean(data?.nightlyScraping);
  const state = status?.state || data?.state || "idle";
  const lastScrapeAt = data?.lastScrapeAt;

  const canRunNow = enabled && String(state).toLowerCase() !== "running";
  const chip = chipForState(state);

  const onToggleNightly = (checked) => updateNightlyScraping(checked);
  const onRunNow = () => runScraper({});

  return (
    <Card sx={{ p: 3, borderRadius: 2, flex: 1 }}>
      <Stack spacing={2}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2}>
          <Box>
            <Typography fontWeight={700}>Scraping Control</Typography>
            <Typography variant="caption" color="text.secondary">
              Nightly automation + manual run
            </Typography>
          </Box>

          {isLoading ? (
            <Skeleton width={90} height={28} />
          ) : (
            <Chip label={chip.label} color={chip.color} variant={chip.variant} size="small" />
          )}
        </Stack>

        <Divider />

        {isError && (
          <Alert
            severity="error"
            variant="outlined"
            action={
              <Button size="small" onClick={refetch}>
                Retry
              </Button>
            }
          >
            {error?.data?.error || error?.message || "Failed to load scraping info."}
          </Alert>
        )}

        {isLoading ? (
          <Stack spacing={1.5}>
            <Skeleton width="60%" height={18} />
            <Skeleton width="40%" height={18} />
            <Skeleton height={56} />
            <Skeleton width={180} height={36} />
          </Stack>
        ) : (
          <>
            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Box>
                <Typography variant="subtitle2">Nightly scraping</Typography>
                <Typography variant="caption" color="text.secondary">
                  Runs once per day automatically
                </Typography>
              </Box>

              <Switch
                checked={nightlyScraping}
                onChange={(e) => onToggleNightly(e.target.checked)}
              />
            </Stack>

            <Box
              sx={{
                p: 2,
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 2,
              }}
            >
              <Stack spacing={1}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <ScheduleIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    Scheduled daily at <strong>2:00 AM</strong>
                  </Typography>
                </Stack>

                <Typography variant="body2" color="text.secondary">
                  Last run: <strong>{formatDateTime(lastScrapeAt)}</strong>
                </Typography>

                <Typography variant="caption" color="text.secondary">
                  Global scraping: <strong>{enabled ? "enabled" : "disabled"}</strong>
                </Typography>
              </Stack>
            </Box>

            <Button
              variant="contained"
              startIcon={<PlayArrowIcon />}
              onClick={onRunNow}
              disabled={!canRunNow}
              sx={{ alignSelf: "flex-start" }}
            >
              Run Scraping Now
            </Button>
          </>
        )}
      </Stack>
    </Card>
  );
};

export default NightlySyncSection;
