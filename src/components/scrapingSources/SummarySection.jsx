import { Card, Stack, Typography, Chip, Box } from "@mui/material";
import LabelIcon from "@mui/icons-material/LocalOffer";
import PublicIcon from "@mui/icons-material/Public";
import AccessTimeIcon from "@mui/icons-material/AccessTime";

const IconBox = ({ children }) => (
  <Box
    sx={{
      width: 40,
      height: 40,
      borderRadius: 1,
      backgroundColor: "#F1F5F9",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {children}
  </Box>
);

const SummarySection = ({ keywordCount, pageCount }) =>{
  return (
    <Stack direction="row" spacing={2}>
      <Card sx={{ flex: 1, p: 2 }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <IconBox>
            <LabelIcon color="primary" />
          </IconBox>

          <Stack flex={1}>
            <Typography variant="body2" color="text.secondary">
              Keywords
            </Typography>
          </Stack>

          <Typography variant="h6">{keywordCount}</Typography>
        </Stack>
      </Card>

      <Card sx={{ flex: 1, p: 2 }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <IconBox>
            <PublicIcon color="primary" />
          </IconBox>

          <Stack flex={1}>
            <Typography variant="body2" color="text.secondary">
              Source Pages
            </Typography>
          </Stack>

          <Typography variant="h6">{pageCount}</Typography>
        </Stack>
      </Card>

      <Card sx={{ flex: 1, p: 2 }}>
        <Stack direction="row" alignItems="center" spacing={2}>
          <IconBox>
            <AccessTimeIcon color="primary" />
          </IconBox>

          <Stack flex={1}>
            <Typography variant="body2" color="text.secondary">
              Last Run
            </Typography>
            <Typography variant="body2">Today, 02:00 AM</Typography>
          </Stack>

          <Chip label="Success" color="success" size="small" />
        </Stack>
      </Card>
    </Stack>
  );
}

export default SummarySection;
