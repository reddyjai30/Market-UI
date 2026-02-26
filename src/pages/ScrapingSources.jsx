import React from "react";
import { Stack } from "@mui/material";
import HeaderSection from "../components/scrapingSources/HeaderSection";
import SummarySection from "../components/scrapingSources/SummarySection";
import KeywordsSection from "../components/scrapingSources/KeywordsSection";
import SocialPagesSection from "../components/scrapingSources/SocialPagesSection";
import { useGetSocialPagesQuery } from "../services/socialPagesApi";
import { useGetKeywordsQuery } from "../services/keywordsApi";
import usePlatforms from "../hooks/usePlatforms";

const ScrapingSources = () => {
  const { data: pages = [], isLoading: pagesLoading, isError: pagesError } = useGetSocialPagesQuery();
  const { data: keywords = [], isLoading: keywordsLoading, isError: keywordsError } = useGetKeywordsQuery();
  const { platforms, isLoading: platformsLoading } = usePlatforms();
  return (
    <Stack spacing={3}>
      <SummarySection
        keywordCount={keywords.length}
        pageCount={pages.length}
      />
      <HeaderSection />
      <Stack direction="row" spacing={3} alignItems="stretch">
        <KeywordsSection data={keywords} isError={keywordsError} isLoading={keywordsLoading} />
        <SocialPagesSection data={pages} platforms={platforms} isError={pagesError} isLoading={pagesLoading || platformsLoading} />
      </Stack>
    </Stack>
  );
}

export default ScrapingSources;


