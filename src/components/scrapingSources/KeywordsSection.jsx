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
import KeywordFilters from "./KeywordFilters";
import {
  useAddKeywordMutation,
  useUpdateKeywordMutation,
  useDeleteKeywordMutation,
} from "../../services/keywordsApi";

const ROWS_PER_PAGE = 10;

const KeywordsSection = ({ data, isError, isLoading }) => {
  const [input, setInput] = useState("");
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: "",
    status: "all",
  });

  const [addKeyword] = useAddKeywordMutation();
  const [updateKeyword] = useUpdateKeywordMutation();
  const [deleteKeyword] = useDeleteKeywordMutation();

  const handleAddKeyword = () => {
    if (!input.trim()) return;
    addKeyword({ keyword: input.trim() });
    setInput("");
  };

  const handleFilterChange = useCallback((values) => {
    setFilters(values);
    setPage(1);
  }, []);

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const matchesSearch = item.keyword.toLowerCase().includes(filters.search.toLowerCase());
      const matchesStatus = filters.status === "all" || item.enabled === filters.status;
      return matchesSearch && matchesStatus;
    });
  }, [data, filters]);

  const paginatedData = filteredData.slice(
    (page - 1) * ROWS_PER_PAGE,
    page * ROWS_PER_PAGE
  );

  return (
    <Card sx={{ flex: 1, p: 3, minHeight: 500 }}>
      <Typography variant="h6">Keywords</Typography>
      <Typography variant="body2" color="text.secondary">
        Used to actively search for and collect relevant content across platforms.
      </Typography>
      <Typography variant="caption" color="text.secondary">
        These keywords drive search queries (e.g., Reddit, RSS feeds) used in scraping.
      </Typography>

      <Stack direction="row" spacing={2} my={2}>
        <TextField
          fullWidth
          placeholder="Keyword"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          size="small"
        />
        <Button variant="contained" onClick={handleAddKeyword}>
          ADD
        </Button>
      </Stack>

      <KeywordFilters onChange={handleFilterChange} />

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Keyword</TableCell>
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
                  No keywords found
                </TableCell>
              </TableRow>
            )}

            {!isLoading && !isError &&
              paginatedData.map((row) => (
                <TableRow key={row._id}>
                  <TableCell>{row.keyword}</TableCell>
                  <TableCell>{new Date(row.createdAt).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Switch
                      checked={row.enabled}
                      onChange={() => updateKeyword({ id: row._id, enabled: !row.enabled })}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <IconButton size="small" color="error" onClick={() => deleteKeyword(row._id)}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}

            {!isLoading && isError && (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ color: "error.main" }}>
                  Failed to load keywords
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

export default KeywordsSection;
