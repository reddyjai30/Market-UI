import React, { useCallback, useMemo, useState } from "react";
import {
  Card,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TableContainer,
  Paper,
  Switch,
  IconButton,
  Typography,
  Stack,
  CircularProgress,
  Pagination,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import { useDeletePlatformMutation, useUpdatePlatformMutation } from "../../services/platformsApi";
import { PLATFORM_ICONS } from "../../utils/platformIcons";

const ROWS_PER_PAGE = 10;

const PlatformsSection = ({ data, isError, isLoading }) => {
  const [page, setPage] = useState(1);

  const [updatePlatform] = useUpdatePlatformMutation();
  const [deletePlatform] = useDeletePlatformMutation();

  const paginatedData = data.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE
  );

  return (
    <Card sx={{ flex: 1, p: 3, minHeight: 400 }}>
      <Typography variant="h6">
        Platforms
      </Typography>
      <Typography variant="body2" color="text.secondary">
        update, or manage platforms available for scraping.
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Platforms represent social media or content sources (e.g., X, Reddit, Blog)
        where scraping is performed. Enabling/disabling a platform will include/exclude it from scraping tasks.
      </Typography>

      <TableContainer component={Paper} variant="outlined" sx={{ mt: 2 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Platform</TableCell>
              <TableCell>Active</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {isLoading && !isError && (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  <CircularProgress size={24} />
                </TableCell>
              </TableRow>
            )}

            {!isLoading && !isError && paginatedData.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No platforms found
                </TableCell>
              </TableRow>
            )}

            {!isLoading && !isError && paginatedData.map((p) => {
              const Icon = PLATFORM_ICONS[p.type];
              return (
                <TableRow key={p.type}>
                  <TableCell>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Icon fontSize="small" sx={{ color: p.color }} />
                      <Typography variant="body2">{p.label}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Switch disabled checked={p.active} onChange={() => updatePlatform({ id: p._id, active: !p.active })} />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton size="small" color="error" onClick={() => deletePlatform(p._id)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
            {!isLoading && isError && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ color: "error.main" }}>
                  Failed to load platforms
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Stack mt={2} alignItems="flex-end">
        <Pagination
          count={Math.ceil(data.length / ROWS_PER_PAGE)}
          page={page}
          onChange={(_, value) => setPage(value)}
          size="small"
        />
      </Stack>
    </Card>
  );
};

export default PlatformsSection;
