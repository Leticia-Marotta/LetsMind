"use client";

import React, { useContext, useEffect, useState } from "react";
import Link from "next/link";

import { Stage, Layer, Rect, Circle } from "react-konva";

import { Box, Button, Typography, IconButton } from "@mui/material";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";

// import Toast from "@commons/Toast";
// import ModalInfoJogos from "@commons/modals/ModalInfoJogo";
import ModalFimJogos from "@/src/modais/FimJogoModal";
import { AppContext } from "@/src/contexts/AppContext";
import Header from "@/src/commons/header";
import InstructionCard from "@/src/commons/instructionCard";
import { COMMON_STYLES } from "@/src/utils/styles";

const COLORS = ["yellow", "red", "blue", "green"];

const LEVEL_SIZES: Record<string, number> = {
  facil: 4,
  medio: 6,
  dificil: 8,
};

const ColorirQuadrados = () => {
  const { selectedJogo, nivel, setNivel } = useContext(AppContext);

  const [showAlert, setShowAlert] = useState(false);
  const [message, setMessage] = useState("");

  const [openModal, setOpenModal] = useState(false);
  const [openFinishModal, setOpenFinishModal] = useState(false);

  const [model, setModel] = useState<(string | null)[][]>([]);
  const [grid, setGrid] = useState<(string | null)[][]>([]);

  const [rows, setRows] = useState(4);
  const [cols, setCols] = useState(4);

  const [startTime, setStartTime] = useState<Date>(new Date());
  const [endTime, setEndTime] = useState<Date>(new Date());

  const [errors, setErrors] = useState(0);
  const [dragColor, setDragColor] = useState<string | null>(null);

  // Cria uma matriz vazia
  const createEmptyGrid = (rowCount: number, colCount: number) => {
    return Array.from({ length: rowCount }, () =>
      Array.from({ length: colCount }, () => null),
    );
  };

  // Gera um modelo aleatório
  const generateRandomModel = (rowCount: number, colCount: number) => {
    const newModel: (string | null)[][] = createEmptyGrid(rowCount, colCount);

    const blocks = Math.floor((rowCount * colCount) / 2);
    const startRow = Math.floor(Math.random() * rowCount);
    const startCol = Math.floor(Math.random() * colCount);

    const used = new Set<string>();
    const queue: [number, number][] = [[startRow, startCol]];

    used.add(`${startRow}-${startCol}`);

    newModel[startRow][startCol] =
      COLORS[Math.floor(Math.random() * COLORS.length)];

    while (used.size < blocks && queue.length > 0) {
      const randomIndex = Math.floor(Math.random() * queue.length);
      const [r, c] = queue[randomIndex];

      const neighbors: [number, number][] = [
        [r - 1, c],
        [r + 1, c],
        [r, c - 1],
        [r, c + 1],
      ];

      const validNeighbors = neighbors.filter(([nr, nc]) => {
        return (
          nr >= 0 &&
          nr < rowCount &&
          nc >= 0 &&
          nc < colCount &&
          !used.has(`${nr}-${nc}`)
        );
      });

      if (validNeighbors.length === 0) {
        queue.splice(randomIndex, 1);
        continue;
      }

      const [nr, nc] =
        validNeighbors[Math.floor(Math.random() * validNeighbors.length)];

      used.add(`${nr}-${nc}`);

      newModel[nr][nc] = COLORS[Math.floor(Math.random() * COLORS.length)];

      queue.push([nr, nc]);
    }

    setModel(newModel);
    setGrid(createEmptyGrid(rowCount, colCount));
  };

  // Inicializa o jogo de acordo com o nível
  const initializeGame = (level: string) => {
    const size = LEVEL_SIZES[level] ?? 4;

    setRows(size);
    setCols(size);
    setStartTime(new Date());

    generateRandomModel(size, size);
  };

  useEffect(() => {
    initializeGame(nivel);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nivel]);

  // Limpa a grade do jogador
  const clearGrid = () => {
    setGrid(createEmptyGrid(rows, cols));
  };

  // Pinta uma célula
  const handleDrop = (row: number, col: number, color?: string) => {
    const selectedColor = color ?? dragColor;

    if (!selectedColor) return;

    // Registra erro ao pintar uma posição que deveria ficar vazia
    if (model[row]?.[col] === null) {
      setErrors((prev) => prev + 1);
    }

    setGrid((prev) => {
      const newGrid = prev.map((r) => [...r]);
      newGrid[row][col] = selectedColor;
      return newGrid;
    });
  };

  // Valida o desenho
  const validate = () => {
    let localErrors = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const modelCell = model[r]?.[c] ?? null;
        const userCell = grid[r]?.[c] ?? null;

        if (modelCell !== userCell) {
          localErrors++;
        }
      }
    }

    if (localErrors > 0) {
      setErrors((prev) => prev + localErrors);

      setMessage(`Ops! Você teve ${localErrors} erro(s)!`);
      setShowAlert(true);

      return;
    }

    // Avança de nível somente quando acertar
    if (nivel === "facil") {
      setOpenModal(true);
      setNivel("medio");
    } else if (nivel === "medio") {
      setOpenModal(true);
      setNivel("dificil");
    } else {
      setEndTime(new Date());
      setOpenFinishModal(true);
    }
  };

  // Gera um novo modelo no mesmo nível
  const handleNewPattern = () => {
    generateRandomModel(rows, cols);
    setErrors((prev) => prev + 1);
  };

  // Reinicia o jogo
  const handleRestart = () => {
    setErrors(0);
    setShowAlert(false);
    setOpenModal(false);
    setOpenFinishModal(false);
    setDragColor(null);

    initializeGame(nivel);
  };
  const MAX_STAGE_WIDTH = 900;
  const MAX_STAGE_HEIGHT = 650;

  const CELL_SIZE = Math.min(50, (MAX_STAGE_WIDTH - 200) / (cols * 2));

  const OFFSET_X = 30;
  const OFFSET_Y = 30;

  const secondGridX = OFFSET_X + cols * CELL_SIZE + 100;

  const stageWidth = secondGridX + cols * CELL_SIZE + OFFSET_X;
  const stageHeight = rows * CELL_SIZE + OFFSET_Y * 2 + 100;

  return (
    <Box sx={style.page}>
      {/* CABEÇALHO */}
      <Header nivel={nivel} selectedJogo={selectedJogo} />
      <InstructionCard text={selectedJogo.descricao} />

      {/* ÁREA DO JOGO */}
      <Box sx={COMMON_STYLES.gameCard}>
        <Box sx={COMMON_STYLES.gameHeader}>
          <Typography sx={COMMON_STYLES.gameTitle}>
            Colorindo Quadrados
          </Typography>

          <Button
            onClick={() => {
              clearGrid();
              setErrors((prev) => prev + 1);
            }}
            startIcon={<RestartAltRoundedIcon />}
            sx={COMMON_STYLES.restartButton}
          >
            Reiniciar
          </Button>
        </Box>

        {/* IDENTIFICAÇÃO DOS QUADROS */}
        <Box sx={style.canvasLabels}>
          <Typography sx={style.canvasLabel}>MODELO</Typography>

          <Typography sx={style.canvasLabel}>SUA RESPOSTA</Typography>
        </Box>

        {/* CANVAS */}
        <Box sx={style.canvasWrapper}>
          <Box sx={style.canvasScroll}>
            <Stage
              width={stageWidth}
              height={stageHeight}
              style={{
                maxWidth: "100%",
                height: "auto",
              }}
            >
              <Layer>
                {/* MODELO */}
                {model.map((row, r) =>
                  row.map((color, c) => (
                    <Rect
                      key={`model-${r}-${c}`}
                      x={OFFSET_X + c * CELL_SIZE}
                      y={OFFSET_Y + r * CELL_SIZE}
                      width={CELL_SIZE}
                      height={CELL_SIZE}
                      fill={color || "#FFFFFF"}
                      stroke="#777777"
                      strokeWidth={1}
                    />
                  )),
                )}

                {/* GRADE DO JOGADOR */}
                {grid.map((row, r) =>
                  row.map((color, c) => (
                    <Rect
                      key={`play-${r}-${c}`}
                      x={secondGridX + c * CELL_SIZE}
                      y={OFFSET_Y + r * CELL_SIZE}
                      width={CELL_SIZE}
                      height={CELL_SIZE}
                      fill={color || "#FFFFFF"}
                      stroke="#777777"
                      strokeWidth={1}
                      onMouseUp={() => {
                        if (dragColor) {
                          handleDrop(r, c);
                        }
                      }}
                    />
                  )),
                )}

                {/* PALETA DE CORES */}
                {COLORS.map((color, i) => (
                  <Circle
                    key={color}
                    x={
                      OFFSET_X +
                      (stageWidth - OFFSET_X * 2) / 2 -
                      ((COLORS.length - 1) * 65) / 2 +
                      i * 65
                    }
                    y={stageHeight - 35}
                    radius={20}
                    fill={color}
                    stroke="#777777"
                    strokeWidth={1}
                    draggable
                    onDragStart={() => setDragColor(color)}
                    onDragEnd={(e) => {
                      const pos = e.target.position();

                      const gridX = pos.x - secondGridX;
                      const gridY = pos.y - OFFSET_Y;

                      const col = Math.floor(gridX / CELL_SIZE);
                      const row = Math.floor(gridY / CELL_SIZE);

                      if (row >= 0 && row < rows && col >= 0 && col < cols) {
                        handleDrop(row, col, color);
                      }

                      // Retorna a cor à posição original
                      e.target.position({
                        x:
                          OFFSET_X +
                          (stageWidth - OFFSET_X * 2) / 2 -
                          ((COLORS.length - 1) * 65) / 2 +
                          i * 65,
                        y: stageHeight - 35,
                      });

                      setDragColor(null);
                    }}
                  />
                ))}
              </Layer>
            </Stage>
          </Box>
        </Box>

        {/* PROGRESSO */}
        <Box sx={style.progressContainer}>
          <Typography sx={style.progressText}>
            Quadrados coloridos:{" "}
            {grid.flat().filter((cell) => cell !== null).length} de{" "}
            {model.flat().filter((cell) => cell !== null).length}
          </Typography>
        </Box>

        {/* BOTÕES */}
        <Box sx={style.buttons}>
          <Button
            variant="contained"
            onClick={handleNewPattern}
            sx={style.secondaryButton}
          >
            Novo padrão
          </Button>

          <Button
            variant="contained"
            onClick={validate}
            sx={style.primaryButton}
          >
            Enviar
          </Button>
        </Box>
      </Box>

      {/* ALERTA
      <Toast
        open={showAlert}
        text={message}
        onClose={() => setShowAlert(false)}
        backgroundColor="#FFE55D"
      />

      <ModalInfoJogos
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
        path={selectedJogo.path}
      /> */}

      {/* MODAL DE FINALIZAÇÃO */}
      <ModalFimJogos
        isOpen={openFinishModal}
        onClose={() => setOpenFinishModal(false)}
        endTime={endTime}
        startTime={startTime}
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
    flexDirection: "column",
    alignItems: "center",
    padding: {
      xs: 2,
      md: 4,
    },
    gap: 3,
    boxSizing: "border-box",
  },

  canvasLabels: {
    display: "flex",
    justifyContent: "space-around",
    gap: 2,
  },

  canvasLabel: {
    color: "#9B55B5",
    fontWeight: 700,
    fontSize: "0.8rem",
    letterSpacing: 1,
  },

  canvasWrapper: {
    width: "100%",
    backgroundColor: "#FCFAFE",
    border: "1px solid #EEE5F5",
    borderRadius: 3,
    padding: {
      xs: 1,
      md: 2,
    },
    boxSizing: "border-box",
  },

  canvasScroll: {
    width: "100%",
    overflowX: "auto",
    display: "flex",
    justifyContent: "center",
    "& canvas": {
      maxWidth: "none",
    },
  },

  paletteDescription: {
    color: "#666666",
    fontSize: "0.9rem",
    textAlign: "center",
  },

  palette: {
    display: "flex",
    justifyContent: "center",
    gap: 2,
  },

  paletteColor: {
    width: 25,
    height: 25,
    borderRadius: "50%",
    border: "1px solid #777777",
  },

  progressContainer: {
    width: "100%",
    display: "flex",
    justifyContent: "center",
  },

  progressText: {
    color: "#777777",
    fontSize: "0.85rem",
  },

  buttons: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: 2,
    flexWrap: "wrap",
    marginTop: 1,
  },

  primaryButton: {
    backgroundColor: "#9dd5f1",
    color: "#333333",
    borderRadius: 2,
    padding: "9px 24px",
    fontWeight: 700,
    textTransform: "none",
    boxShadow: "none",
    "&:hover": {
      backgroundColor: "#83c5e8",
      boxShadow: "none",
    },
  },

  secondaryButton: {
    backgroundColor: "#cb6ce6",
    color: "#FFFFFF",
    borderRadius: 2,
    padding: "9px 20px",
    fontWeight: 600,
    textTransform: "none",
    boxShadow: "none",
    "&:hover": {
      backgroundColor: "#B95BD5",
      boxShadow: "none",
    },
  },

  clearButton: {
    backgroundColor: "#FFFFFF",
    color: "#9B55B5",
    border: "1px solid #D8C5E8",
    borderRadius: 2,
    padding: "9px 20px",
    fontWeight: 600,
    textTransform: "none",
    boxShadow: "none",
    "&:hover": {
      backgroundColor: "#F8F2FC",
      boxShadow: "none",
    },
  },
};

export default ColorirQuadrados;
