import React, { useMemo } from "react";
import {
  Alert,
  Box,
  Card,
  CardContent,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
} from "@mui/material";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";

const formatPct = (value) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0%";
  const digits = n % 1 === 0 ? 0 : 1;
  return `${n.toFixed(digits)}%`;
};

const sorters = {
  mentionSharePct: (a, b) => (Number(b?.mentionSharePct ?? 0) - Number(a?.mentionSharePct ?? 0)),
  count: (a, b) => (Number(b?.count ?? 0) - Number(a?.count ?? 0)),
  category: (a, b) => String(a?.category ?? "").localeCompare(String(b?.category ?? "")),
};

const getErrorMessage = (error) => {
  if (!error) return null;
  if (typeof error === "string") return error;
  return error?.message || "Something went wrong while loading category signals.";
};

const CategorySignalsTable = ({
  title = "Category Signal",
  subtitle = "Share of analyzed content in the selected time range",
  data,
  loading = false,
  error = null,
  includeZero = true,
  sortBy = "mentionSharePct", // "mentionSharePct" | "count" | "category"
  showAnalyzed = true,
}) => {
  // API shape: { meta, totalAnalyzed, items: [{category,count,mentionSharePct}] }
  const items = data?.items ?? [];
  const errorMsg = getErrorMessage(error);

  const rows = useMemo(() => {
    const base = includeZero ? items : items.filter((x) => (x?.count ?? 0) > 0);
    const sorter = sorters[sortBy] ?? sorters.mentionSharePct;

    return [...base].sort(sorter).map((x) => ({
      key: x?.category ?? `row-${Math.random().toString(16).slice(2)}`,
      category: x?.category ?? "Unknown",
      pct: formatPct(x?.mentionSharePct),
      count: Number(x?.count ?? 0),
    }));
  }, [items, includeZero, sortBy]);

  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={2}>
          <Box>
            <Typography fontWeight={600}>{title}</Typography>
            <Typography variant="caption" color="text.secondary">
              {subtitle}
            </Typography>
          </Box>

          {showAnalyzed && !loading && !errorMsg && typeof data?.totalAnalyzed === "number" && (
            <Typography variant="caption" color="text.secondary">
              Analyzed: {data.totalAnalyzed}
            </Typography>
          )}
        </Box>

        {errorMsg ? (
          <Box mt={2}>
            <Alert severity="error" variant="outlined">
              {errorMsg}
            </Alert>
          </Box>
        ) : (
          <TableContainer sx={{ mt: 2 }}>
            <Table size="small">
              <TableBody>
                {loading ? (
                  Array.from({ length: 4 }).map((_, i) => (
                    <TableRow
                      key={i}
                      sx={{ backgroundColor: i % 2 === 0 ? "action.hover" : "transparent" }}
                    >
                      <TableCell width={40} sx={{ color: "text.secondary" }}>
                        <Skeleton width={22} />
                      </TableCell>
                      <TableCell>
                        <Skeleton width="55%" />
                      </TableCell>
                      <TableCell align="right" width={140}>
                        <Skeleton width={70} sx={{ ml: "auto" }} />
                      </TableCell>
                    </TableRow>
                  ))
                ) : rows.length ? (
                  rows.map((row, index) => (
                    <TableRow
                      key={row.key}
                      sx={{ backgroundColor: index % 2 === 0 ? "action.hover" : "transparent" }}
                    >
                      <TableCell width={40} sx={{ color: "text.secondary" }}>
                        {String(index + 1).padStart(2, "0")}
                      </TableCell>

                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>
                          {row.category}
                        </Typography>
                        {/* Optional: show count subtly without clutter */}
                        <Typography variant="caption" color="text.secondary">
                          {row.count} posts
                        </Typography>
                      </TableCell>

                      <TableCell align="right" width={140}>
                        <Box display="flex" justifyContent="flex-end" alignItems="center" gap={0.5}>
                          <TrendingUpIcon fontSize="small" color="success" />
                          <Typography fontWeight={600} color="success.main">
                            {row.pct}
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={3}>
                      <Typography variant="body2" color="text.secondary">
                        No category signals available.
                      </Typography>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default CategorySignalsTable;
