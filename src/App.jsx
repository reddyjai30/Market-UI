import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/layout/Layout";
import IdeaInput from "./pages/IdeaInput";
import JobHistory from "./pages/JobHistory";
import JobProgress from "./pages/JobProgress";
import JobResults from "./pages/JobResults";
import Settings from "./pages/Settings";

const App = () => {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<IdeaInput />} />
        <Route path="history" element={<JobHistory />} />
        <Route path="jobs/:jobId/progress" element={<JobProgress />} />
        <Route path="jobs/:jobId/results" element={<JobResults />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

export default App;
