import { Box, Typography } from "@mui/material";

interface IInstructionCardProps {
  text: string;
}

const InstructionCard = ({ text }: IInstructionCardProps) => {
  return (
    <Box sx={style.instructionCard}>
      <Typography sx={style.instructionTitle}>Como jogar?</Typography>
      <Typography sx={style.instructionText}>{text}</Typography>
    </Box>
  );
};

const style = {
  instructionCard: {
    width: "100%",
    maxWidth: "900px",
    boxSizing: "border-box",
    backgroundColor: "#FFFFFF",
    border: "1px solid #D8C5E8",
    borderRadius: "12px",
    padding: {
      xs: 2,
      sm: 2.5,
    },
    marginBottom: 2.5,
    boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.08)",
  },

  instructionTitle: {
    color: "#cb6ce6",
    fontSize: "17px",
    fontWeight: 600,
    marginBottom: 0.5,
  },

  instructionText: {
    color: "#444",
    fontSize: {
      xs: "14px",
      sm: "15px",
    },
    lineHeight: 1.5,
  },
};

export default InstructionCard;
