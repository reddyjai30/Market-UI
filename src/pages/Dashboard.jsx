import React from "react";
import {
  Box,
  Stack,
  Card,
  CardContent,
} from "@mui/material";
import StatsSection from "../components/dashboard/StatsSection";
import PostByPlatformChart from "../components/graph/PostByPlatformChart";
import ScrapingActivityChart from "../components/graph/ScrapingActivityChart";
import TrendingTopicsSection from "../components/dashboard/TrendingTopicsSection";
import { useGetCategorySignalsQuery, useGetPostByPlatformQuery, useGetScrapingActivityQuery, useGetSummaryQuery, useGetTrendingTopicsQuery } from "../services/dashboardApi";
import CategorySignalsTable from "../components/dashboard/CategorySignalsTable";

const cardSx = {
  borderRadius: 2,
  height: "100%",
};

const Dashboard = () => {
  const { data: summary = {}, isLoading: summaryLoading, isError: summaryError } = useGetSummaryQuery();
  const { data: scrapingActivity = {}, isLoading: scrapingActivityLoading, isError: scrapingActivityError } = useGetScrapingActivityQuery();
  const { data: postsByPlatform, isLoading: postsByPlatformLoading, isError: postsByPlatformError } = useGetPostByPlatformQuery();
  const { data: trendingTopicsData, isLoading: trendingTopicsLoading, isError: trendingTopicsError } = useGetTrendingTopicsQuery();
  const { data: categorySignals, isLoading: categorySignalsLoading, isError: categorySignalsError } = useGetCategorySignalsQuery();
  
  return (
    <Stack spacing={3}>
      <StatsSection isLoading={summaryLoading} keywordCount={summary.keywordsCount} pageCount={summary.socialPagesCount} totalPosts={summary.totalPostsAll} lastScrape={summary.lastScrape} />

      <Stack direction="row" spacing={2} mb={2}>
        <Box flex={3}>
          <Card sx={cardSx}>
            <CardContent>
              {scrapingActivityLoading ? <div>Loading...</div> : <ScrapingActivityChart
                data={scrapingActivity?.series || []}
                todayIncrease={scrapingActivity?.todayCount || 0}
                totalPosts={scrapingActivity?.total || 0}
                meta={scrapingActivity?.meta || {}}
              />}

            </CardContent>
          </Card>
        </Box>

        <Box flex={2}>
          <Card sx={cardSx}>
            <CardContent>
             {postsByPlatformLoading ? <div>Loading...</div> :  <PostByPlatformChart data={postsByPlatform?.items || []} meta={postsByPlatform?.meta || {}} /> }
            </CardContent>
          </Card>
        </Box>
      </Stack>

      <Stack direction="row" spacing={2}>
        <Box flex={1}>
          <TrendingTopicsSection
            title="Trending Topics"
            subtitle="Most frequently mentioned topics across all sources (Last 7 Days)"
            data={trendingTopicsData}
            loading={trendingTopicsLoading}
            error={trendingTopicsError}
          />
        </Box>

        <Box flex={1}>
          <CategorySignalsTable
            data={categorySignals}
            loading={categorySignalsLoading}
            error={categorySignalsError}
          />
        </Box>
      </Stack>
    </Stack>
  );
};

export default Dashboard;
