import React, { useEffect, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Stack,
  TextField,
  Checkbox,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  ListItemText,
  OutlinedInput,
} from "@mui/material";
import { STATUS_OPTIONS } from "../../utils/const";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useGetPlatformsQuery } from "../../services/platformsApi";

const SocialPageFilters = ({ onChange }) => {
  const {
    data: platformsData = [],
    isLoading: platformsLoading,
  } = useGetPlatformsQuery();

  const platformTypes = useMemo(
    () => platformsData.map((p) => p.type),
    [platformsData]
  );

  const { control, watch, reset } = useForm({
    defaultValues: {
      search: "",
      status: "all",
      platforms: [],
    },
  });

  const search = watch("search");
  const status = watch("status");
  const platforms = watch("platforms");

  const debouncedSearch = useDebouncedValue(search, 300);

  useEffect(() => {
    if (platformTypes.length) {
      reset((prev) => ({
        ...prev,
        platforms: platformTypes,
      }));
    }
  }, [platformTypes, reset]);

  useEffect(() => {
    onChange({ search: debouncedSearch, status, platforms });
  }, [debouncedSearch, status, platforms, onChange]);

  if (platformsLoading) return null;

  return (
    <Stack spacing={2} mb={2}>
      <Stack direction="row" spacing={2}>
        {/* Search */}
        <Controller
          name="search"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              size="small"
              placeholder="Search URL"
              fullWidth
            />
          )}
        />

        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <TextField {...field} size="small" select label="Status" sx={{ minWidth: 140 }}>
              {STATUS_OPTIONS.map((s) => (
                <MenuItem key={String(s.value)} value={s.value}>
                  {s.label}
                </MenuItem>
              ))}
            </TextField>
          )}
        />

        <FormControl sx={{ width: 320 }}>
          <InputLabel id="platform-multi-label">Platforms</InputLabel>
          <Controller
            name="platforms"
            control={control}
            render={({ field }) => (
              <Select
                {...field}
                labelId="platform-multi-label"
                multiple
                size="small"
                input={<OutlinedInput label="Platforms" />}
                renderValue={(selected) => selected.join(", ")}
              >
                {platformsData.map((platform) => (
                  <MenuItem key={platform._id} value={platform.type}>
                    <Checkbox checked={field.value.includes(platform.type)} />
                    <ListItemText primary={platform.label} />
                  </MenuItem>
                ))}
              </Select>
            )}
          />
        </FormControl>
      </Stack>
    </Stack>
  );
};

export default SocialPageFilters;
