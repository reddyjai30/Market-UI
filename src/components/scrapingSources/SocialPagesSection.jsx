import { useCallback, useMemo, useState } from "react";
import {
  Card,
  Typography,
  Stack,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TableContainer,
  Paper,
  IconButton,
  Pagination,
  Switch,
  CircularProgress,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/DeleteOutline";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import SocialPageFilters from "./SocialPageFilters";
import { getDisplayUrl } from "../../utils/platformUtils";
import { PLATFORMS } from "../../utils/const";
import { PLATFORM_ICONS } from "../../utils/platformIcons";

import {
  useAddSocialPageMutation,
  useUpdateSocialPageMutation,
  useDeleteSocialPageMutation,
} from "../../services/socialPagesApi";
import usePlatforms from "../../hooks/usePlatforms";

const ROWS_PER_PAGE = 10;

const SocialPagesSection = ({ data, platforms, isError, isLoading }) => {
  const { platformMap } = usePlatforms();
  const [input, setInput] = useState("");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
    platforms: Object.keys(PLATFORMS),
  });

  const [addPage] = useAddSocialPageMutation();
  const [updatePage] = useUpdateSocialPageMutation();
  const [deletePage] = useDeleteSocialPageMutation();

  const handleAddPage = () => {
    if (!input.trim()) return;
    addPage({ url: input.trim() });
    setInput("");
  };

  const handleFilterChange = useCallback((values) => {
    setFilters(values);
    setPage(1);
  }, []);

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesSearch = item.url.toLowerCase().includes(filters.search.toLowerCase());
      const matchesPlatform = filters.platforms.includes(item.platform);
      const matchesStatus = filters.status === "all" || item.enabled === filters.status;
      return matchesSearch && matchesPlatform && matchesStatus;
    });
  }, [data, filters]);

  const paginatedData = filteredData.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE
  );

  return (
    <Card sx={{ flex: 1, p: 3, minHeight: 500 }}>
      <Typography variant="h6">Source Pages</Typography>
      <Typography variant="body2" color="text.secondary">
        Pages and feeds that are scraped directly for content.
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Collected content is later matched against your keywords to generate insights.
      </Typography>

      <Stack direction="row" spacing={2} my={2}>
        <TextField
          fullWidth
          placeholder="Page URL"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          size="small"
        />
        <Button variant="contained" onClick={handleAddPage}>
          ADD
        </Button>
      </Stack>

      <SocialPageFilters onChange={handleFilterChange} />

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Source</TableCell>
              <TableCell>Added On</TableCell>
              <TableCell>Enabled</TableCell>
              <TableCell align="right">Actions</TableCell>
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
                  No social pages found
                </TableCell>
              </TableRow>
            )}

            {!isLoading && !isError &&
              paginatedData.map((row) => {
                const platformConfig = platformMap[row.platform] || PLATFORMS["default"];
                const Icon = PLATFORM_ICONS[platformConfig.type];

                return (
                  <TableRow key={row._id}>
                    <TableCell sx={{ maxWidth: 250, minWidth: 200 }} title={row.url}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Icon fontSize="small" sx={{ color: platformConfig.color }} />
                        <Typography
                          variant="body2"
                          sx={{
                            maxWidth: 250,
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          <a href={row.url} target="_blank" rel="noopener noreferrer">
                            {getDisplayUrl(row.url, row.platform)}
                          </a>
                        </Typography>
                      </Stack>
                    </TableCell>

                    <TableCell>{new Date(row.createdAt).toLocaleDateString()}</TableCell>

                    <TableCell>
                      <Switch
                        checked={row.enabled}
                        onChange={() => updatePage({ id: row._id, enabled: !row.enabled })}
                      />
                    </TableCell>

                    <TableCell align="right">
                      <IconButton onClick={() => navigator.clipboard.writeText(row.url)} size="small">
                        <ContentCopyIcon />
                      </IconButton>
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => deletePage(row._id)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}

            {!isLoading && isError && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ color: "error.main" }}>
                  Failed to load social pages
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Stack mt={2} alignItems="flex-end">
        <Pagination
          count={Math.ceil(filteredData.length / ROWS_PER_PAGE)}
          page={page}
          onChange={(_, value) => setPage(value)}
          size="small"
        />
      </Stack>
    </Card>
  );
};

export default SocialPagesSection;
