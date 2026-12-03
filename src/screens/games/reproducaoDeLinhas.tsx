"use client";

import { useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";

import { Box, Typography, Button, IconButton } from "@mui/material";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";

import { Stage, Layer, Line, Circle } from "react-konva";

import ModalFimJogos from "@/src/modais/FimJogoModal";
// import ModalInfoJogos from "@commons/modals/ModalInfoJogo";
// import Toast from "@commons/Toast";
import { AppContext } from "@/src/contexts/AppContext";
import { ArrowBack } from "@mui/icons-material";
import Header from "@/src/commons/header";
import InstructionCard from "@/src/commons/instructionCard";
import { COMMON_STYLES } from "@/src/utils/styles";

const SIZE = 250;
const GAP = 100;

const STAGE_WIDTH = 800;
const STAGE_HEIGHT = SIZE + 150;

const POINTS_PER_SIDE = 6;

type Point = {
  x: number;
  y: number;
};

type LineConnection = [number, number];

const ReproducaoDeLinhas = () => {
  const { nivel, setNivel, selectedJogo } = useContext(AppContext);

  const [showAlert, setShowAlert] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [openFinishModal, setOpenFinishModal] = useState(false);

  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(new Date());

  const [errors, setErrors] = useState(0);

  const stageRef = useRef<any>(null);

  // Quantidade de linhas de acordo com o nível
  const levelMap: Record<string, number> = {
    facil: 4,
    medio: 6,
    dificil: 8,
  };

  const CONNECTED_LINES = levelMap[nivel] ?? 4;

  // Centralização dos desenhos
  const TOTAL_WIDTH = SIZE * 2 + GAP;
  const START_X = (STAGE_WIDTH - TOTAL_WIDTH) / 2;
  const START_Y = (STAGE_HEIGHT - SIZE) / 2;

  // Gera os pontos ao redor de um quadrado
  const generateBorderPoints = (
    x: number,
    y: number,
    pointsPerSide: number,
  ): Point[] => {
    const step = SIZE / (pointsPerSide - 1);
    const pts: Point[] = [];

    // Topo
    for (let i = 0; i < pointsPerSide; i++) {
      pts.push({
        x: x + i * step,
        y,
      });
    }

    // Direita
    for (let i = 1; i < pointsPerSide - 1; i++) {
      pts.push({
        x: x + SIZE,
        y: y + i * step,
      });
    }

    // Base
    for (let i = pointsPerSide - 1; i >= 0; i--) {
      pts.push({
        x: x + i * step,
        y: y + SIZE,
      });
    }

    // Esquerda
    for (let i = pointsPerSide - 2; i > 0; i--) {
      pts.push({
        x,
        y: y + i * step,
      });
    }

    return pts;
  };

  const modelPoints = generateBorderPoints(START_X, START_Y, POINTS_PER_SIDE);

  const playPoints = generateBorderPoints(
    START_X + SIZE + GAP,
    START_Y,
    POINTS_PER_SIDE,
  );

  // Gera as conexões do modelo
  const generateConnectedLines = (points: Point[]): LineConnection[] => {
    const generatedLines: LineConnection[] = [];
    const used = new Set<number>();

    let current = Math.floor(Math.random() * points.length);
    used.add(current);

    let attempts = 0;

    while (generatedLines.length < CONNECTED_LINES && attempts < 1000) {
      const next = Math.floor(Math.random() * points.length);

      if (used.has(next)) {
        attempts++;
        continue;
      }

      generatedLines.push([current, next]);

      used.add(next);
      current = next;
    }

    return generatedLines;
  };

  const [modelLines, setModelLines] = useState<LineConnection[]>([]);
  const [lines, setLines] = useState<LineConnection[]>([]);

  const [tempLine, setTempLine] = useState<{
    startIndex: number;
    start: Point;
    current?: Point;
  } | null>(null);

  // Gera um novo desenho
  const generateNewGame = () => {
    setModelLines(generateConnectedLines(modelPoints));
    setLines([]);
    setTempLine(null);
  };

  // Reinicia o desenho sempre que o nível mudar
  useEffect(() => {
    setStartDate(new Date());
    generateNewGame();

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nivel]);

  // Inicia o desenho de uma linha
  const startLine = (idx: number) => {
    setTempLine({
      startIndex: idx,
      start: playPoints[idx],
    });
  };

  // Atualiza a posição da linha enquanto o usuário arrasta
  const moveLine = () => {
    if (!stageRef.current || !tempLine) return;

    const pos = stageRef.current.getPointerPosition();

    if (!pos) return;

    setTempLine({
      ...tempLine,
      current: {
        x: pos.x,
        y: pos.y,
      },
    });
  };

  // Normaliza uma conexão para comparar independente da direção
  const normalizeLine = ([a, b]: LineConnection) => {
    return a < b ? `${a}-${b}` : `${b}-${a}`;
  };

  // Finaliza o desenho de uma linha
  const endLine = (idx: number) => {
    if (!tempLine) return;

    // Não permite conectar o ponto a ele mesmo
    if (idx === tempLine.startIndex) {
      setTempLine(null);
      return;
    }

    const normalizedNew = normalizeLine([tempLine.startIndex, idx]);

    // Evita conexões duplicadas
    const alreadyExists = lines.some(
      (line) => normalizeLine(line) === normalizedNew,
    );

    if (alreadyExists) {
      setTempLine(null);
      setShowAlert(true);
      return;
    }

    setLines((prev) => [...prev, [tempLine.startIndex, idx]]);

    setTempLine(null);
  };

  // Valida as linhas desenhadas
  const validateLines = () => {
    let localErrors = 0;

    if (lines.length !== modelLines.length) {
      localErrors++;
    }

    const modelSet = new Set(modelLines.map(normalizeLine));
    const userSet = new Set(lines.map(normalizeLine));

    if (modelSet.size !== userSet.size) {
      localErrors++;
    }

    Array.from(modelSet).forEach((item) => {
      if (!userSet.has(item)) {
        localErrors++;
      }
    });

    if (localErrors > 0) {
      setErrors((prev) => prev + localErrors);
      setShowAlert(true);
      return;
    }

    // Avança de nível após acertar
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

  // Limpa as linhas desenhadas
  const handleClear = () => {
    setLines([]);
    setTempLine(null);
    setErrors((prev) => prev + 1);
  };

  // Gera outro padrão
  const handleRefresh = () => {
    generateNewGame();
    setErrors((prev) => prev + 1);
  };

  // Reinicia o jogo
  const handleRestart = () => {
    setErrors(0);
    setShowAlert(false);
    setOpenModal(false);
    setOpenFinishModal(false);
    setStartDate(new Date());

    generateNewGame();
  };

  return (
    <Box sx={style.page}>
      {/* CABEÇALHO */}
      <Header nivel={nivel} selectedJogo={selectedJogo} />
      <InstructionCard text={selectedJogo.descricao} />

      {/* ÁREA DO JOGO */}
      <Box sx={COMMON_STYLES.gameCard}>
        <Box sx={COMMON_STYLES.gameHeader}>
          <Typography sx={COMMON_STYLES.gameTitle}>
            Reprodução de Padrão
          </Typography>

          <Button
            onClick={handleRestart}
            startIcon={<RestartAltRoundedIcon />}
            sx={COMMON_STYLES.restartButton}
          >
            Reiniciar
          </Button>
          {/* <IconButton
            onClick={handleRestart}
            sx={style.restartButton}
            title="Reiniciar jogo"
          >
            <RestartAltRoundedIcon />
          </IconButton> */}
        </Box>

        {/* LEGENDA */}
        <Box sx={style.legend}>
          <Box sx={style.legendItem}>
            <Box sx={style.legendDot} />
            <Typography>Modelo</Typography>
          </Box>

          <Box sx={style.legendItem}>
            <Box sx={style.legendDot} />
            <Typography>Sua reprodução</Typography>
          </Box>
        </Box>

        {/* CANVAS */}
        <Box sx={style.canvasWrapper}>
          <Box sx={style.canvasLabels}>
            <Typography sx={style.canvasLabel}>MODELO</Typography>

            <Typography sx={style.canvasLabel}>SUA RESPOSTA</Typography>
          </Box>

          <Box sx={style.canvasScroll}>
            <Stage
              ref={stageRef}
              width={STAGE_WIDTH}
              height={STAGE_HEIGHT}
              onPointerMove={moveLine}
            >
              <Layer>
                {/* MODELO */}
                {modelLines.map(([a, b], i) => (
                  <Line
                    key={`model-${i}`}
                    points={[
                      modelPoints[a].x,
                      modelPoints[a].y,
                      modelPoints[b].x,
                      modelPoints[b].y,
                    ]}
                    stroke="#cb6ce6"
                    strokeWidth={3}
                  />
                ))}

                {modelPoints.map((point, i) => (
                  <Circle
                    key={`model-point-${i}`}
                    x={point.x}
                    y={point.y}
                    radius={5}
                    fill="#333333"
                  />
                ))}

                {/* RESPOSTA DO USUÁRIO */}
                {lines.map(([a, b], i) => (
                  <Line
                    key={`user-${i}`}
                    points={[
                      playPoints[a].x,
                      playPoints[a].y,
                      playPoints[b].x,
                      playPoints[b].y,
                    ]}
                    stroke="#9dd5f1"
                    strokeWidth={3}
                  />
                ))}

                {/* LINHA TEMPORÁRIA */}
                {tempLine?.current && (
                  <Line
                    points={[
                      tempLine.start.x,
                      tempLine.start.y,
                      tempLine.current.x,
                      tempLine.current.y,
                    ]}
                    stroke="#9dd5f1"
                    strokeWidth={3}
                    dash={[6, 4]}
                  />
                )}

                {/* PONTOS INTERATIVOS */}
                {playPoints.map((point, i) => (
                  <Circle
                    key={`play-point-${i}`}
                    x={point.x}
                    y={point.y}
                    radius={5}
                    fill="#333333"
                    onPointerDown={() => startLine(i)}
                    onPointerUp={() => endLine(i)}
                  />
                ))}
              </Layer>
            </Stage>
          </Box>
        </Box>

        {/* PROGRESSO */}
        <Box sx={style.progressContainer}>
          <Typography sx={style.progressText}>
            Conexões realizadas: {lines.length} de {modelLines.length}
          </Typography>

          <Box sx={style.progressTrack}>
            <Box
              sx={{
                ...style.progressBar,
                width: `${
                  modelLines.length > 0
                    ? Math.min((lines.length / modelLines.length) * 100, 100)
                    : 0
                }%`,
              }}
            />
          </Box>
        </Box>

        {/* BOTÕES */}
        <Box sx={style.buttons}>
          <Button
            variant="contained"
            onClick={handleRefresh}
            sx={style.secondaryButton}
          >
            Novo padrão
          </Button>

          <Button
            variant="contained"
            onClick={validateLines}
            sx={style.primaryButton}
          >
            Enviar
          </Button>
        </Box>
      </Box>

      {/* ALERTA
      <Toast
        open={showAlert}
        text="Ops, os padrões estão diferentes!"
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

  legend: {
    display: "flex",
    justifyContent: "center",
    gap: 4,
    flexWrap: "wrap",
  },

  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: 1,
    color: "#555555",
    "& p": {
      fontSize: "0.85rem",
    },
    "&:first-of-type > div": {
      backgroundColor: "#cb6ce6",
    },
    "&:last-of-type > div": {
      backgroundColor: "#9dd5f1",
    },
  },

  legendDot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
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

  canvasLabels: {
    width: "100%",
    maxWidth: 900,
    display: "flex",
    justifyContent: "space-around",
    marginBottom: 1,
  },

  canvasLabel: {
    color: "#9B55B5",
    fontWeight: 700,
    fontSize: "0.8rem",
    letterSpacing: 1,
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

  progressContainer: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: 1,
  },

  progressText: {
    color: "#777777",
    fontSize: "0.85rem",
    textAlign: "right",
  },

  progressTrack: {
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

export default ReproducaoDeLinhas;
