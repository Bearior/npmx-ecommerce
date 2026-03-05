"use client";

import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";

interface LoadingSpinnerProps {
  fullPage?: boolean;
}

export default function LoadingSpinner({ fullPage = false }: LoadingSpinnerProps) {
  return (
    <Box
      className={`flex items-center justify-center ${fullPage ? "min-h-[60vh]" : "py-12"}`}
    >
      <CircularProgress />
    </Box>
  );
}
