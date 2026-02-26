import React from "react";
import {
  AppBar as MuiAppBar,
  Toolbar,
  Button,
  IconButton,
  Typography,
  Box,
  Avatar,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import MenuIcon from "@mui/icons-material/Menu";
import logo from "../../assets/images/logo.svg";
import AddCircleOutlineRoundedIcon from "@mui/icons-material/AddCircleOutlineRounded";
import { useLocation, useNavigate } from "react-router-dom";

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== "open",
})(({ theme, open }) => ({
  backgroundColor: theme.palette.common.white,
  color: theme.palette.text.primary,
  boxShadow: "none",
  borderBottom: `1px solid ${theme.palette.divider}`,
  transition: theme.transitions.create(["width", "margin"], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: 240,
    width: "calc(100% - 240px)",
  }),
  [theme.breakpoints.down("lg")]: {
    marginLeft: 0,
    width: "100%",
  },
}));

const Logo = styled(Box)(() => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 4
}));

const Header = ({ open, onOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <AppBar position="fixed" open={open}>
      <Toolbar>
        {!open && (
          <IconButton onClick={onOpen} edge="start">
            <MenuIcon />
          </IconButton>
        )}
        <Box display="flex" alignItems="center" justifyContent="space-between" width="100%">
          <Logo>
            {!open ? (
              <Box sx={{ minWidth: 190 }}>
                <img src={logo} height={20} alt="ADM" />
                <Typography fontWeight={600} fontSize={12}>
                  Market Intelligence
                </Typography>
              </Box>
            ) : (
              <Box sx={{ minWidth: 190 }}>
                <Typography fontWeight={700}>Evidence-Backed Product Discovery</Typography>
              </Box>
            )}
          </Logo>
          <Box display="flex" alignItems="center" gap={1.5}>
            {location.pathname !== "/" ? (
              <Button
                variant="outlined"
                startIcon={<AddCircleOutlineRoundedIcon />}
                onClick={() => navigate("/")}
              >
                New Job
              </Button>
            ) : null}
            <Avatar sx={{ marginLeft: 0.5 }}>MI</Avatar>
          </Box>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;
