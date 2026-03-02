import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  Slider,
  Stack,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import RocketLaunchRoundedIcon from "@mui/icons-material/RocketLaunchRounded";
import { useNavigate } from "react-router-dom";
import {
  useAssistIdeaMutation,
  useCreateJobMutation,
  useGetReadyQuery,
} from "../services/marketApi";

const PRESET_CATEGORIES = [
  "apparel",
  "pasta",
  "beverages",
  "snacks",
  "dairy",
  "personal care",
];

const PRESET_REGIONS = ["US", "Canada", "UK", "EU", "India", "Global"];

const panelCardSx = {
  borderRadius: 4,
  border: "1px solid rgba(10,41,82,0.12)",
  boxShadow: "0 20px 48px rgba(10,41,82,0.10)",
  backdropFilter: "blur(4px)",
};

const IdeaInput = () => {
  const navigate = useNavigate();
  const { data: readyData } = useGetReadyQuery();

  const [productIdea, setProductIdea] = useState("");
  const [keywords, setKeywords] = useState("");
  const [category, setCategory] = useState("");
  const [region, setRegion] = useState("");
  const [priceRange, setPriceRange] = useState([2, 14]);
  const [sources, setSources] = useState({ ecommerce: true, social: true });
  const [formError, setFormError] = useState("");
  const [suggestedKeywords, setSuggestedKeywords] = useState([]);
  const [formattedIdea, setFormattedIdea] = useState("");

  const [createJob, { isLoading: isCreating }] = useCreateJobMutation();
  const [assistIdea, { isLoading: isAssisting }] = useAssistIdeaMutation();

  const parsedKeywords = useMemo(
    () =>
      keywords
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    [keywords]
  );

  useEffect(() => {
    const trimmedIdea = productIdea.trim();
    if (!trimmedIdea && !parsedKeywords.length) {
      setSuggestedKeywords([]);
      setFormattedIdea("");
      return undefined;
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const result = await assistIdea({
          product_idea: trimmedIdea,
          keywords: parsedKeywords,
        }).unwrap();
        if (cancelled) return;
        setSuggestedKeywords(result?.suggested_keywords || []);
        setFormattedIdea(result?.formatted_product_idea || trimmedIdea);
      } catch {
        if (cancelled) return;
        setSuggestedKeywords([]);
        setFormattedIdea("");
      }
    }, 550);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [assistIdea, parsedKeywords, productIdea]);

  const handleRunAnalysis = async () => {
    if (!productIdea.trim() || productIdea.trim().length < 5) {
      setFormError("Product idea must be at least 5 characters.");
      return;
    }
    if (!sources.ecommerce && !sources.social) {
      setFormError("Enable at least one source: E-commerce or Social.");
      return;
    }

    setFormError("");

    try {
      const payload = {
        product_idea: productIdea.trim(),
        keywords: parsedKeywords,
        category: category || null,
        region: region || null,
        price_min: Number(priceRange[0]),
        price_max: Number(priceRange[1]),
        sources,
      };
      const result = await createJob(payload).unwrap();
      navigate(`/jobs/${result.job_id}/progress`);
    } catch (error) {
      setFormError(error?.data?.detail || "Failed to start job. Check backend logs.");
    }
  };

  const handleAddSuggestedKeyword = (value) => {
    const next = value.trim();
    if (!next) return;
    const existing = parsedKeywords.map((item) => item.toLowerCase());
    if (existing.includes(next.toLowerCase())) return;
    setKeywords((prev) => [prev, next].filter(Boolean).join(prev.trim() ? ", " : ""));
  };

  return (
    <Stack spacing={3}>
      <Box
        sx={{
          p: 3,
          borderRadius: 4,
          background:
            "radial-gradient(circle at 20% 20%, rgba(6,101,208,0.14), transparent 42%), linear-gradient(120deg, #f5f9ff 0%, #fff5e9 100%)",
          border: "1px solid rgba(10,41,82,0.12)",
        }}
      >
        <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
          <Box>
            <Typography variant="h4" fontWeight={800} color="primary.main">
              Market Intelligence Studio
            </Typography>
            <Typography variant="body1" sx={{ mt: 1.5, maxWidth: 720 }} color="text.secondary">
              Discover real competitor products and real social discussions with evidence links. This
              flow runs async and gives structured outputs for competitors, buzz, insights, and trends.
            </Typography>
          </Box>
          <Stack alignItems={{ xs: "flex-start", md: "flex-end" }} spacing={1}>
            <Chip
              icon={<RocketLaunchRoundedIcon />}
              label={`Provider: ${readyData?.provider || "unknown"}`}
              color="primary"
              variant="outlined"
            />
            {readyData?.warnings?.length ? (
              <Chip label={`${readyData.warnings.length} startup warning(s)`} color="warning" />
            ) : (
              <Chip label="Backend ready" color="success" />
            )}
          </Stack>
        </Stack>
      </Box>

      {formError ? <Alert severity="error">{formError}</Alert> : null}

      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card sx={panelCardSx}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700}>
                Product Idea
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                Describe your concept with claims, size, and quality signals.
              </Typography>
              <TextField
                value={productIdea}
                onChange={(e) => setProductIdea(e.target.value)}
                fullWidth
                multiline
                minRows={8}
                placeholder="Describe the product you want to analyze. Example: Kettle-cooked sour cream onion chips, 150g, premium snack"
              />
              {formattedIdea && formattedIdea !== productIdea.trim() ? (
                <Button
                  size="small"
                  sx={{ mt: 1.5 }}
                  onClick={() => setProductIdea(formattedIdea)}
                >
                  Use AI rewrite
                </Button>
              ) : null}

              <Typography variant="subtitle2" fontWeight={700} sx={{ mt: 3 }}>
                Keywords (optional)
              </Typography>
              <TextField
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                fullWidth
                placeholder="comma-separated, e.g. pringles, chips, potato crisps"
                sx={{ mt: 1 }}
              />

              <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: "wrap" }}>
                {parsedKeywords.slice(0, 8).map((item) => (
                  <Chip key={item} size="small" label={item} />
                ))}
              </Stack>
              <Box sx={{ mt: 1.5 }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: "wrap" }}>
                  <Typography variant="caption" color="text.secondary">
                    AI suggestions
                  </Typography>
                  {isAssisting ? <CircularProgress size={14} /> : null}
                </Stack>
                <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: "wrap" }}>
                  {suggestedKeywords.slice(0, 8).map((item) => (
                    <Chip
                      key={item}
                      size="small"
                      label={item}
                      variant="outlined"
                      onClick={() => handleAddSuggestedKeyword(item)}
                    />
                  ))}
                </Stack>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Card sx={panelCardSx}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700}>
                Analysis Settings
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Tune scope before running the async pipeline.
              </Typography>

              <Divider sx={{ my: 2 }} />

              <TextField
                select
                label="Category"
                SelectProps={{ native: true }}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                fullWidth
                sx={{ mb: 2 }}
              >
                <option value="">Any</option>
                {PRESET_CATEGORIES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </TextField>

              <TextField
                select
                label="Region"
                SelectProps={{ native: true }}
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                fullWidth
              >
                <option value="">Any</option>
                {PRESET_REGIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </TextField>

              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Price Range: ${priceRange[0]} - ${priceRange[1]}
                </Typography>
                <Slider
                  value={priceRange}
                  min={0}
                  max={300}
                  step={1}
                  onChange={(_, nextValue) => setPriceRange(nextValue)}
                  valueLabelDisplay="auto"
                  sx={{ mt: 1.5 }}
                />
              </Box>

              <Box sx={{ mt: 2 }}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Sources
                </Typography>
                <Stack sx={{ mt: 1 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={sources.ecommerce}
                        onChange={(e) =>
                          setSources((prev) => ({ ...prev, ecommerce: e.target.checked }))
                        }
                      />
                    }
                    label="E-commerce (default ON)"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={sources.social}
                        onChange={(e) =>
                          setSources((prev) => ({ ...prev, social: e.target.checked }))
                        }
                      />
                    }
                    label="Social Buzz (optional)"
                  />
                </Stack>
              </Box>

              <Button
                variant="contained"
                size="large"
                fullWidth
                sx={{ mt: 3, py: 1.3, borderRadius: 2 }}
                startIcon={
                  isCreating ? <CircularProgress size={18} color="inherit" /> : <PlayArrowRoundedIcon />
                }
                onClick={handleRunAnalysis}
                disabled={isCreating}
              >
                {isCreating ? "Starting job..." : "Run Analysis"}
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
};

export default IdeaInput;
