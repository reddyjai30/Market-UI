import React, { useMemo, useState } from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import FilterAltRoundedIcon from "@mui/icons-material/FilterAltRounded";
import TravelExploreRoundedIcon from "@mui/icons-material/TravelExploreRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import TimelineRoundedIcon from "@mui/icons-material/TimelineRounded";
import { useNavigate, useParams } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import Papa from "papaparse";
import {
  useGetCompetitorsQuery,
  useGetInsightsQuery,
  useGetJobStatusQuery,
  useGetSocialQuery,
  useGetSnapshotsQuery,
  useGetTrendsQuery,
} from "../services/marketApi";

const PANEL_SX = {
  borderRadius: 3,
  border: "1px solid rgba(10,41,82,0.10)",
  boxShadow: "0 16px 40px rgba(10,41,82,0.08)",
};

const exportCompetitorsCsv = (rows, jobId) => {
  const csv = Papa.unparse(
    rows.map((item) => ({
      brand: item.brand || "",
      product_name: item.product_name || "",
      price: item.price ?? "",
      currency: item.currency || "",
      pack_size: item.pack_size || "",
      claims: (item.claims || []).join("|"),
      similarity_score: item.similarity_score ?? "",
      premium_score: item.premium_score ?? "",
      extraction_confidence: item.extraction_confidence ?? "",
      evidence_url: item.evidence?.[0]?.url || "",
    }))
  );
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `competitors-${jobId}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

const CompetitorsTab = ({ jobId }) => {
  const [sortBy, setSortBy] = useState("similarity");
  const [brandFilter, setBrandFilter] = useState("");
  const [claimFilter, setClaimFilter] = useState([]);
  const [priceMin, setPriceMin] = useState("");
  const [priceMax, setPriceMax] = useState("");
  const [selectedCompetitor, setSelectedCompetitor] = useState(null);

  const { data, isLoading, isError } = useGetCompetitorsQuery({
    jobId,
    page: 1,
    page_size: 200,
    sort_by: sortBy,
  });

  const rows = data?.items || [];
  const brands = useMemo(
    () => [...new Set(rows.map((x) => x.brand).filter(Boolean))].sort(),
    [rows]
  );
  const claims = useMemo(
    () =>
      [...new Set(rows.flatMap((x) => x.claims || []).filter(Boolean))]
        .map((x) => x.trim())
        .filter(Boolean)
        .sort(),
    [rows]
  );

  const filteredRows = useMemo(() => {
    return rows.filter((item) => {
      if (brandFilter && item.brand !== brandFilter) return false;
      if (priceMin !== "" && Number(item.price || 0) < Number(priceMin)) return false;
      if (priceMax !== "" && Number(item.price || 0) > Number(priceMax)) return false;
      if (claimFilter.length) {
        const itemClaims = item.claims || [];
        if (!claimFilter.every((c) => itemClaims.includes(c))) return false;
      }
      return true;
    });
  }, [rows, brandFilter, priceMin, priceMax, claimFilter]);

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={5}>
        <CircularProgress />
      </Box>
    );
  }

  if (isError) {
    return <Alert severity="error">Failed to load competitors.</Alert>;
  }

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, lg: 3 }}>
        <Card sx={PANEL_SX}>
          <CardContent>
            <Stack direction="row" spacing={1} alignItems="center">
              <FilterAltRoundedIcon color="primary" />
              <Typography variant="h6" fontWeight={700}>
                Filters
              </Typography>
            </Stack>

            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Brand</InputLabel>
              <Select
                label="Brand"
                value={brandFilter}
                onChange={(e) => setBrandFilter(e.target.value)}
              >
                <MenuItem value="">All</MenuItem>
                {brands.map((brand) => (
                  <MenuItem key={brand} value={brand}>
                    {brand}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Price min"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
              type="number"
              fullWidth
              sx={{ mt: 2 }}
            />
            <TextField
              label="Price max"
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
              type="number"
              fullWidth
              sx={{ mt: 2 }}
            />

            <FormControl fullWidth sx={{ mt: 2 }}>
              <InputLabel>Sort by</InputLabel>
              <Select label="Sort by" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <MenuItem value="similarity">Similarity</MenuItem>
                <MenuItem value="price">Price</MenuItem>
                <MenuItem value="rating">Rating</MenuItem>
              </Select>
            </FormControl>

            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" fontWeight={700}>
              Claims
            </Typography>
            <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap" }}>
              {claims.slice(0, 20).map((claim) => {
                const selected = claimFilter.includes(claim);
                return (
                  <Chip
                    key={claim}
                    size="small"
                    label={claim}
                    color={selected ? "primary" : "default"}
                    variant={selected ? "filled" : "outlined"}
                    onClick={() =>
                      setClaimFilter((prev) =>
                        prev.includes(claim) ? prev.filter((c) => c !== claim) : [...prev, claim]
                      )
                    }
                  />
                );
              })}
            </Stack>
            <Button
              variant="text"
              sx={{ mt: 1 }}
              onClick={() => {
                setBrandFilter("");
                setClaimFilter([]);
                setPriceMin("");
                setPriceMax("");
              }}
            >
              Reset filters
            </Button>
          </CardContent>
        </Card>
      </Grid>

      <Grid size={{ xs: 12, lg: 9 }}>
        <Card sx={PANEL_SX}>
          <CardContent>
            <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={1}>
              <Typography variant="h6" fontWeight={700}>
                Competitor Results ({filteredRows.length})
              </Typography>
              <Button
                variant="outlined"
                startIcon={<DownloadRoundedIcon />}
                onClick={() => exportCompetitorsCsv(filteredRows, jobId)}
                disabled={!filteredRows.length}
              >
                Export CSV
              </Button>
            </Stack>

            <Box sx={{ mt: 2, overflowX: "auto" }}>
              <Box component="table" sx={{ width: "100%", borderCollapse: "collapse", minWidth: 860 }}>
                <Box component="thead">
                  <Box component="tr">
                    {[
                      "Brand",
                      "Product Name",
                      "Price",
                      "Pack Size",
                      "Claims",
                      "Similarity",
                      "Evidence",
                    ].map((head) => (
                      <Box
                        key={head}
                        component="th"
                        sx={{
                          textAlign: "left",
                          py: 1.2,
                          px: 1,
                          borderBottom: "1px solid",
                          borderColor: "divider",
                          fontSize: 13,
                        }}
                      >
                        {head}
                      </Box>
                    ))}
                  </Box>
                </Box>
                <Box component="tbody">
                  {filteredRows.map((item) => (
                    <Box
                      component="tr"
                      key={item.competitor_id}
                      sx={{ "&:hover": { backgroundColor: "rgba(6,101,208,0.06)", cursor: "pointer" } }}
                      onClick={() => setSelectedCompetitor(item)}
                    >
                      <Box component="td" sx={{ py: 1, px: 1, borderBottom: "1px solid", borderColor: "divider" }}>
                        {item.brand || "-"}
                      </Box>
                      <Box component="td" sx={{ py: 1, px: 1, borderBottom: "1px solid", borderColor: "divider" }}>
                        {item.product_name}
                      </Box>
                      <Box component="td" sx={{ py: 1, px: 1, borderBottom: "1px solid", borderColor: "divider" }}>
                        {item.price !== null && item.price !== undefined
                          ? `${item.currency || "$"}${item.price}`
                          : "-"}
                      </Box>
                      <Box component="td" sx={{ py: 1, px: 1, borderBottom: "1px solid", borderColor: "divider" }}>
                        {item.pack_size || "-"}
                      </Box>
                      <Box component="td" sx={{ py: 1, px: 1, borderBottom: "1px solid", borderColor: "divider" }}>
                        <Stack direction="row" spacing={0.5} sx={{ flexWrap: "wrap" }}>
                          {(item.claims || []).slice(0, 2).map((c) => (
                            <Chip key={c} label={c} size="small" />
                          ))}
                        </Stack>
                      </Box>
                      <Box component="td" sx={{ py: 1, px: 1, borderBottom: "1px solid", borderColor: "divider" }}>
                        {Number(item.similarity_score || 0).toFixed(3)}
                      </Box>
                      <Box component="td" sx={{ py: 1, px: 1, borderBottom: "1px solid", borderColor: "divider" }}>
                        {item.evidence?.[0]?.url ? (
                          <IconButton
                            size="small"
                            component="a"
                            href={item.evidence[0].url}
                            target="_blank"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <OpenInNewRoundedIcon fontSize="small" />
                          </IconButton>
                        ) : (
                          "-"
                        )}
                      </Box>
                    </Box>
                  ))}
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Drawer
        open={Boolean(selectedCompetitor)}
        anchor="right"
        onClose={() => setSelectedCompetitor(null)}
      >
        <Box sx={{ width: 420, p: 2.5 }}>
          {selectedCompetitor ? (
            <Stack spacing={2}>
              <Typography variant="h6" fontWeight={800}>
                {selectedCompetitor.product_name}
              </Typography>
              <Typography color="text.secondary">
                {selectedCompetitor.brand || "Unknown brand"}
              </Typography>
              {selectedCompetitor.image_url ? (
                <Box
                  component="img"
                  src={selectedCompetitor.image_url}
                  alt={selectedCompetitor.product_name}
                  sx={{ width: "100%", maxHeight: 220, objectFit: "cover", borderRadius: 2 }}
                />
              ) : null}
              <Typography variant="body2">
                Claims: {(selectedCompetitor.claims || []).join(", ") || "Not extracted"}
              </Typography>
              <Typography variant="body2">
                Extraction confidence:{" "}
                {Number(selectedCompetitor.extraction_confidence || 0).toFixed(3)}
              </Typography>
              <Typography variant="body2">
                Last scanned: {selectedCompetitor.last_scanned_at || "n/a"}
              </Typography>
              <Divider />
              <Typography variant="subtitle2" fontWeight={700}>
                Evidence links
              </Typography>
              <List dense>
                {(selectedCompetitor.evidence || []).slice(0, 8).map((ev, idx) => (
                  <ListItem
                    key={`${ev.url}-${idx}`}
                    secondaryAction={
                      <IconButton edge="end" component="a" href={ev.url} target="_blank">
                        <OpenInNewRoundedIcon />
                      </IconButton>
                    }
                  >
                    <ListItemText
                      primary={ev.title || ev.source || "Source"}
                      secondary={ev.url}
                      sx={{ pr: 4 }}
                    />
                  </ListItem>
                ))}
              </List>
            </Stack>
          ) : null}
        </Box>
      </Drawer>
    </Grid>
  );
};

const SocialTab = ({ jobId }) => {
  const [query, setQuery] = useState("durum wheat pasta premium");
  const [sort, setSort] = useState("most_relevant");
  const [sources, setSources] = useState([]);

  const { data, isLoading, isError } = useGetSocialQuery({
    jobId,
    query,
    sources,
    sort,
    page: 1,
    page_size: 60,
  });

  const items = data?.items || [];

  const toggleSource = (source) => {
    setSources((prev) => (prev.includes(source) ? prev.filter((s) => s !== source) : [...prev, source]));
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={5}>
        <CircularProgress />
      </Box>
    );
  }
  if (isError) {
    return <Alert severity="error">Failed to load social buzz.</Alert>;
  }

  return (
    <Stack spacing={2}>
      <Card sx={PANEL_SX}>
        <CardContent>
          <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems={{ md: "center" }}>
            <TextField
              label="Search query"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              fullWidth
            />
            <FormControl sx={{ minWidth: 200 }}>
              <InputLabel>Sort</InputLabel>
              <Select value={sort} label="Sort" onChange={(e) => setSort(e.target.value)}>
                <MenuItem value="latest">latest</MenuItem>
                <MenuItem value="most_engaged">most engaged</MenuItem>
                <MenuItem value="most_relevant">most relevant</MenuItem>
              </Select>
            </FormControl>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            {["reddit", "youtube", "x"].map((source) => {
              const selected = sources.includes(source);
              return (
                <Chip
                  key={source}
                  label={source}
                  color={selected ? "primary" : "default"}
                  variant={selected ? "filled" : "outlined"}
                  onClick={() => toggleSource(source)}
                />
              );
            })}
            {sources.length ? (
              <Button size="small" onClick={() => setSources([])}>
                clear
              </Button>
            ) : null}
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        {items.map((item) => (
          <Grid key={item.social_id} size={{ xs: 12, md: 6, xl: 4 }}>
            <Card sx={{ ...PANEL_SX, height: "100%" }}>
              <CardContent>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Avatar>{(item.source || "?")[0]?.toUpperCase()}</Avatar>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {item.source}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.created_at || "n/a"}
                    </Typography>
                  </Box>
                </Stack>
                <Typography variant="subtitle1" fontWeight={700} sx={{ mt: 1.5 }}>
                  {item.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {item.text || "No text snippet"}
                </Typography>
                {item.thumbnail_url || item.image_url ? (
                  <Box
                    component="img"
                    src={item.thumbnail_url || item.image_url}
                    alt={item.title}
                    sx={{ width: "100%", height: 150, objectFit: "cover", borderRadius: 2, mt: 2 }}
                  />
                ) : null}
                <Stack direction="row" spacing={1} sx={{ mt: 2, flexWrap: "wrap" }}>
                  <Chip size="small" label={`likes ${item.engagement?.likes || 0}`} />
                  <Chip size="small" label={`comments ${item.engagement?.comments || 0}`} />
                  <Chip size="small" label={`views ${item.engagement?.views || 0}`} />
                </Stack>
                <Button
                  sx={{ mt: 2 }}
                  size="small"
                  variant="outlined"
                  href={item.permalink}
                  target="_blank"
                  endIcon={<OpenInNewRoundedIcon />}
                >
                  Open Source
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Stack>
  );
};

const InsightsTab = ({ jobId }) => {
  const { data, isLoading, isError } = useGetInsightsQuery(jobId);

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={5}>
        <CircularProgress />
      </Box>
    );
  }
  if (isError) {
    return <Alert severity="error">Insights are not available yet for this job.</Alert>;
  }

  const points = data?.positioning_matrix || [];
  const userPoints = points.filter((x) => x.is_user_idea);
  const competitorPoints = points.filter((x) => !x.is_user_idea);

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, xl: 8 }}>
        <Card sx={PANEL_SX}>
          <CardContent>
            <Stack direction="row" spacing={1} alignItems="center">
              <InsightsRoundedIcon color="primary" />
              <Typography variant="h6" fontWeight={700}>
                Positioning Matrix
              </Typography>
            </Stack>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              X-axis: Price | Y-axis: Premium score
            </Typography>
            <Box sx={{ width: "100%", height: 360, mt: 1 }}>
              <ResponsiveContainer>
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="x_price" name="Price" type="number" />
                  <YAxis dataKey="y_premium_score" name="Premium Score" type="number" />
                  <RechartsTooltip cursor={{ strokeDasharray: "3 3" }} />
                  <Scatter name="Competitors" data={competitorPoints} fill="#2563eb" />
                  <Scatter name="Your Idea" data={userPoints} fill="#f97316" />
                  <Legend />
                </ScatterChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      </Grid>
      <Grid size={{ xs: 12, xl: 4 }}>
        <Card sx={PANEL_SX}>
          <CardContent>
            <Typography variant="h6" fontWeight={700}>
              Key Market Signals
            </Typography>
            <List dense>
              {(data?.key_market_signals || []).map((signal) => (
                <ListItem key={`${signal.name}-${signal.value}`} divider>
                  <ListItemText
                    primary={signal.name}
                    secondary={`Value: ${signal.value} | Evidence: ${signal.evidence_count}`}
                  />
                </ListItem>
              ))}
            </List>
            <Divider sx={{ my: 1 }} />
            <Typography variant="subtitle2" fontWeight={700}>
              Top Similar Competitors
            </Typography>
            <Stack spacing={0.8} sx={{ mt: 1 }}>
              {(data?.top_similar_competitors || []).map((name) => (
                <Chip key={name} label={name} />
              ))}
            </Stack>
          </CardContent>
        </Card>
      </Grid>
      <Grid size={{ xs: 12 }}>
        <Card sx={PANEL_SX}>
          <CardContent>
            <Typography variant="h6" fontWeight={700}>
              AI Summary
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {data?.ai_summary || "No AI summary was generated for this job."}
            </Typography>
            <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mt: 2 }}>
              <Box flex={1}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Gap Analysis
                </Typography>
                <List dense>
                  {(data?.gap_analysis || []).map((line, idx) => (
                    <ListItem key={`${line}-${idx}`}>
                      <ListItemText primary={line} />
                    </ListItem>
                  ))}
                </List>
              </Box>
              <Box flex={1}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Risk Notes
                </Typography>
                <List dense>
                  {(data?.risk_notes || []).map((line, idx) => (
                    <ListItem key={`${line}-${idx}`}>
                      <ListItemText primary={line} />
                    </ListItem>
                  ))}
                </List>
              </Box>
            </Stack>
            <Divider sx={{ my: 1.5 }} />
            <Typography variant="subtitle2" fontWeight={700}>
              Citations
            </Typography>
            <List dense>
              {(data?.citations || []).map((c, idx) => (
                <ListItem
                  key={`${c.url}-${idx}`}
                  secondaryAction={
                    <IconButton edge="end" href={c.url} target="_blank">
                      <OpenInNewRoundedIcon />
                    </IconButton>
                  }
                >
                  <ListItemText primary={c.title || "Source"} secondary={c.reason || c.url} />
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
};

const TrendsTab = ({ jobId }) => {
  const { data, isLoading, isError } = useGetTrendsQuery(jobId);
  const { data: snapshots } = useGetSnapshotsQuery({ jobId, page: 1, page_size: 20 });

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" py={5}>
        <CircularProgress />
      </Box>
    );
  }
  if (isError) {
    return <Alert severity="error">Trends data is not available yet for this job.</Alert>;
  }

  const keywordSeries = data?.keyword_growth?.[0]?.points || [];
  const claimSeries = (data?.claim_frequency || []).map((item) => ({
    claim: item.key,
    value: item.points?.[0]?.value || 0,
  }));

  return (
    <Stack spacing={2}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card sx={PANEL_SX}>
            <CardContent>
              <Stack direction="row" spacing={1} alignItems="center">
                <TimelineRoundedIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>
                  Keyword Growth Over Time
                </Typography>
              </Stack>
              <Box sx={{ width: "100%", height: 320, mt: 1 }}>
                <ResponsiveContainer>
                  <LineChart data={keywordSeries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <RechartsTooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#2563eb"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                      name="Social mentions"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, lg: 5 }}>
          <Card sx={PANEL_SX}>
            <CardContent>
              <Typography variant="h6" fontWeight={700}>
                Claim Frequency
              </Typography>
              <Box sx={{ width: "100%", height: 320, mt: 1 }}>
                <ResponsiveContainer>
                  <BarChart data={claimSeries}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="claim" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" />
                    <YAxis />
                    <RechartsTooltip />
                    <Bar dataKey="value" fill="#0f9f8c" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card sx={PANEL_SX}>
        <CardContent>
          <Typography variant="h6" fontWeight={700}>
            Evidence Snapshots
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Latest captured source pages from extraction stage.
          </Typography>
          <List dense sx={{ mt: 1 }}>
            {(snapshots?.items || []).slice(0, 12).map((item) => (
              <ListItem
                key={`${item.url}-${item._id}`}
                divider
                secondaryAction={
                  <Tooltip title="Open source page">
                    <IconButton edge="end" href={item.url} target="_blank">
                      <OpenInNewRoundedIcon />
                    </IconButton>
                  </Tooltip>
                }
              >
                <ListItemText primary={item.domain || "domain"} secondary={item.url} />
              </ListItem>
            ))}
          </List>
        </CardContent>
      </Card>
    </Stack>
  );
};

const JobResults = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState(0);

  const { data: status, isLoading: statusLoading, isError: statusError } = useGetJobStatusQuery(jobId);

  if (statusLoading) {
    return (
      <Box display="flex" justifyContent="center" py={5}>
        <CircularProgress />
      </Box>
    );
  }

  if (!status) {
    if (statusError) {
      return <Alert severity="error">Unable to load this job. Check job ID and backend status.</Alert>;
    }
    return <Alert severity="error">Job not found.</Alert>;
  }

  return (
    <Stack spacing={2.5}>
      <Card
        sx={{
          ...PANEL_SX,
          background:
            "radial-gradient(circle at 15% 20%, rgba(248,147,29,0.18), transparent 40%), linear-gradient(125deg, #fef8ee 0%, #f0f7ff 100%)",
        }}
      >
        <CardContent>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
            <Box>
              <Typography variant="h5" fontWeight={800}>
                Results Workspace
              </Typography>
              <Typography color="text.secondary">Job ID: {jobId}</Typography>
            </Box>
            <Stack direction="row" spacing={1}>
              <Chip label={`Status: ${status.status}`} color={status.status === "completed" ? "success" : "warning"} />
              <Button
                variant="outlined"
                startIcon={<TravelExploreRoundedIcon />}
                onClick={() => navigate(`/jobs/${jobId}/progress`)}
              >
                Back to Progress
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Card sx={PANEL_SX}>
        <Tabs
          value={tab}
          onChange={(_, v) => setTab(v)}
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{ px: 2 }}
        >
          <Tab label="Competitors" />
          <Tab label="Social Buzz" />
          <Tab label="Insights Dashboard" />
          <Tab label="Trends Timeline" />
        </Tabs>
        <Divider />
        <Box sx={{ p: 2.5 }}>
          {tab === 0 ? <CompetitorsTab jobId={jobId} /> : null}
          {tab === 1 ? <SocialTab jobId={jobId} /> : null}
          {tab === 2 ? <InsightsTab jobId={jobId} /> : null}
          {tab === 3 ? <TrendsTab jobId={jobId} /> : null}
        </Box>
      </Card>
    </Stack>
  );
};

export default JobResults;
