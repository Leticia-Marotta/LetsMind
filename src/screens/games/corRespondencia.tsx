"use client";

import React, { useContext, useEffect, useState } from "react";
import { Box, Button, Typography, IconButton } from "@mui/material";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";

import { AppContext } from "@/src/contexts/AppContext";
import Header from "@/src/commons/header";
import InstructionCard from "@/src/commons/instructionCard";

// import Toast from "@commons/Toast";
// import ModalInfoJogos from "@commons/modals/ModalInfoJogo";
import ModalFimJogos from "@/src/modais/FimJogoModal";
import { COMMON_STYLES } from "@/src/utils/styles";

type ColorType = "black" | "yellow" | "red" | "blue";

interface RoundItem {
  left: ColorType;
  word: ColorType;
  color: ColorType;
  isMatch: boolean;
}

const COLORS: ColorType[] = ["black", "yellow", "red", "blue"];

const LEVEL_SIZES: Record<string, number> = {
  facil: 4,
  medio: 6,
  dificil: 8,
};

const COLOR_NAMES: Record<ColorType, string> = {
  black: "PRETO",
  yellow: "AMARELO",
  red: "VERMELHO",
  blue: "AZUL",
};

const getRandom = (): ColorType =>
  COLORS[Math.floor(Math.random() * COLORS.length)];

const CorRespondencia = () => {
  const { nivel, setNivel, selectedJogo } = useContext(AppContext);

  const [round, setRound] = useState<RoundItem[]>([]);
  const [index, setIndex] = useState(0);

  const [showAlert, setShowAlert] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [openFinishModal, setOpenFinishModal] = useState(false);

  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [errors, setErrors] = useState(0);

  const generateRound = (level: string) => {
    const size = LEVEL_SIZES[level] ?? LEVEL_SIZES.facil;

    const newRound: RoundItem[] = Array.from({ length: size }, () => {
      const left = getRandom();
      const word = getRandom();
      const color = getRandom();

      return {
        left,
        word,
        color,
        isMatch: left === color,
      };
    });

    setRound(newRound);
    setIndex(0);
  };

  useEffect(() => {
    generateRound(nivel);
  }, [nivel]);

  const current = round[index];

  const handleAnswer = (answer: boolean) => {
    if (!current) return;

    if (answer !== current.isMatch) {
      setShowAlert(true);
      setErrors((prev) => prev + 1);
    }

    if (index < round.length - 1) {
      setIndex((prev) => prev + 1);
      return;
    }

    if (nivel === "facil") {
      setOpenModal(true);
      setNivel("medio");
    } else if (nivel === "medio") {
      setOpenModal(true);
      setNivel("dificil");
    } else {
      setEndDate(new Date());
      setOpenFinishModal(true);
    }
  };

  const handleRestart = () => {
    generateRound(nivel);
    setErrors(0);
    setStartDate(new Date());
    setEndDate(new Date());
    setShowAlert(false);
    setOpenModal(false);
    setOpenFinishModal(false);
  };

  if (!current) return null;

  return (
    <Box sx={style.page}>
      <Header nivel={nivel} selectedJogo={selectedJogo} />

      <InstructionCard text={selectedJogo.descricao} />

      <Box sx={COMMON_STYLES.gameCard}>
        <Box sx={COMMON_STYLES.gameHeader}>
          <Typography sx={COMMON_STYLES.gameTitle}>Cor-respondência</Typography>

          <Button
            onClick={handleRestart}
            startIcon={<RestartAltRoundedIcon />}
            sx={COMMON_STYLES.restartButton}
          >
            Reiniciar
          </Button>
        </Box>

        {/* ÁREA DO JOGO */}
        <Box sx={style.gameArea}>
          <Typography sx={style.question}>
            As duas informações correspondem?
          </Typography>

          <Box sx={style.itemsContainer}>
            {/* PALAVRA DA ESQUERDA */}
            <Box sx={style.itemBox}>
              {/* <Typography sx={style.itemLabel}>
                NOME DA COR
              </Typography> */}

              <Typography sx={style.leftWord}>
                {COLOR_NAMES[current.left]}
              </Typography>
            </Box>

            {/* PALAVRA DA DIREITA */}
            <Box sx={style.itemBox}>
              {/* <Typography sx={style.itemLabel}>
                PALAVRA COLORIDA
              </Typography> */}

              <Typography
                sx={{
                  ...style.rightWord,
                  color: current.color,
                }}
              >
                {COLOR_NAMES[current.word]}
              </Typography>
            </Box>
          </Box>

          {/* BOTÕES DE RESPOSTA */}
          <Typography sx={style.answerLabel}>Escolha sua resposta:</Typography>

          <Box sx={style.buttonsContainer}>
            <Button
              variant="contained"
              onClick={() => handleAnswer(true)}
              sx={style.correctButton}
            >
              Correto
            </Button>

            <Button
              variant="contained"
              onClick={() => handleAnswer(false)}
              sx={style.wrongButton}
            >
              Errado
            </Button>
          </Box>
        </Box>

        {/* PROGRESSO */}
        <Box sx={style.progressContainer}>
          <Typography sx={style.progressText}>
            Item {index + 1} de {round.length}
          </Typography>

          <Box sx={style.progressBackground}>
            <Box
              sx={{
                ...style.progressBar,
                width: `${((index + 1) / round.length) * 100}%`,
              }}
            />
          </Box>
        </Box>
      </Box>

      <ModalFimJogos
        isOpen={openFinishModal}
        onClose={() => setOpenFinishModal(false)}
        endTime={endDate}
        startTime={startDate}
        erros={errors}
        dicaFonetica={0}
        dicaSemantica={0}
      />
    </Box>
  );
};

const style = {
  page: {
    minHeight: "100vh",
    width: "100%",
    backgroundColor: "#F3EEFA",
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    padding: {
      xs: "16px",
      sm: "24px",
      md: "32px",
    },
    gap: 3,
    boxSizing: "border-box" as const,
  },

  subtitle: {
    color: "#777",
    fontSize: "0.9rem",
    mt: 0.5,
  },

  restartButton: {
    color: "#cb6ce6",
    border: "1px solid #cb6ce6",
    borderRadius: "8px",
    flexShrink: 0,
  },

  progressContainer: {
    display: "flex",
    flexDirection: "column" as const,
    gap: 1,
  },

  progressText: {
    color: "#777",
    fontSize: "0.85rem",
    fontWeight: 600,
  },

  progressBackground: {
    width: "100%",
    height: 8,
    backgroundColor: "#EEE5F5",
    borderRadius: 10,
    overflow: "hidden",
  },

  progressBar: {
    height: "100%",
    backgroundColor: "#cb6ce6",
    borderRadius: 10,
    transition: "width 0.3s ease",
  },

  gameArea: {
    backgroundColor: "#FCFAFE",
    border: "1px solid #EEE5F5",
    borderRadius: "12px",
    padding: {
      xs: "24px 14px",
      sm: "36px 24px",
    },
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    gap: 3,
  },

  question: {
    color: "#555",
    fontSize: {
      xs: "1rem",
      sm: "1.15rem",
    },
    fontWeight: 600,
    textAlign: "center" as const,
  },

  itemsContainer: {
    width: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "stretch",
    gap: {
      xs: 1.5,
      sm: 4,
    },
  },

  itemBox: {
    flex: 1,
    minWidth: 0,
    minHeight: {
      xs: 140,
      sm: 190,
    },
    backgroundColor: "#FFFFFF",
    border: "1px solid #E5D9EE",
    borderRadius: "12px",
    display: "flex",
    flexDirection: "column" as const,
    justifyContent: "center",
    alignItems: "center",
    gap: 2,
    padding: {
      xs: "12px 6px",
      sm: "20px",
    },
  },

  itemLabel: {
    color: "#999",
    fontSize: {
      xs: "0.62rem",
      sm: "0.8rem",
    },
    fontWeight: 700,
    letterSpacing: 0.5,
    textAlign: "center" as const,
  },

  leftWord: {
    color: "#222",
    fontSize: {
      xs: "1.2rem",
      sm: "2rem",
    },
    fontWeight: 800,
    textAlign: "center" as const,
    overflowWrap: "anywhere" as const,
  },

  rightWord: {
    fontSize: {
      xs: "1.2rem",
      sm: "2rem",
    },
    fontWeight: 800,
    textAlign: "center" as const,
    overflowWrap: "anywhere" as const,
  },

  answerLabel: {
    color: "#555",
    fontWeight: 600,
    fontSize: "0.95rem",
  },

  buttonsContainer: {
    display: "flex",
    justifyContent: "center",
    gap: 2,
    width: "100%",
    flexWrap: "wrap" as const,
  },

  correctButton: {
    minWidth: 130,
    backgroundColor: "#9dd5f1",
    color: "#24485B",
    fontWeight: 700,
    borderRadius: "8px",
    textTransform: "none" as const,
    "&:hover": {
      backgroundColor: "#82c6e9",
    },
  },

  wrongButton: {
    minWidth: 130,
    backgroundColor: "#cb6ce6",
    color: "#FFFFFF",
    fontWeight: 700,
    borderRadius: "8px",
    textTransform: "none" as const,
    "&:hover": {
      backgroundColor: "#b957d4",
    },
  },

  footer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap" as const,
    gap: 1,
  },

  footerText: {
    color: "#888",
    fontSize: "0.8rem",
  },

  errorsText: {
    color: "#888",
    fontSize: "0.85rem",
    fontWeight: 600,
  },
};

export default CorRespondencia;
