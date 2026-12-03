
import { jsPDF } from "jspdf";
import { getBase64FromImageUrl } from "./utils";
import { IJogos } from "../interfaces/jogoInterface";

interface ReportData {
  startTime: Date;
  endTime: Date;
  erros: number;
  selectedJogo: IJogos;
  dicaSemantica: number;
  dicaFonetica: number;
}

export const generateGamePDF = async ({
  startTime,
  endTime,
  erros,
  selectedJogo,
  dicaSemantica,
  dicaFonetica,
}: ReportData) => {
  const doc = new jsPDF();

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  // Identidade visual
  const purple = [203, 108, 230] as const;
  const darkPurple = [112, 65, 135] as const;
  const lightPurple = [248, 242, 252] as const;
  const borderPurple = [225, 207, 237] as const;
  const gray = [100, 100, 100] as const;
  const dark = [55, 55, 55] as const;

  // Logo: arquivos da pasta public são acessados pela URL
  let base64Logo: string | null = null;

  try {
    base64Logo = await getBase64FromImageUrl("/logo.png");
  } catch (error) {
    console.error("Não foi possível carregar a logo:", error);
  }

  // Tempo da sessão
  const duration = Math.max(
    0,
    (endTime.getTime() - startTime.getTime()) / 1000
  );

  const minutes = Math.floor(duration / 60);
  const seconds = Math.floor(duration % 60);

  const formattedDuration = `${minutes} min ${seconds} s`;

  const generatedAt = new Date().toLocaleString("pt-BR");
  const formattedStart = startTime.toLocaleString("pt-BR");
  const formattedEnd = endTime.toLocaleString("pt-BR");

  let currentY = 0;

  // =========================
  // CABEÇALHO
  // =========================

  if (base64Logo) {
    doc.addImage(base64Logo, "PNG", margin, 12, 24, 24);
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(...darkPurple);

  const titleLines = doc.splitTextToSize(
    selectedJogo.nome,
    pageWidth - 75
  );

  doc.text(titleLines, pageWidth / 2, 21, {
    align: "center",
  });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...gray);

  doc.text(
    `Gerado em: ${generatedAt}`,
    pageWidth - margin,
    39,
    { align: "right" }
  );

  doc.setDrawColor(...borderPurple);
  doc.setLineWidth(0.5);
  doc.line(margin, 47, pageWidth - margin, 47);

  // =========================
  // TÍTULO DO RELATÓRIO
  // =========================

  currentY = 62;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...dark);

  doc.text("Relatório de Sessão", margin, currentY);

  currentY += 7;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...gray);

  doc.text(
    "Resumo do desempenho durante a atividade.",
    margin,
    currentY
  );

  currentY += 13;

  // =========================
  // FUNÇÕES AUXILIARES
  // =========================

  const addSectionTitle = (title: string) => {
    if (currentY + 15 > pageHeight - 25) {
      doc.addPage();
      currentY = 22;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...darkPurple);

    doc.text(title, margin, currentY);

    currentY += 7;
  };

  const addTextCard = (title: string, content: string) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    const lines = doc.splitTextToSize(
      content || "Não informado.",
      contentWidth - 14
    );

    const cardHeight = Math.max(22, lines.length * 5 + 15);

    if (currentY + cardHeight > pageHeight - 25) {
      doc.addPage();
      currentY = 22;
    }

    doc.setFillColor(...lightPurple);
    doc.setDrawColor(...borderPurple);

    doc.roundedRect(
      margin,
      currentY,
      contentWidth,
      cardHeight,
      3,
      3,
      "FD"
    );

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...darkPurple);

    doc.text(title, margin + 7, currentY + 8);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(...dark);

    doc.text(lines, margin + 7, currentY + 15);

    currentY += cardHeight + 8;
  };

  const addMetricCard = (
    title: string,
    value: string,
    x: number,
    width: number
  ) => {
    doc.setFillColor(...lightPurple);
    doc.setDrawColor(...borderPurple);

    doc.roundedRect(
      x,
      currentY,
      width,
      28,
      3,
      3,
      "FD"
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...gray);

    doc.text(title, x + width / 2, currentY + 9, {
      align: "center",
    });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(...darkPurple);

    doc.text(value, x + width / 2, currentY + 20, {
      align: "center",
    });
  };

  // =========================
  // SOBRE O JOGO
  // =========================

  addSectionTitle("Sobre a atividade");

  addTextCard("Descrição", selectedJogo.sobre);

  // =========================
  // RESUMO DA SESSÃO
  // =========================

  addSectionTitle("Resumo do desempenho");

  const metricGap = 5;
  const metricWidth = (contentWidth - metricGap * 2) / 3;

  addMetricCard(
    "Tempo total",
    formattedDuration,
    margin,
    metricWidth
  );

  addMetricCard(
    "Total de erros",
    String(erros),
    margin + metricWidth + metricGap,
    metricWidth
  );

  addMetricCard(
    "Nível final",
    nivelFormatado(selectedJogo),
    margin + (metricWidth + metricGap) * 2,
    metricWidth
  );

  currentY += 37;

  // =========================
  // DETALHES DA SESSÃO
  // =========================

  addSectionTitle("Detalhes da sessão");

  addTextCard("Data e horário de início", formattedStart);

  addTextCard("Data e horário de término", formattedEnd);

  // =========================
  // DICAS UTILIZADAS
  // =========================

  if (selectedJogo.nome === "Nomeação de Boston") {
    addSectionTitle("Recursos de auxílio utilizados");

    addTextCard(
      "Dicas semânticas",
      `Quantidade de dicas solicitadas: ${dicaSemantica}`
    );

    addTextCard(
      "Dicas fonéticas",
      `Quantidade de dicas solicitadas: ${dicaFonetica}`
    );
  }

  // =========================
  // RODAPÉ
  // =========================

  const footerText =
    "Documento gerado automaticamente pelo sistema em fase de teste. Não deve ser utilizado como laudo.";

  const totalPages = doc.getNumberOfPages();

  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);

    doc.setDrawColor(...borderPurple);
    doc.line(
      margin,
      pageHeight - 19,
      pageWidth - margin,
      pageHeight - 19
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...gray);

    const footerLines = doc.splitTextToSize(
      footerText,
      contentWidth
    );

    doc.text(footerLines, pageWidth / 2, pageHeight - 12, {
      align: "center",
    });
  }

  // =========================
  // SALVAR
  // =========================

  const fileName = selectedJogo.nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .toLowerCase();

  doc.save(`relatorio_jogo_${fileName}.pdf`);
};

// Placeholder caso o sistema ainda não disponibilize o nível no relatório.
const nivelFormatado = (_selectedJogo: IJogos) => "Concluído";
