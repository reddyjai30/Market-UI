import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControlLabel,
  Divider,
  Stack,
  Switch,
  Typography,
} from "@mui/material";
import Grid from "@mui/material/Grid2";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";
import AutorenewRoundedIcon from "@mui/icons-material/AutorenewRounded";
import { useGetReadyQuery, useGetSourceControlsQuery, useUpdateSourceControlsMutation } from "../services/marketApi";

const CARD_SX = {
  borderRadius: 3,
  border: "1px solid rgba(10,41,82,0.10)",
  boxShadow: "0 12px 36px rgba(10,41,82,0.08)",
};

const SEARCH_PROVIDER_OPTIONS = [
  {
    key: "serpapi",
    label: "SerpApi",
    helper: "Best for Google Shopping / ranked product discovery",
  },
  {
    key: "duckduckgo",
    label: "DuckDuckGo",
    helper: "Organic search fallback",
  },
  {
    key: "rapidapi",
    label: "RapidAPI",
    helper: "Extra fallback provider",
  },
];

const RETAILER_DOMAIN_OPTIONS = [
  {
    key: "amazon.com",
    label: "Amazon",
  },
  {
    key: "walmart.com",
    label: "Walmart",
  },
  {
    key: "target.com",
    label: "Target",
  },
  {
    key: "instacart.com",
    label: "Instacart",
  },
];

const Settings = () => {
  const { data: ready, isLoading: readyLoading, refetch: refetchReady } = useGetReadyQuery();
  const {
    data: controls,
    isLoading: controlsLoading,
    isError: controlsError,
    refetch: refetchControls,
  } = useGetSourceControlsQuery();
  const [updateControls, { isLoading: saving }] = useUpdateSourceControlsMutation();

  const [form, setForm] = useState({
    ecommerce_enabled: true,
    social_enabled: true,
    reddit_enabled: true,
    youtube_enabled: true,
    discovery_search_providers: ["serpapi", "duckduckgo", "rapidapi"],
    discovery_site_domains: ["amazon.com", "walmart.com", "target.com", "instacart.com"],
  });

  useEffect(() => {
    if (controls) {
      setForm({
        ecommerce_enabled: controls.ecommerce_enabled,
        social_enabled: controls.social_enabled,
        reddit_enabled: controls.reddit_enabled,
        youtube_enabled: controls.youtube_enabled,
        discovery_search_providers: controls.discovery_search_providers || [],
        discovery_site_domains: controls.discovery_site_domains || [],
      });
    }
  }, [controls]);

  const toggleListValue = (field, value, checked) => {
    setForm((prev) => {
      const current = Array.isArray(prev[field]) ? prev[field] : [];
      const next = checked
        ? current.includes(value)
          ? current
          : [...current, value]
        : current.filter((item) => item !== value);
      return { ...prev, [field]: next };
    });
  };

  const handleSave = async () => {
    await updateControls(form).unwrap();
    refetchControls();
  };

  const handleRefresh = () => {
    refetchReady();
    refetchControls();
  };

  return (
    <Stack spacing={3}>
      <Card
        sx={{
          ...CARD_SX,
          background:
            "radial-gradient(circle at 88% 22%, rgba(6,101,208,0.14), transparent 35%), linear-gradient(140deg, #f8fbff 0%, #fff7ef 100%)",
        }}
      >
        <CardContent>
          <Stack direction={{ xs: "column", md: "row" }} justifyContent="space-between" spacing={2}>
            <Box>
              <Typography variant="h5" fontWeight={800}>
                Backend Controls
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage source toggles and runtime readiness checks.
              </Typography>
            </Box>
            <Button startIcon={<AutorenewRoundedIcon />} onClick={handleRefresh} variant="outlined">
              Refresh
            </Button>
          </Stack>
        </CardContent>
      </Card>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 5 }}>
          <Card sx={CARD_SX}>
            <CardContent>
              <Typography variant="h6" fontWeight={700}>
                Source Controls
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Toggle connectors without redeploying backend services.
              </Typography>

              {controlsLoading ? (
                <Box py={4} textAlign="center">
                  <CircularProgress />
                </Box>
              ) : controlsError ? (
                <Alert severity="error" sx={{ mt: 2 }}>
                  Failed to load source controls.
                </Alert>
              ) : (
                <>
                  <Stack sx={{ mt: 2 }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={form.ecommerce_enabled}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, ecommerce_enabled: e.target.checked }))
                          }
                        />
                      }
                      label="E-commerce enabled"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={form.social_enabled}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, social_enabled: e.target.checked }))
                          }
                        />
                      }
                      label="Social enabled"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={form.reddit_enabled}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, reddit_enabled: e.target.checked }))
                          }
                        />
                      }
                      label="Reddit enabled"
                    />
                    <FormControlLabel
                      control={
                        <Switch
                          checked={form.youtube_enabled}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, youtube_enabled: e.target.checked }))
                          }
                        />
                      }
                      label="YouTube enabled"
                    />
                  </Stack>

                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" fontWeight={700}>
                    Search Providers
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    Choose which discovery engines can be used for product search.
                  </Typography>
                  <Stack sx={{ mt: 1 }}>
                    {SEARCH_PROVIDER_OPTIONS.map((option) => (
                      <FormControlLabel
                        key={option.key}
                        control={
                          <Switch
                            checked={form.discovery_search_providers.includes(option.key)}
                            onChange={(e) =>
                              toggleListValue(
                                "discovery_search_providers",
                                option.key,
                                e.target.checked
                              )
                            }
                          />
                        }
                        label={
                          <Box>
                            <Typography variant="body2">{option.label}</Typography>
                            <Typography variant="caption" color="text.secondary">
                              {option.helper}
                            </Typography>
                          </Box>
                        }
                      />
                    ))}
                  </Stack>

                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" fontWeight={700}>
                    Priority Retailer Scans
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    These retailer domains are used for extra direct catalog scans. Open-web search still runs across general product pages.
                  </Typography>
                  <Stack sx={{ mt: 1 }}>
                    {RETAILER_DOMAIN_OPTIONS.map((option) => (
                      <FormControlLabel
                        key={option.key}
                        control={
                          <Switch
                            checked={form.discovery_site_domains.includes(option.key)}
                            onChange={(e) =>
                              toggleListValue(
                                "discovery_site_domains",
                                option.key,
                                e.target.checked
                              )
                            }
                          />
                        }
                        label={option.label}
                      />
                    ))}
                  </Stack>

                  {form.ecommerce_enabled && form.discovery_search_providers.length === 0 ? (
                    <Alert severity="warning" sx={{ mt: 2 }}>
                      No search providers are selected. Only direct retailer catalog scans will run.
                    </Alert>
                  ) : null}
                </>
              )}

              <Button
                variant="contained"
                sx={{ mt: 2 }}
                startIcon={<SaveRoundedIcon />}
                onClick={handleSave}
                disabled={saving || controlsLoading}
              >
                {saving ? "Saving..." : "Save Controls"}
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 7 }}>
          <Card sx={CARD_SX}>
            <CardContent>
              <Typography variant="h6" fontWeight={700}>
                Runtime Readiness
              </Typography>
              {readyLoading ? (
                <Box py={4} textAlign="center">
                  <CircularProgress />
                </Box>
              ) : (
                <Stack spacing={1.5} sx={{ mt: 2 }}>
                  <Typography variant="body2">
                    <strong>Provider:</strong> {ready?.provider || "unknown"}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Version:</strong> {ready?.version || "unknown"}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Timestamp:</strong> {ready?.timestamp || "n/a"}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Search providers:</strong>{" "}
                    {(controls?.discovery_search_providers || []).join(", ") || "none"}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Priority retailer scans:</strong>{" "}
                    {(controls?.discovery_site_domains || []).join(", ") || "none"}
                  </Typography>
                  {ready?.warnings?.length ? (
                    <Alert severity="warning">
                      {ready.warnings.map((warning) => (
                        <Typography key={warning} variant="body2">
                          - {warning}
                        </Typography>
                      ))}
                    </Alert>
                  ) : (
                    <Alert severity="success">No startup warnings reported.</Alert>
                  )}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  );
};

export default Settings;
