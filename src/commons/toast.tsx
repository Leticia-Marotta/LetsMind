"use client";
import { Snackbar, Alert } from "@mui/material";
import { useContext } from "react";
import { AppContext } from "../contexts/AppContext";

export type TTypes = "error" | "warning" | "success" | "info";

interface ToastProps {
  text: string;
  type?: TTypes;
  autoHideDuration?: number;
}

const Toast = ({
  text,
  type = "error",
  autoHideDuration = 3000,
}: ToastProps) => {
  const { showToast, setShowToast } = useContext(AppContext);
  return (
    <Snackbar
      open={showToast}
      autoHideDuration={autoHideDuration}
      onClose={() => {
        setShowToast(false);
      }}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "center",
      }}
    >
      <Alert
        onClose={() => {
          setShowToast(false);
        }}
        severity={type}
        variant="filled"
        sx={{
          width: "100%",
          borderRadius: "10px",
          fontWeight: 500,
          boxShadow: "0px 4px 12px rgba(0,0,0,0.15)",
        }}
      >
        {text}
      </Alert>
    </Snackbar>
  );
};

export default Toast;
