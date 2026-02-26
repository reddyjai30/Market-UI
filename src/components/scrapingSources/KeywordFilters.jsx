import React, { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { Stack, TextField, MenuItem } from "@mui/material";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { STATUS_OPTIONS } from "../../utils/const";

const KeywordFilters = ({ onChange }) => {
  const { control, watch } = useForm({
    defaultValues: {
      search: "",
      status: "all",
    },
  });

  const search = watch("search");
  const status = watch("status");

  const debouncedSearch = useDebouncedValue(search, 300);

  useEffect(() => {
    onChange({ search: debouncedSearch, status });
  }, [debouncedSearch, status, onChange]);

  return (
    <Stack direction="row" spacing={2} mb={2} alignItems="center">
      <Controller
        name="search"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            size="small"
            placeholder="Search Keyword"
            fullWidth
          />
        )}
      />

      <Controller
        name="status"
        control={control}
        render={({ field }) => (
          <TextField
            {...field}
            size="small"
            select
            label="Status"
            sx={{ minWidth: 140 }}
          >
            {STATUS_OPTIONS.map((s, index) => (
              <MenuItem key={`k.${index}-${s.label}`} value={s.value}>
                {s.label}
              </MenuItem>
            ))}
          </TextField>
        )}
      />
    </Stack>
  );
};

export default KeywordFilters;
