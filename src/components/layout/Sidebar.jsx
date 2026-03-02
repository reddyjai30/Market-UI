import React from "react";
import {
  Drawer,
  Box,
  IconButton,
  Divider,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { useMediaQuery, useTheme } from "@mui/material";
import { NavLink } from "react-router-dom";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import SettingsIcon from "@mui/icons-material/Settings";
import QueryStatsRoundedIcon from "@mui/icons-material/QueryStatsRounded";
import HistoryRoundedIcon from "@mui/icons-material/HistoryRounded";
import logo from "../../assets/images/Adm.svg";

const drawerWidth = 240;

const StyledDrawer = styled(Drawer)(({ theme }) => ({
  flexShrink: 0,
  "& .MuiDrawer-paper": {
    width: drawerWidth,
    boxSizing: "border-box",
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
    display: "flex",
    flexDirection: "column",
  },
}));

const DrawerHeader = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: theme.spacing(2),
  paddingTop: theme.spacing(2),
  paddingBottom: theme.spacing(1),
  minHeight: theme.spacing(6),
}));

const DrawerFooter = styled(Box)(({ theme }) => ({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: theme.spacing(2),
  paddingTop: theme.spacing(1),
  paddingBottom: theme.spacing(1),
  minHeight: theme.spacing(6),
  borderTop: `1px solid rgba(255,255,255,0.2)`,
  marginTop: "auto",
}));

const LogoContainer = styled(Box)(() => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  gap: 4,
}));

const Logo = styled(Box)(() => ({
  display: "flex",
  alignItems: "center",
}));

const MenuIconWrapper = styled(ListItemIcon)(({ theme }) => ({
  color: theme.palette.primary.contrastText,
  minWidth: 40,
}));

const SidebarItemButton = styled(ListItemButton)(({ theme }) => ({
  margin: theme.spacing(0.5, 1),
  borderRadius: theme.shape.borderRadius,

  "&.active": {
    backgroundColor: "rgba(255,255,255,0.16)",
  },

  "&:hover": {
    backgroundColor: "rgba(255,255,255,0.24)",
  },
}));

const MENU_ITEMS = [
  {
    label: "Run Analysis",
    path: "/",
    icon: <QueryStatsRoundedIcon />,
  },
  {
    label: "Historical Jobs",
    path: "/history",
    icon: <HistoryRoundedIcon />,
  },
  {
    label: "Settings",
    path: "/settings",
    icon: <SettingsIcon />,
  }
];

const Sidebar = ({ open, onClose }) => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("lg"));

  return (
    <StyledDrawer variant={isDesktop ? "persistent" : "temporary"} anchor="left" open={open} onClose={onClose}>
      <DrawerHeader>
        <LogoContainer>
          <Logo component="img" src={logo} height={20} alt="ADM" />
          <Typography fontWeight={600} fontSize={12}>Market Intelligence</Typography>
        </LogoContainer>
        <IconButton onClick={onClose} color="inherit">
          <ChevronLeftIcon />
        </IconButton>
      </DrawerHeader>
      <Divider />
      <List>
        {MENU_ITEMS.map((item) => (
          <ListItem key={item.path} disablePadding>
            <SidebarItemButton
              component={NavLink}
              to={item.path}
              end
            >
              <MenuIconWrapper>{item.icon}</MenuIconWrapper>
              <ListItemText primary={item.label} />
            </SidebarItemButton>
          </ListItem>
        ))}
      </List>
      <DrawerFooter>
        <Typography variant="caption">© 2026 Market Intelligence</Typography>
      </DrawerFooter>
    </StyledDrawer>
  );
};

export default Sidebar;
