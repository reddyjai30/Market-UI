import React from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  LinearProgress,
  MenuItem,
  Pagination,
  Select,
  Stack,
  Typography,
} from "@mui/material";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import LaunchRoundedIcon from "@mui/icons-material/LaunchRounded";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { useNavigate } from "react-router-dom";
import { useGetJobHistoryQuery } from "../services/marketApi";

const STATUS_COLOR = {
  completed: "success",
  partial: "warning",
  failed: "error",
  running: "primary",
  queued: "default",
};

const STATUS_OPTIONS = [
  { label: "All statuses", value: "" },
  { label: "Queued", value: "queued" },
  { label: "Running", value: "running" },
  { label: "Completed", value: "completed" },
  { label: "Partial", value: "partial" },
  { label: "Failed", value: "failed" },
];

const formatDateTime = (value) => {
  if (!value) return "n/a";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "n/a";
  return date.toLocaleString();
};

const getOpenPath = (job) => {
  if (job?.status === "completed" || job?.status === "partial") {
    return `/jobs/${job.job_id}/results`;
  }
  return `/jobs/${job.job_id}/progress`;
};

const JobHistory = () => {
  const navigate = useNavigate();
  const [status, setStatus] = React.useState("");
  const [page, setPage] = React.useState(1);
  const pageSize = 12;

  const { data, isLoading, isError, error, refetch, isFetching } = useGetJobHistoryQuery(
    {
      page,
      page_size: pageSize,
      status,
    },
    {
      pollingInterval: 15000,
    }
  );

  const items = data?.items || [];
  const meta = data?.meta;
  const pageCount = Math.max(1, Math.ceil((meta?.total || 0) / (meta?.page_size || pageSize)));

  const handleStatusChange = (event) => {
    setStatus(event.target.value);
    setPage(1);
  };

  if (isLoading) {
    return (
      <Box display="flex" alignItems="center" justifyContent="center" minHeight={360}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    return (
      <Alert severity="error">
        Failed to load job history: {error?.data?.detail || "Unknown error"}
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
            "radial-gradient(circle at 80% 20%, rgba(12,159,140,0.16), transparent 35%), linear-gradient(120deg, #f7fcff 0%, #fff8ef 100%)",
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            spacing={2}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
          >
            <Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <HistoryRoundedIcon color="primary" />
                <Typography variant="h5" fontWeight={800}>
                  Historical Jobs
                </Typography>
              </Stack>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                Review previous analyses, reopen results, and track running jobs from one place.
              </Typography>
            </Box>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <FormControl size="small" sx={{ minWidth: 180 }}>
                <InputLabel id="job-history-status">Status</InputLabel>
                <Select
                  labelId="job-history-status"
                  label="Status"
                  value={status}
                  onChange={handleStatusChange}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <MenuItem key={option.value || "all"} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Button variant="outlined" onClick={() => refetch()} disabled={isFetching}>
                Refresh
              </Button>
              <Button
                variant="contained"
                startIcon={<AddRoundedIcon />}
                onClick={() => navigate("/")}
              >
                New Analysis
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {!items.length ? (
        <Alert severity="info">
          No jobs found for the current filter. Run a new analysis or clear the status filter.
        </Alert>
      ) : null}

      <Stack spacing={2}>
        {items.map((job) => {
          const summary = job.summary || {};
          const sourceLabels = [];
          if (job.sources?.ecommerce) sourceLabels.push("E-commerce");
          if (job.sources?.social) sourceLabels.push("Social");

          return (
            <Card key={job.job_id} sx={{ borderRadius: 3, border: "1px solid rgba(10,41,82,0.08)" }}>
              <CardContent>
                <Stack
                  direction={{ xs: "column", lg: "row" }}
                  spacing={2}
                  justifyContent="space-between"
                  alignItems={{ xs: "flex-start", lg: "center" }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="h6" fontWeight={700}>
                      {job.product_idea || "Untitled analysis"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
                      Job ID: {job.job_id}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                      Created: {formatDateTime(job.created_at)}
                      {"  •  "}
                      Finished: {formatDateTime(job.finished_at)}
                    </Typography>
                  </Box>
                  <Stack direction={{ xs: "column", sm: "row" }} spacing={1} alignItems={{ xs: "stretch", sm: "center" }}>
                    <Chip
                      color={STATUS_COLOR[job.status] || "default"}
                      label={`Status: ${job.status}`}
                    />
                    {job.partial_failures?.length ? (
                      <Chip color="warning" variant="outlined" label={`${job.partial_failures.length} issue(s)`} />
                    ) : null}
                    <Button
                      variant="contained"
                      endIcon={<LaunchRoundedIcon />}
                      onClick={() => navigate(getOpenPath(job))}
                    >
                      {job.status === "completed" || job.status === "partial" ? "Open Results" : "Open Progress"}
                    </Button>
                  </Stack>
                </Stack>

                {job.status === "running" || job.status === "queued" ? (
                  <Box sx={{ mt: 2 }}>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.75 }}>
                      <Typography variant="caption" color="text.secondary">
                        {job.current_stage || "Waiting to start"}
                      </Typography>
                      <Typography variant="caption" fontWeight={700}>
                        {job.progress_pct || 0}%
                      </Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={Math.max(0, Math.min(100, job.progress_pct || 0))}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                  </Box>
                ) : null}

                <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: "wrap", rowGap: 1 }}>
                  {sourceLabels.map((label) => (
                    <Chip key={label} size="small" variant="outlined" label={label} />
                  ))}
                  {job.category ? <Chip size="small" label={`Category: ${job.category}`} /> : null}
                  {job.region ? <Chip size="small" label={`Region: ${job.region}`} /> : null}
                  {summary.queries !== undefined ? <Chip size="small" label={`Queries: ${summary.queries}`} /> : null}
                  {summary.discovered_urls !== undefined ? (
                    <Chip size="small" label={`URLs: ${summary.discovered_urls}`} />
                  ) : null}
                  {summary.competitors !== undefined ? (
                    <Chip size="small" label={`Competitors: ${summary.competitors}`} />
                  ) : null}
                  {summary.social_items !== undefined ? (
                    <Chip size="small" label={`Social: ${summary.social_items}`} />
                  ) : null}
                </Stack>

                {job.keywords?.length ? (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>
                    Keywords: {job.keywords.join(", ")}
                  </Typography>
                ) : null}
              </CardContent>
            </Card>
          );
        })}
      </Stack>

      {meta?.total > pageSize ? (
        <Box display="flex" justifyContent="center">
          <Pagination
            color="primary"
            page={page}
            count={pageCount}
            onChange={(_, value) => setPage(value)}
          />
        </Box>
      ) : null}
    </Stack>
  );
};

export default JobHistory;
