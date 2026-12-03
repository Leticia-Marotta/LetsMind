"use client";

import { useContext, useEffect, useState } from "react";
import {
  Box,
  TextField,
  Typography,
  List,
  ListItem,
  Button,
} from "@mui/material";

import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import ArrowBack from "@mui/icons-material/ArrowBack";
import Link from "next/link";

import { AppContext } from "@/src/contexts/AppContext";
// import ModalInfoJogos from "@commons/modals/ModalInfoJogo";
import ModalFimJogos from "@/src/modais/FimJogoModal";
import listaPalavrasData from "@/src/data/listaDePalavras.json";
import { IListaPalavras } from "@/src/interfaces/listaDePalavrasInterface";
import Header from "@/src/commons/header";
import InstructionCard from "@/src/commons/instructionCard";
import { COMMON_STYLES } from "@/src/utils/styles";

type Phase = "idle" | "showing" | "answering";
const WORDS_PER_GAME = 5;

const ListaPalavras = () => {
  const { nivel, setNivel, selectedJogo } = useContext(AppContext);

  const [phase, setPhase] = useState<Phase>("idle");
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [openFimJogo, setOpenFimJogo] = useState<boolean>(false);
  const [inputValue, setInputValue] = useState<string>("");
  const [answers, setAnswers] = useState<string[]>([]);
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());
  const [errors, setErrors] = useState<number>(0);
  const testeListaPalavras = listaPalavrasData as IListaPalavras[];
  /**
   * Embaralha array
   */
  const shuffleArray = (array: string[]) => {
    return [...array].sort(() => Math.random() - 0.5);
  };

  /**
   * Remove acentos
   */
  const normalizeText = (text: string) => {
    return text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  };

  /**
   * Seleciona 5 palavras aleatórias
   */
  const generateWords = () => {
    const palavrasObj = testeListaPalavras.find((item) => item.nivel === nivel);

    if (!palavrasObj) return;

    const shuffled = shuffleArray(palavrasObj.palavras);
    const randomWords = shuffled.slice(0, WORDS_PER_GAME);

    setSelectedWords(randomWords);
    setCurrentIndex(0);
    setAnswers([]);
    setInputValue("");
    setPhase("idle");
  };

  /**
   * Gera palavras ao trocar nível
   */
  useEffect(() => {
    generateWords();
  }, [nivel]);

  /**
   * Iniciar jogo
   */
  const startGame = () => {
    setStartDate(new Date());
    setCurrentIndex(0);
    setPhase("showing");
  };

  /**
   * Exibição das palavras
   */
  useEffect(() => {
    if (selectedWords.length === 0) return;
    if (phase !== "showing") return;

    if (currentIndex >= selectedWords.length) {
      setPhase("answering");
      return;
    }

    const timer = setTimeout(() => {
      setCurrentIndex((prev) => prev + 1);
    }, 2000);

    return () => clearTimeout(timer);
  }, [currentIndex, phase, selectedWords]);

  /**
   * ENTER
   */
  const handleSubmit = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      addAnswer();
    }
  };

  /**
   * Adiciona resposta
   */
  const addAnswer = () => {
    if (!inputValue.trim()) return;

    const normalizedInput = normalizeText(inputValue);

    const alreadyAnswered = answers.some(
      (item) => normalizeText(item) === normalizedInput,
    );

    if (alreadyAnswered) {
      setInputValue("");
      return;
    }

    setAnswers((prev) => [...prev, inputValue.trim()]);
    setInputValue("");
  };

  /**
   * Verifica se a palavra está correta
   */
  const isCorrect = (word: string) => {
    return selectedWords.some(
      (item) => normalizeText(item) === normalizeText(word),
    );
  };

  /**
   * Finalizar tentativa
   */
  const finishGame = () => {
    setEndDate(new Date());

    let currentErrors = 0;

    // Respostas erradas
    answers.forEach((answer) => {
      if (!isCorrect(answer)) {
        currentErrors++;
      }
    });

    // Palavras que não foram lembradas
    const correctAnswers = answers.filter((answer) => isCorrect(answer)).length;

    const missingWords = selectedWords.length - correctAnswers;

    currentErrors += missingWords;

    setErrors((prev) => prev + currentErrors);

    // Progressão dos níveis
    if (nivel === "facil") {
      setOpenModal(true);
      setNivel("medio");
    } else if (nivel === "medio") {
      setOpenModal(true);
      setNivel("dificil");
    } else {
      setOpenFimJogo(true);
    }
  };

  /**
   * Reiniciar jogo
   */
  const restartGame = () => {
    generateWords();
    setErrors(0);
    setStartDate(new Date());
    setEndDate(new Date());
    setOpenModal(false);
    setOpenFimJogo(false);
  };

  return (
    <Box sx={style.page}>
      <Header nivel={nivel} selectedJogo={selectedJogo} />
      <InstructionCard text={selectedJogo.descricao} />

      <Box sx={COMMON_STYLES.gameCard}>
        <Box sx={COMMON_STYLES.gameHeader}>
          <Typography sx={COMMON_STYLES.gameTitle}>
            {phase === "idle"
              ? "Prepare-se para memorizar"
              : phase === "showing"
                ? "Memorize as palavras"
                : "Quais palavras você lembra?"}
          </Typography>

          <Button
            onClick={restartGame}
            startIcon={<RestartAltRoundedIcon />}
            sx={COMMON_STYLES.restartButton}
          >
            Reiniciar
          </Button>
        </Box>

        <Box sx={style.gameContent}>
          {/* Início */}
          {phase === "idle" && (
            <Box sx={style.startContent}>
              <Typography sx={style.description}>
                Você verá {WORDS_PER_GAME} palavras, uma de cada vez. Tente
                memorizar todas!
              </Typography>

              <Button
                variant="contained"
                onClick={startGame}
                sx={style.buttonStart}
              >
                Iniciar
              </Button>
            </Box>
          )}

          {/* Exibição das palavras */}
          {phase === "showing" && currentIndex < selectedWords.length && (
            <Box sx={style.wordContainer}>
              <Typography sx={style.word}>
                {selectedWords[currentIndex]}
              </Typography>

              <Typography sx={style.progress}>
                Palavra {currentIndex + 1} de {selectedWords.length}
              </Typography>
            </Box>
          )}

          {/* Respostas */}
          {phase === "answering" && (
            <Box sx={style.answerContent}>
              <Typography sx={style.remaining}>
                Restam {Math.max(0, selectedWords.length - answers.length)}{" "}
                palavras para lembrar
              </Typography>

              <Box sx={style.answerRow}>
                <TextField
                  fullWidth
                  label="Digite uma palavra"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={handleSubmit}
                  sx={style.textField}
                />

                <Button
                  variant="contained"
                  onClick={addAnswer}
                  sx={style.buttonAdd}
                >
                  Adicionar
                </Button>
              </Box>

              {/* Lista de respostas */}
              <Box sx={style.answersContainer}>
                <Typography sx={style.answersTitle}>Suas respostas</Typography>

                {answers.length > 0 ? (
                  <List sx={style.listItem}>
                    {answers.map((answer, index) => (
                      <ListItem
                        key={index}
                        sx={isCorrect(answer) ? style.correct : style.wrong}
                      >
                        {answer}
                      </ListItem>
                    ))}
                  </List>
                ) : (
                  <Typography sx={style.emptyText}>
                    Suas palavras aparecerão aqui.
                  </Typography>
                )}
              </Box>

              <Button
                variant="contained"
                onClick={finishGame}
                sx={style.buttonFinish}
              >
                Enviar respostas
              </Button>
            </Box>
          )}
        </Box>
      </Box>

      {/* Modal de conclusão */}
      <ModalFimJogos
        isOpen={openFimJogo}
        onClose={() => setOpenFimJogo(false)}
        erros={errors}
        endTime={endDate}
        startTime={startDate}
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
    width: "100%",
    minHeight: "300px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    padding: {
      xs: 1,
      sm: 2,
    },
    boxSizing: "border-box",
  },

  startContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    textAlign: "center",
    padding: 3,
  },

  description: {
    color: "#555",
    fontSize: {
      xs: "14px",
      sm: "16px",
    },
    lineHeight: 1.5,
    maxWidth: "500px",
  },

  buttonStart: {
    backgroundColor: "#9dd5f1",
    color: "#222",
    minWidth: "120px",
    height: "48px",
    borderRadius: "8px",
    textTransform: "none",
    boxShadow: "none",
    "&:hover": {
      backgroundColor: "#7fc5e9",
      boxShadow: "none",
    },
  },

  wordContainer: {
    width: "100%",
    minHeight: "220px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    backgroundColor: "#FCFAFE",
    border: "1px solid #EEE5F5",
    borderRadius: "12px",
    padding: 3,
    boxSizing: "border-box",
  },

  word: {
    color: "#cb6ce6",
    fontSize: {
      xs: "32px",
      sm: "42px",
      md: "48px",
    },
    fontWeight: 700,
    textAlign: "center",
    overflowWrap: "anywhere",
  },

  progress: {
    color: "#777",
    fontSize: "14px",
  },

  answerContent: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    width: "100%",
    gap: 2.5,
  },

  remaining: {
    color: "#444",
    fontSize: {
      xs: "15px",
      sm: "17px",
    },
    fontWeight: 600,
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
    maxWidth: "500px",
    "& .MuiOutlinedInput-root": {
      borderRadius: "8px",
      backgroundColor: "#FFFFFF",
    },
  },

  buttonAdd: {
    backgroundColor: "#9dd5f1",
    color: "#222",
    minWidth: "110px",
    height: "50px",
    borderRadius: "8px",
    textTransform: "none",
    boxShadow: "none",
    "&:hover": {
      backgroundColor: "#7fc5e9",
      boxShadow: "none",
    },
  },

  answersContainer: {
    width: "100%",
    maxWidth: "650px",
    backgroundColor: "#FCFAFE",
    border: "1px solid #EEE5F5",
    borderRadius: "12px",
    padding: 2,
    boxSizing: "border-box",
  },

  answersTitle: {
    color: "#cb6ce6",
    fontSize: "16px",
    fontWeight: 600,
    textAlign: "center",
    marginBottom: 1,
  },

  listItem: {
    display: "flex",
    flexDirection: "row",
    gap: 1.5,
    flexWrap: "wrap",
    justifyContent: "center",
    padding: 0,
  },

  correct: {
    border: "1px solid #4CAF50",
    backgroundColor: "#F1FAF1",
    borderRadius: "8px",
    color: "#388E3C",
    fontWeight: 600,
    fontSize: "14px",
    width: "fit-content",
    padding: "8px 14px",
  },

  wrong: {
    border: "1px solid #E57373",
    backgroundColor: "#FFF5F5",
    borderRadius: "8px",
    color: "#D32F2F",
    fontWeight: 600,
    fontSize: "14px",
    width: "fit-content",
    padding: "8px 14px",
  },

  emptyText: {
    color: "#888",
    fontSize: "14px",
    textAlign: "center",
    padding: 2,
  },

  buttonFinish: {
    backgroundColor: "#cb6ce6",
    color: "#FFFFFF",
    minWidth: "160px",
    height: "48px",
    borderRadius: "8px",
    textTransform: "none",
    boxShadow: "none",
    "&:hover": {
      backgroundColor: "#b956d5",
      boxShadow: "none",
    },
  },
};

export default ListaPalavras;
