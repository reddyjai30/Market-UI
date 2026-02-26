import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  FormControlLabel,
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
  });

  useEffect(() => {
    if (controls) {
      setForm({
        ecommerce_enabled: controls.ecommerce_enabled,
        social_enabled: controls.social_enabled,
        reddit_enabled: controls.reddit_enabled,
        youtube_enabled: controls.youtube_enabled,
      });
    }
  }, [controls]);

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
