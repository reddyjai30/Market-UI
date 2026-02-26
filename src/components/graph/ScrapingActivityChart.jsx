import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Box, Typography, Stack } from "@mui/material";
import { format, parseISO } from "date-fns";
import PlatformLegends from "./PlatformLegends";

const formatShortDate = (date) =>
  format(parseISO(date), "EEE dd");

const formatRangeDate = (date) =>
  format(parseISO(date), "dd MMM yyyy");

const formatCount = (value) =>
  value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value;

const ScrapingActivityChart = ({
  data,
  todayIncrease = 0,
  totalPosts = 0,
  height = 260,
  meta = { nDays: 7, from: "", to: "" },
}) => {
  const chartData = useMemo(
    () =>
      data.map((item) => ({
        ...item,
        label: formatShortDate(item.date),
      })),
    [data]
  );

  const firstDate = data[0]?.date;
  const lastDate = data[data.length - 1]?.date;
  const todayValue = data[data.length - 1]?.count ?? 0;

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between">
        <Box>
          <Typography fontWeight={600}>
            Scraping Activity
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Posts scraped in the last {meta?.nDays} days (
            {formatRangeDate(meta?.from)} – {formatRangeDate(meta?.to)})
          </Typography>
        </Box>

        {todayIncrease > 0 && (
          <Typography variant="caption" color="success.main">
            +{todayIncrease} today
          </Typography>
        )}
      </Stack>

      <Box position="relative" mt={2} height={height}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 20, right: 20, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="activityGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#1DA1F2" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#1DA1F2" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine
            />

            <YAxis
              tickLine={false}
              axisLine
              tickFormatter={formatCount}
            />

            <Tooltip
              cursor={{ stroke: "#1DA1F2", strokeDasharray: "3 3" }}
              formatter={(value) => [`${value.toLocaleString()}`, "Posts"]}
            />

            <Area
              type="monotone"
              dataKey="count"
              stroke="#1DA1F2"
              strokeWidth={2}
              fill="url(#activityGradient)"
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        </ResponsiveContainer>

        <Box
          position="absolute"
          top={16}
          right={16}
          px={1}
          py={0.5}
          bgcolor="primary.main"
          color="#fff"
          borderRadius={1}
          fontSize={12}
          fontWeight={600}
        >
          Today: {formatCount(todayValue)}
        </Box>
      </Box>

      <Box display="flex" alignItems="center" justifyContent="space-between" mt={2}>
        <PlatformLegends />
        <Typography ml="auto" fontWeight={600}>
          Total: {totalPosts.toLocaleString()}
        </Typography>
      </Box>
    </Box>
  );
};

export default ScrapingActivityChart;
