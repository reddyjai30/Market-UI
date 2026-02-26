import { Box, Typography } from "@mui/material";
import { styled } from "@mui/material/styles";
import footerLogo from "../../assets/images/footerLogo.png";

const FooterContainer = styled(Box)(({ theme }) => ({
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  padding: `${theme.spacing(2)} ${theme.spacing(4)}`,
  fontFamily: theme.typography.fontFamily,
  backgroundColor: theme.palette.background.paper,
  borderTop: `1px solid ${theme.palette.divider}`,
}));

const FooterSection = styled(Box)(({ theme }) => ({
  display: "flex",
  gap: "20px",
  alignItems: "center",
  "& > * + *": {
    marginLeft: theme.spacing(2),
  },
}));


const FooterText = styled(Typography)(({ theme }) => ({
  color: theme.palette.text.secondary,
  fontSize: "14px",
}));

const Footerlogo = styled(Box)(() => ({
  width: "80px",
  height: "24px",
}));

const Footer = () => {
  return (
    <FooterContainer>
      <FooterText>&copy; {new Date().getFullYear()} ADM </FooterText>
      <FooterSection>
        <Footerlogo component="img" src={footerLogo} alt="ADM Logo" />
      </FooterSection>
    </FooterContainer>
  );
};

export default Footer;

