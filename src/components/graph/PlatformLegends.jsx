import React, { useMemo } from "react";
import { Stack } from "@mui/material";
import PlatformLegendItem from "./PlatformLegendItem";
import usePlatforms from "../../hooks/usePlatforms";

const PlatformLegends = () => {
  const { platforms } = usePlatforms();

  const activePlatforms = useMemo(() => {
    return platforms.filter((platform) => platform.active);
  }, [platforms]);
 
  return (
    <Stack direction="row" spacing={2} alignItems="center">
      {activePlatforms.map((platform) => (
        <PlatformLegendItem
          key={platform.type}
          icon={platform.icon}
          label={platform.label}
          color={platform.color}
        />
      ))}
    </Stack>
  );
};

export default PlatformLegends;
