"use client";

import { useContext, useEffect, useState } from "react";
import { TextField, Button, Typography, Box } from "@mui/material";
import AbcIcon from "@mui/icons-material/Abc";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import ArrowBack from "@mui/icons-material/ArrowBack";
import Link from "next/link";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";

import ModalFimJogos from "@/src/modais/FimJogoModal";
import { AppContext } from "@/src/contexts/AppContext";
import nomeacaoBostonJson from "../../data/nomeacaoBoston.json";
import { INomeacaoBoston } from "@/src/interfaces/nomeacaoBostonInterface";
import Header from "@/src/commons/header";
import InstructionCard from "@/src/commons/instructionCard";
import { COMMON_STYLES } from "@/src/utils/styles";

const NomeacaoBoston = () => {
  const { nivel, setNivel, selectedJogo } = useContext(AppContext);

  const [index, setIndex] = useState(0);
  const [resposta, setResposta] = useState("");
  const [showDicaSemantica, setShowDicaSemantica] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [errors, setErrors] = useState(0);
  const [openFinishModal, setOpenFinishModal] = useState(false);
  const [items, setItems] = useState<INomeacaoBoston[]>([]);
  const [numberDicaSemantica, setNumberDicaSemantica] = useState(0);
  const [numberDicaFonetica, setNumberDicaFonetica] = useState(0);

  const nomeacaoBoston = nomeacaoBostonJson as INomeacaoBoston[];

  const normalizeText = (text: string) =>
    text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();

  const shuffleArray = (array: INomeacaoBoston[]) =>
    [...array].sort(() => Math.random() - 0.5);

  const speak = () => {
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      !items[index]
    ) {
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(items[index].dicaFonetica);

    utterance.lang = "pt-BR";
    window.speechSynthesis.speak(utterance);
  };

  const validar = () => {
    if (!resposta.trim() || !items[index]) return;

    const correto =
      normalizeText(resposta) === normalizeText(items[index].palavra);

    if (correto) {
      setResposta("");
      setShowDicaSemantica(false);
      setIndex((prev) => prev + 1);
    } else {
      setErrors((prev) => prev + 1);
    }
  };

  // Inicializa o tempo do jogo
  useEffect(() => {
    setStartDate(new Date());
  }, []);

  // Carrega as figuras correspondentes ao nível atual
  useEffect(() => {
    const filtered = nomeacaoBoston.filter((item) => item.nivel === nivel);

    setItems(shuffleArray(filtered));
    setIndex(0);
    setResposta("");
    setShowDicaSemantica(false);
  }, [nivel]);

  // Verifica se todas as figuras do nível foram respondidas
  useEffect(() => {
    if (items.length === 0 || index < items.length) return;

    if (nivel === "facil") {
      setIndex(0);
      setNivel("medio");
    } else if (nivel === "medio") {
      setIndex(0);
      setNivel("dificil");
    } else if (nivel === "dificil") {
      setEndDate(new Date());
      setOpenFinishModal(true);
    }
  }, [index, items.length, nivel, setNivel]);

  // Reinicia o jogo desde o nível fácil
  const reiniciar = () => {
    setNivel("facil");

    const filtered = nomeacaoBoston.filter((item) => item.nivel === "facil");

    setItems(shuffleArray(filtered));
    setIndex(0);
    setResposta("");
    setShowDicaSemantica(false);

    setErrors(0);
    setNumberDicaSemantica(0);
    setNumberDicaFonetica(0);

    setStartDate(new Date());
    setEndDate(new Date());
    setOpenFinishModal(false);
  };

  const itemAtual = items[index];

  return (
    <Box sx={style.page}>
      <Header nivel={nivel} selectedJogo={selectedJogo} />
      <InstructionCard text={selectedJogo.descricao} />

      {/* Área do jogo */}
      <Box sx={COMMON_STYLES.gameCard}>
        <Box sx={COMMON_STYLES.gameHeader}>
          <Typography sx={COMMON_STYLES.gameTitle}>
            Qual é o nome da figura?
          </Typography>

          <Button
            onClick={reiniciar}
            startIcon={<RestartAltRoundedIcon />}
            sx={COMMON_STYLES.restartButton}
          >
            Reiniciar
          </Button>
        </Box>

        {itemAtual ? (
          <Box sx={style.gameContent}>
            {/* Imagem */}
            <Box sx={style.imageContainer}>
              <Box
                component="img"
                src={itemAtual.imagem}
                alt="Figura para nomeação"
                sx={style.image}
              />
            </Box>

            {/* Campo de resposta */}
            <Box sx={style.inputBox}>
              <Typography sx={style.question}>
                Qual o nome do objeto acima?
              </Typography>

              <Box sx={style.answerRow}>
                <TextField
                  label="Digite o nome"
                  value={resposta}
                  onChange={(e) => setResposta(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") validar();
                  }}
                  sx={style.textField}
                  size="medium"
                />

                <Button
                  variant="contained"
                  onClick={validar}
                  sx={style.buttonSend}
                >
                  Enviar
                </Button>
              </Box>
            </Box>

            {/* Dica semântica */}
            {showDicaSemantica && (
              <Box sx={style.hintCard}>
                <Typography sx={style.hintText}>
                  <strong>Dica semântica:</strong> {itemAtual.dicaSemantica}
                </Typography>
              </Box>
            )}

            {/* Botões de dicas */}
            <Box sx={style.hintsContainer}>
              <Button
                sx={style.dicasButton}
                onClick={() => {
                  setNumberDicaSemantica((prev) => prev + 1);
                  setShowDicaSemantica(true);
                }}
              >
                <AbcIcon sx={{ fontSize: 30 }} />
                <Typography sx={style.hintButtonText}>
                  Dica semântica
                </Typography>
              </Button>

              <Button
                sx={style.dicasButton}
                onClick={() => {
                  setNumberDicaFonetica((prev) => prev + 1);
                  speak();
                }}
              >
                <VolumeUpIcon sx={{ fontSize: 30 }} />
                <Typography sx={style.hintButtonText}>Dica fonética</Typography>
              </Button>
            </Box>

            {/* Progresso */}
            <Typography sx={style.progress}>
              Figura {index + 1} de {items.length}
            </Typography>
          </Box>
        ) : (
          <Typography sx={style.progress}>Carregando figuras...</Typography>
        )}
      </Box>

      {/* Modal de conclusão */}
      <ModalFimJogos
        isOpen={openFinishModal}
        endTime={endDate}
        startTime={startDate}
        erros={errors}
        onClose={() => setOpenFinishModal(false)}
        dicaFonetica={numberDicaFonetica}
        dicaSemantica={numberDicaSemantica}
      />
    </Box>
  );
};

const style = {
  page: {
    minHeight: "100vh",
    width: "100%",
    boxSizing: "border-box",
    backgroundColor: "#F3EEFA",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: {
      xs: 2,
      sm: 3,
      md: 4,
    },
  },

  gameContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 2.5,
    width: "100%",
  },

  imageContainer: {
    width: {
      xs: 200,
      sm: 230,
    },
    height: {
      xs: 200,
      sm: 230,
    },
    backgroundColor: "#FCFAFE",
    border: "1px solid #EEE5F5",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 2,
    boxSizing: "border-box",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "contain",
  },

  inputBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 2,
    width: "100%",
  },

  question: {
    color: "#333",
    fontSize: {
      xs: "15px",
      sm: "17px",
    },
    fontWeight: 500,
    textAlign: "center",
  },

  answerRow: {
    width: "100%",
    display: "flex",
    flexDirection: {
      xs: "column",
      sm: "row",
    },
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },

  textField: {
    width: "100%",
    maxWidth: "350px",
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      backgroundColor: "#FFFFFF",
    },
  },

  buttonSend: {
    backgroundColor: "#9dd5f1",
    color: "black",
    height: 50,
    minWidth: 110,
    borderRadius: "8px",
    textTransform: "none",
    boxShadow: "none",
    "&:hover": {
      backgroundColor: "#7fc5e9",
      boxShadow: "none",
    },
  },

  hintCard: {
    padding: 2,
    borderRadius: "12px",
    maxWidth: "600px",
    width: "100%",
    boxSizing: "border-box",
    backgroundColor: "#F8EEFC",
    border: "1px solid #D8C5E8",
  },

  hintText: {
    color: "#444",
    fontSize: "14px",
    lineHeight: 1.5,
    textAlign: "center",
  },

  hintsContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 2,
    flexWrap: "wrap",
    width: "100%",
  },

  dicasButton: {
    border: "1px solid #cb6ce6",
    borderRadius: "8px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    color: "#cb6ce6",
    height: 75,
    width: 180,
    textTransform: "none",
    "&:hover": {
      backgroundColor: "#F8EEFC",
    },
  },

  hintButtonText: {
    fontSize: "13px",
    fontWeight: 500,
  },

  progress: {
    color: "#777",
    fontSize: "14px",
    textAlign: "center",
  },
};

export default NomeacaoBoston;
