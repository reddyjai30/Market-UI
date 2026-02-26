import React from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import DoneAllRoundedIcon from "@mui/icons-material/DoneAllRounded";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import LoopRoundedIcon from "@mui/icons-material/LoopRounded";
import PlayCircleFilledRoundedIcon from "@mui/icons-material/PlayCircleFilledRounded";
import PendingRoundedIcon from "@mui/icons-material/PendingRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import ReplayRoundedIcon from "@mui/icons-material/ReplayRounded";
import { useNavigate, useParams } from "react-router-dom";
import { useGetJobProgressQuery, useGetJobStatusQuery, useRetryJobMutation } from "../services/marketApi";

const STAGE_LABELS = {
  query_expansion: "Query expansion",
  ecommerce_discovery: "E-commerce discovery",
  extraction_normalization: "Extraction & normalization",
  canonicalization: "Canonicalization",
  similarity_scoring: "Similarity scoring",
  insights_matrix: "Insights & matrix build",
  social_search: "Social search",
  trends_timeline: "Trends timeline",
};

const STATUS_COLOR = {
  completed: "success",
  partial: "warning",
  failed: "error",
  running: "primary",
  queued: "default",
};

const JobProgress = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const {
    data: progress,
    isLoading: progressLoading,
    isError: progressError,
    error: progressErrorData,
  } = useGetJobProgressQuery(jobId, {
    pollingInterval: 4000,
  });

  const { data: status } = useGetJobStatusQuery(jobId, {
    pollingInterval: 4000,
  });

  const [retryJob, { isLoading: retryLoading }] = useRetryJobMutation();
  const [retryError, setRetryError] = React.useState("");

  const stageItems = progress?.stages || [];
  const logs = (progress?.logs || []).slice(-18);

  const currentStatus = progress?.status || "queued";
  const isTerminal = ["completed", "partial", "failed"].includes(currentStatus);

  const handleRetry = async () => {
    try {
      setRetryError("");
      await retryJob({
        jobId,
        from_stage: null,
        only_failed_sources: true,
      }).unwrap();
    } catch (error) {
      setRetryError(error?.data?.detail || "Retry failed.");
    }
  };

  if (progressLoading) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" minHeight={360}>
        <CircularProgress />
      </Box>
    );
  }

  if (progressError) {
    return (
      <Alert severity="error">
        Failed to load job progress: {progressErrorData?.data?.detail || "Unknown error"}
      </Alert>
    );
  }

  return (
    <Stack spacing={3}>
      <Card
        sx={{
          borderRadius: 4,
          border: "1px solid rgba(10,41,82,0.12)",
          background:
            "radial-gradient(circle at 85% 20%, rgba(12,159,140,0.16), transparent 35%), linear-gradient(120deg, #f7fcff 0%, #fff8ef 100%)",
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
            <Box>
              <Typography variant="h5" fontWeight={800}>
                Job Progress
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Job ID: {jobId}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1}>
              <Chip
                color={STATUS_COLOR[currentStatus] || "default"}
                label={`Status: ${currentStatus}`}
                icon={currentStatus === "running" ? <LoopRoundedIcon /> : <InsightsRoundedIcon />}
              />
              {isTerminal ? (
                <Button
                  variant="contained"
                  onClick={() => navigate(`/jobs/${jobId}/results`)}
                  startIcon={<DoneAllRoundedIcon />}
                >
                  Open Results
                </Button>
              ) : null}
            </Stack>
          </Stack>
          <Box sx={{ mt: 2.5 }}>
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
              <Typography variant="subtitle2" fontWeight={700}>
                Overall Progress
              </Typography>
              <Typography variant="subtitle2" fontWeight={700}>
                {progress?.progress_pct || 0}%
              </Typography>
            </Stack>
            <LinearProgress
              variant="determinate"
              value={Math.max(0, Math.min(100, progress?.progress_pct || 0))}
              sx={{ height: 10, borderRadius: 5 }}
            />
          </Box>
        </CardContent>
      </Card>

      {currentStatus === "partial" ? (
        <Alert severity="warning">
          Partial completion. Some sources failed, but usable outputs are available.
        </Alert>
      ) : null}
      {currentStatus === "failed" ? (
        <Alert severity="error">Job failed at a critical stage. Retry from failed sources.</Alert>
      ) : null}
      {retryError ? <Alert severity="error">{retryError}</Alert> : null}

      <Stack direction={{ xs: "column", lg: "row" }} spacing={3} alignItems="stretch">
        <Card sx={{ borderRadius: 3, flex: 1 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={700}>
              Pipeline Stages
            </Typography>
            <List sx={{ mt: 1 }}>
              {stageItems.map((stage) => {
                const statusIcon =
                  stage.status === "done" ? (
                    <DoneAllRoundedIcon color="success" fontSize="small" />
                  ) : stage.status === "running" ? (
                    <PlayCircleFilledRoundedIcon color="primary" fontSize="small" />
                  ) : (
                    <PendingRoundedIcon color="disabled" fontSize="small" />
                  );

                return (
                  <ListItem
                    key={stage.stage}
                    divider
                    secondaryAction={<Chip size="small" label={stage.status} variant="outlined" />}
                  >
                    <ListItemText
                      primary={
                        <Stack direction="row" spacing={1} alignItems="center">
                          {statusIcon}
                          <Typography fontWeight={600}>
                            {STAGE_LABELS[stage.stage] || stage.stage}
                          </Typography>
                        </Stack>
                      }
                      secondary={`Progress marker: ${stage.progress_pct}%`}
                    />
                  </ListItem>
                );
              })}
            </List>
          </CardContent>
        </Card>

        <Card sx={{ borderRadius: 3, flex: 1 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={700}>
              Activity Logs
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 1.5 }}>
              Live activity from stage workers.
            </Typography>
            <Divider sx={{ mb: 1.5 }} />
            <List dense>
              {logs.length ? (
                logs.map((log, idx) => (
                  <ListItem key={`${log.timestamp || "t"}-${idx}`} divider>
                    <ListItemText
                      primary={
                        <Stack direction="row" spacing={1} alignItems="center">
                          {log.level === "error" ? (
                            <ErrorOutlineRoundedIcon color="error" fontSize="small" />
                          ) : null}
                          <Typography variant="body2" fontWeight={600}>
                            {log.message}
                          </Typography>
                        </Stack>
                      }
                      secondary={`${log.stage} | ${log.timestamp || "n/a"}`}
                    />
                  </ListItem>
                ))
              ) : (
                <ListItem>
                  <ListItemText primary="No activity logs yet." />
                </ListItem>
              )}
            </List>
          </CardContent>
        </Card>
      </Stack>

      {status?.partial_failures?.length ? (
        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={700}>
              Partial Failures
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Failed sources can be retried without discarding successful data.
            </Typography>
            <List sx={{ mt: 1 }}>
              {status.partial_failures.slice(0, 8).map((f, idx) => (
                <ListItem key={`${f.stage}-${idx}`} divider>
                  <ListItemText
                    primary={`${f.stage}${f.source ? ` (${f.source})` : ""}`}
                    secondary={f.error}
                  />
                </ListItem>
              ))}
            </List>
            <Button
              variant="outlined"
              startIcon={<ReplayRoundedIcon />}
              onClick={handleRetry}
              disabled={retryLoading}
            >
              {retryLoading ? "Retrying..." : "Retry Failed Sources"}
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </Stack>
  );
};

export default JobProgress;
