import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  LabelList,
} from "recharts";
import { Box, Typography } from "@mui/material";
import { PLATFORMS } from "../../utils/const";
import PlatformTick from "./PlatformTick";
import usePlatforms from "../../hooks/usePlatforms";

const PostByPlatformChart = ({ data, meta, height = 300 }) => {
  const { platformMap } = usePlatforms();
  return (
    <Box>
      <Typography fontWeight={600}>Posts by Platform
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Number of posts collected per platform (last {meta?.nDays} days)
      </Typography>

      <Box mt={2} height={height}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            barSize={36}
            margin={{ top: 30, right: 10, left: 0, bottom: 30 }}
          >
            <XAxis
              dataKey="platform"
              tickLine={false}
              axisLine
              tick={<PlatformTick />}
            />

            <YAxis
              tickLine={false}
              axisLine
              tickFormatter={(v) => v.toLocaleString()}
            />

            <Tooltip
              cursor={{ fill: "transparent" }}
              formatter={(value) => value.toLocaleString()}
              labelFormatter={(platform) =>
                platformMap[platform]?.label
              }
            />

            <Bar dataKey="count" radius={[6, 6, 0, 0]}>
              <LabelList
                dataKey="count"
                position="top"
                formatter={(v) => v.toLocaleString()}
                style={{ fontWeight: 600 }}
              />
              {data.map((entry, index) => (
                <Cell
                  key={index}
                  fill={platformMap[entry.platform]?.color}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </Box>
  );
};

export default PostByPlatformChart;
