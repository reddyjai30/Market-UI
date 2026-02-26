import React, { useEffect, useState } from "react";
import { Box, useMediaQuery, useTheme } from "@mui/material";
import { styled } from "@mui/material/styles";
import Header from "./Header";
import Sidebar from "./Sidebar";
import { Outlet } from "react-router-dom";

const Main = styled(Box, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  flexGrow: 1,
  padding: theme.spacing(5),
  paddingLeft: theme.spacing(3),
  paddingRight: theme.spacing(3),
  transition: theme.transitions.create("margin", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  marginTop: theme.spacing(6),
  marginLeft: open ? 240 : 0,
  [theme.breakpoints.down("lg")]: {
    marginLeft: 0,
    padding: theme.spacing(2),
    marginTop: theme.spacing(8),
  },
}));

const Layout = () => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("lg"));
  const [open, setOpen] = useState(true);

  useEffect(() => {
    setOpen(isDesktop);
  }, [isDesktop]);

  return (
    <Box display="flex" minHeight="100vh">
      <Header open={open} onOpen={() => setOpen(true)} />
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <Main open={open}>
        <Outlet />
      </Main>
    </Box>
  );
};

export default Layout;
