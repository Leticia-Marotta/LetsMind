import { ArrowBack } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import Link from "next/link";
import { IJogos } from "../interfaces/jogoInterface";
import { INiveis } from "../interfaces/niveisInterface";

interface IHeaderProps {
  selectedJogo: IJogos;
  nivel: string;
}

const Header = ({ selectedJogo, nivel }: IHeaderProps) => {
  return (
    <Box sx={style.header}>
      <Link href="/home" style={{ textDecoration: "none" }}>
        <Box sx={style.returnButton}>
          <ArrowBack sx={{ color: "#cb6ce6" }} />
          <Typography sx={style.levelText}>Voltar</Typography>
        </Box>
      </Link>

      <Typography sx={style.title}>{selectedJogo?.nome}</Typography>

      <Box sx={style.levelBadge}>
        <Typography sx={style.levelText}>Nível {nivel}</Typography>
      </Box>
    </Box>
  );
};
const style = {
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 1.5,
    flexWrap: "wrap",
    marginBottom: 2.5,
  },

  title: {
    backgroundColor: "#cb6ce6",
    color: "#FFFFFF",
    padding: "10px 30px",
    borderRadius: "8px",
    fontSize: {
      xs: "26px",
      sm: "30px",
      md: "34px",
    },
    fontWeight: 600,
    boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.12)",
  },

  returnButton: {
    display: "flex",
    gap: 1,
    backgroundColor: "#FFFFFF",
    border: "1px solid #D8C5E8",
    borderRadius: "8px",
    padding: "9px 18px",
    boxShadow: "0px 3px 8px rgba(0, 0, 0, 0.08)",
  },

  levelBadge: {
    backgroundColor: "#FFFFFF",
    border: "1px solid #D8C5E8",
    borderRadius: "8px",
    padding: "9px 18px",
    boxShadow: "0px 3px 8px rgba(0, 0, 0, 0.08)",
  },

  levelText: {
    color: "#cb6ce6",
    fontSize: {
      xs: "14px",
      sm: "16px",
    },
    fontWeight: 600,
  },
};
export default Header;
