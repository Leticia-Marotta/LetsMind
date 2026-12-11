"use client";
import { Box, Button, Typography } from "@mui/material";

import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";

import { useEffect, useState, useRef, useContext } from "react";

import { Stage, Layer, Text, Line } from "react-konva";
import { AppContext } from "@/src/contexts/AppContext";
import ModalFimJogos from "@/src/modais/FimJogoModal";
import Header from "@/src/commons/header";
import InstructionCard from "@/src/commons/instructionCard";
import { COMMON_STYLES } from "@/src/utils/styles";
import Toast, { TTypes } from "@/src/commons/toast";

type Point = {
  x: number;
  y: number;
};

const TesteTrilhas = () => {
  const { nivel, setNivel, selectedJogo, setShowToast } =
    useContext(AppContext);

  const [message, setMessage] = useState<string>("");
  const [type, setType] = useState<TTypes>("error");
  const [points, setPoints] = useState<Point[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lines, setLines] = useState<[Point, Point][]>([]);
  const [tempLine, setTempLine] = useState<Point[]>([]);
  const [order, setOrder] = useState<string[]>(["A"]);
  const [letters, setLetters] = useState<string[]>([]);
  const stageRef = useRef<any>(null);

  // usar para gerar relatório
  const [startTime, setStartTime] = useState<Date>(new Date());
  const [endTime, setEndTime] = useState<Date>(new Date());
  const [erros, setErros] = useState<number>(0);

  const [openFinishModal, setOpenFinishModal] = useState<boolean>(false);

  const generatePoints = () => {
    const minDistance = 60;
    const maxAttempts = 100;

    const generatePoint = (existing: Point[]) => {
      let attempts = 0;

      while (attempts < maxAttempts) {
        const newPoint = {
          x: Math.random() * 600 + 50,
          y: Math.random() * 400 + 50,
        };

        const isTooClose = existing.some((p) => {
          const dx = p.x - newPoint.x;
          const dy = p.y - newPoint.y;

          return Math.sqrt(dx * dx + dy * dy) < minDistance;
        });

        if (!isTooClose) {
          return newPoint;
        }

        attempts++;
      }

      return {
        x: Math.random() * 600 + 50,
        y: Math.random() * 400 + 50,
      };
    };

    const newPoints: Point[] = [];

    letters.forEach(() => {
      newPoints.push(generatePoint(newPoints));
    });

    setPoints(newPoints);
  };

  // Preciso corrigir essa função
  const clear = () => {
    setCurrentIndex(0);
    setLines([]);
    setOrder(["A"]);

    generatePoints();
  };

  useEffect(() => {
    if (order.toString() === letters.toString()) {
      clear();

      if (nivel === "facil") {
        setMessage("Parabéns, você acertou! Vamos para o nível médio");
        setType("success");
        setNivel("medio");
        setShowToast(true);
      } else if (nivel === "medio") {
        setType("success");
        setMessage("Parabéns, você acertou! Vamos para o nível difícil");
        setNivel("dificil");
        setShowToast(true);
      } else if (nivel === "dificil") {
        setEndTime(new Date());
        setOpenFinishModal(true);
      }
    }
  }, [order]);

  useEffect(() => {
    switch (nivel) {
      case "facil":
        setLetters(["A", "B", "C", "D", "E", "F", "G", "H"]);
        break;

      case "medio":
        setLetters(["A", "1", "B", "2", "C", "3", "D", "4", "E", "5"]);
        break;

      case "dificil":
        setLetters([
          "A",
          "1",
          "B",
          "2",
          "C",
          "3",
          "D",
          "4",
          "E",
          "5",
          "F",
          "6",
          "G",
          "7",
          "H",
          "8",
          "I",
          "9",
          "J",
          "10",
        ]);
        break;
    }
  }, [nivel]);

  useEffect(() => {
    generatePoints();
  }, [letters]);

  const startLine = (idx: number) => {
    if (idx === currentIndex) {
      setTempLine([points[idx]]);
    }
  };

  const moveLine = () => {
    if (!stageRef.current || tempLine.length === 0) {
      return;
    }

    const pos = stageRef.current.getPointerPosition();

    if (!pos) {
      return;
    }

    setTempLine([
      tempLine[0],
      {
        x: pos.x,
        y: pos.y,
      },
    ]);
  };

  const endLine = (idx: number) => {
    if (tempLine.length === 0) {
      return;
    }

    if (idx === currentIndex + 1) {
      setLines([...lines, [tempLine[0], points[idx]]]);

      setCurrentIndex(currentIndex + 1);

      setOrder([...order, letters[idx].toString()]);
    } else {
      setType("error");
      setMessage("Ops, essa linha não fica nesse ponto, tente novamente");
      setErros((prev) => prev + 1);
      setShowToast(true);
    }

    setTempLine([]);
  };

  useEffect(() => {
    setStartTime(new Date());
  }, []);

  return (
    <Box sx={style.page}>
      <Header nivel={nivel} selectedJogo={selectedJogo} />
      <InstructionCard text={selectedJogo.descricao} />
      <Box sx={COMMON_STYLES.gameCard}>
        <Box sx={COMMON_STYLES.gameHeader}>
          <Typography sx={COMMON_STYLES.gameTitle}>
            Conecte as letras
          </Typography>

          <Button
            onClick={clear}
            startIcon={<RestartAltRoundedIcon />}
            sx={COMMON_STYLES.restartButton}
          >
            Reiniciar
          </Button>
        </Box>

        <Box sx={style.canvasWrapper}>
          <Box sx={style.canvasContainer}>
            <Stage
              ref={stageRef}
              width={800}
              height={500}
              onPointerMove={moveLine}
              style={{
                display: "block",
              }}
            >
              <Layer listening>
                {lines.map(([p1, p2], i) => (
                  <Line
                    key={i}
                    points={[p1.x, p1.y, p2.x, p2.y]}
                    stroke="#cb6ce6"
                    strokeWidth={4}
                    tension={0.3}
                    lineCap="round"
                    lineJoin="round"
                  />
                ))}

                {tempLine.length === 2 && (
                  <Line
                    points={[
                      tempLine[0].x,
                      tempLine[0].y,
                      tempLine[1].x,
                      tempLine[1].y,
                    ]}
                    stroke="#cb6ce6"
                    strokeWidth={3}
                    lineCap="round"
                    lineJoin="round"
                    tension={0.5}
                  />
                )}

                {points.map((pt, i) => (
                  <Text
                    key={i}
                    text={letters[i]}
                    x={pt.x}
                    y={pt.y}
                    fontSize={34}
                    fontStyle={i === currentIndex ? "bold" : "normal"}
                    fill={i === currentIndex ? "#cb6ce6" : "#222222"}
                    offsetX={12}
                    offsetY={12}
                    onPointerDown={() => startLine(i)}
                    onPointerUp={() => endLine(i)}
                    listening
                  />
                ))}
              </Layer>
            </Stage>
          </Box>
        </Box>
      </Box>

      <Toast text={message} type={type} />

      <ModalFimJogos
        endTime={endTime}
        startTime={startTime}
        isOpen={openFinishModal}
        onClose={() => {
          setOpenFinishModal(false);
        }}
        erros={erros}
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

  canvasWrapper: {
    width: "100%",
    overflowX: "auto",
    overflowY: "hidden",
    borderRadius: "12px",
    backgroundColor: "#FCFAFE",
    border: "1px solid #EEE5F5",
    display: "flex",
    justifyContent: "center",
  },

  canvasContainer: {
    width: "800px",
    minWidth: "800px",
    height: "500px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
};

export default TesteTrilhas;
