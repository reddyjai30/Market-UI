import { useMemo } from "react";
import { useGetPlatformsQuery } from "../services/platformsApi";

const usePlatforms = () => {
  const { data = [], isLoading, isError } = useGetPlatformsQuery();

  const platforms = useMemo(() => {
    return [...data].sort((a, b) => {
      return Number(b.active) - Number(a.active);
    });
  }, [data]);

  const platformMap = useMemo(() => {
    const map = {};
    data.forEach((p) => {
      map[p.type] = p;
    });
    return map;
  }, [data]);

  return {
    platforms,
    platformMap,
    isLoading,
    isError,
  };
};
export default usePlatforms;
