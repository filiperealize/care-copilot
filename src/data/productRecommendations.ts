import type { MaturityLevel } from "../types/lead";

export const productRecommendations: Record<MaturityLevel, string[]> = {
  Baixa: ["Avaliacao de Desempenho simples", "Feedbacks", "1:1s", "PDI basico", "Pesquisa de Clima"],
  Media: ["Avaliacao de Desempenho", "Feedbacks", "1:1s", "PDI", "Objetivos e Metas", "Dados de Pessoas"],
  Alta: ["Avaliacao avancada", "Mapeamento de competencias", "Dados de Pessoas", "PDI", "Plataforma de aprendizagem", "Sucessao", "Clima e Lideranca"]
};
