import React from "react";
import { Box, Typography } from "@mui/material";
import { PLATFORM_ICONS } from "../../utils/platformIcons";
import usePlatforms from "../../hooks/usePlatforms";

const PlatformTick = ({ x, y, payload }) => {
  const { platformMap }= usePlatforms();
  const config = platformMap[payload.value];
  if (!config) return null;

  const Icon = PLATFORM_ICONS[config.icon];

  return (
    <g transform={`translate(${x},${y})`}>
      <foreignObject x={-30} y={0} width={60} height={50}>
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
        >
          <Icon fontSize="small" sx={{ color: config.color }}  />
          <Typography variant="caption" sx={{ color: config.color }}>
            {config.label}
          </Typography>
        </Box>
      </foreignObject>
    </g>
  );
};

export default PlatformTick;
