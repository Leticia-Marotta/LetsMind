export const COMMON_STYLES = {
  gameCard: {
    width: "100%",
    maxWidth: "900px",
    backgroundColor: "#FFFFFF",
    border: "1px solid #D8C5E8",
    borderRadius: "16px",
    padding: {
      xs: 1.5,
      sm: 2,
      md: 2.5,
    },
    boxSizing: "border-box",
    boxShadow: "0px 5px 12px rgba(0, 0, 0, 0.12)",
  },

  gameHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 2,
    marginBottom: 1.5,
    paddingLeft: 0.5,
    paddingRight: 0.5,
  },

  gameTitle: {
    color: "#222",
    fontSize: {
      xs: "17px",
      sm: "19px",
    },
    fontWeight: 600,
  },

  restartButton: {
    color: "#cb6ce6",
    border: "1px solid #cb6ce6",
    borderRadius: "8px",
    textTransform: "none",
    fontSize: "14px",
    padding: "6px 12px",
    "&:hover": {
      backgroundColor: "#F8EEFC",
    },
  },
};
