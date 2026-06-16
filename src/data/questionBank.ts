import type { CareStepId, MaturityLevel, ProductFocus } from "../types/lead";
import type { Persona } from "./personas";

export interface SmartQuestion {
  id: string;
  step: CareStepId;
  text: string;
  why: string;
  tags: string[];
  productConnection?: string;
  products?: ProductFocus[];
  maturity?: MaturityLevel[];
  personas?: Persona[];
  signals?: string[];
  commercialMoment?: "descobrir" | "aprofundar" | "validar-impacto" | "avancar" | "anti-demo";
}

export function inferProductConnection(question: SmartQuestion): string {
  const source = `${question.text} ${question.tags.join(" ")} ${question.signals?.join(" ") ?? ""}`.toLowerCase();
  if (/clima|engajamento|cultura/.test(source)) return "Mapa de Clima e Cultura";
  if (/okr|meta|objetivo/.test(source)) return "Objetivos e Metas";
  if (/pdi|desenvolvimento|learning|aprendizagem/.test(source)) return "Plano de Desenvolvimento e Aprendizagem";
  if (/analytics|dados|decisao|governanca/.test(source)) return "People Analytics";
  if (/sucessao/.test(source)) return "Mapa de Sucessao";
  if (/1:1/.test(source)) return "1:1s";
  if (/feedback|conversa/.test(source)) return "Feedbacks";
  if (/avaliacao|performance|desempenho|calibracao/.test(source)) return "Avaliacao de Desempenho";
  if (/planilha|manual|operacao|adesao|processo/.test(source)) return "Avaliacao de Desempenho e People Analytics";
  return "Suite Qulture.Rocks de Performance e Desenvolvimento";
}

export const smartQuestions: SmartQuestion[] = [
  {
    id: "c-pdi-current-flow",
    step: "C",
    text: "Quando alguem precisa se desenvolver hoje, como esse plano nasce e quem acompanha depois?",
    why: "Explora PDI sem perguntar apenas se existe ou nao existe.",
    tags: ["pdi", "desenvolvimento", "acompanhamento"],
    products: ["PDI"]
  },
  {
    id: "a-pdi-follow-through",
    step: "A",
    text: "O que costuma dificultar que os planos de desenvolvimento saiam do papel?",
    why: "Abre dor de execucao, lideranca e acompanhamento.",
    tags: ["pdi", "execucao", "lideranca"],
    products: ["PDI"]
  },
  {
    id: "r-pdi-value-open",
    step: "R",
    text: "Como seria um bom acompanhamento de desenvolvimento para lideres, RH e colaboradores?",
    why: "Faz o lead descrever valor esperado antes de demonstrar produto.",
    tags: ["pdi", "valor"],
    products: ["PDI"]
  },
  {
    id: "e-pdi-next-step",
    step: "E",
    text: "Quem precisaria validar essa forma de acompanhar desenvolvimento para o tema avancar internamente?",
    why: "Mapeia pessoas-chave em uma conversa de PDI.",
    tags: ["pdi", "pessoas-chave"],
    products: ["PDI"]
  },
  {
    id: "c-performance-cycle",
    step: "C",
    text: "Como voces avaliam desempenho hoje, desde combinados ate devolutiva para a pessoa?",
    why: "Mapeia ciclo completo de avaliacao sem resposta de sim ou nao.",
    tags: ["avaliacao", "desempenho", "ciclo"],
    products: ["Avaliacao de Desempenho"]
  },
  {
    id: "a-performance-decision",
    step: "A",
    text: "Que decisoes ficam mais dificeis quando o desempenho nao esta claro?",
    why: "Conecta avaliacao a decisao de pessoas.",
    tags: ["avaliacao", "decisao", "desempenho"],
    products: ["Avaliacao de Desempenho"]
  },
  {
    id: "c-feedback-routine",
    step: "C",
    text: "Como as conversas entre lider e liderado acontecem hoje fora dos momentos formais?",
    why: "Explora rotina de feedbacks e 1:1s sem pressupor processo.",
    tags: ["feedback", "1:1", "rotina"],
    products: ["1:1s"]
  },
  {
    id: "a-feedback-quality",
    step: "A",
    text: "Onde as conversas de feedback mais perdem qualidade: frequencia, preparo, registro ou continuidade?",
    why: "Ajuda a identificar o gargalo do ritual de conversa.",
    tags: ["feedback", "qualidade", "registro"],
    products: ["Feedbacks"]
  },
  {
    id: "r-feedback-behavior-change",
    step: "R",
    text: "Que tipo de mudanca nas conversas de feedback mostraria que os lideres evoluiram de verdade?",
    why: "Leva feedback para comportamento de lideranca, nao apenas registro.",
    tags: ["feedback", "lideranca", "mudanca"],
    products: ["Feedbacks"]
  },
  {
    id: "e-feedback-expand",
    step: "E",
    text: "Quem precisaria apoiar uma rotina de feedback para ela virar habito, e nao uma iniciativa isolada?",
    why: "Mapeia patrocinio e adesao para Feedbacks.",
    tags: ["feedback", "adesao", "pessoas-chave"],
    products: ["Feedbacks"]
  },
  {
    id: "c-one-on-one-cadence",
    step: "C",
    text: "Como os lideres acompanham cada pessoa entre um ciclo formal e outro?",
    why: "Posiciona 1:1s como rotina continua de acompanhamento.",
    tags: ["1:1", "acompanhamento", "lideranca"],
    products: ["1:1s"]
  },
  {
    id: "a-one-on-one-consistency",
    step: "A",
    text: "O que faz essas conversas perderem consistencia: agenda, preparo, qualidade da pauta ou falta de registro?",
    why: "Descobre o gargalo de uma rotina de 1:1s.",
    tags: ["1:1", "consistencia", "registro"],
    products: ["1:1s"]
  },
  {
    id: "r-one-on-one-value",
    step: "R",
    text: "Como uma rotina melhor de 1:1s ajudaria o lider a antecipar problemas antes da avaliacao formal?",
    why: "Conecta 1:1s a prevencao e acompanhamento.",
    tags: ["1:1", "prevencao", "avaliacao"],
    products: ["1:1s"]
  },
  {
    id: "c-climate-listening",
    step: "C",
    text: "Como voces escutam hoje o que colaboradores e lideres estao sentindo sobre a empresa?",
    why: "Abre conversa de clima e engajamento com linguagem simples.",
    tags: ["clima", "engajamento", "escuta"],
    products: ["Mapa de Clima e Cultura"]
  },
  {
    id: "a-climate-action",
    step: "A",
    text: "Depois que uma dor de clima aparece, como voces transformam isso em acao com lideres?",
    why: "Conecta pesquisa de clima a plano de acao.",
    tags: ["clima", "acao", "lideranca"],
    products: ["Mapa de Clima e Cultura"]
  },
  {
    id: "r-climate-leadership",
    step: "R",
    text: "Como voces gostariam que lideres usassem os dados de clima para mudar conversas e decisoes do dia a dia?",
    why: "Conecta clima a acao de lideranca.",
    tags: ["clima", "lideranca", "dados"],
    products: ["Mapa de Clima e Cultura"]
  },
  {
    id: "e-climate-action-plan",
    step: "E",
    text: "Quem deveria estar na proxima conversa para transformar o diagnostico de clima em plano de acao?",
    why: "Encaminha clima para execucao e responsabilizacao.",
    tags: ["clima", "plano de acao", "pessoas-chave"],
    products: ["Mapa de Clima e Cultura"]
  },
  {
    id: "c-goals-clarity",
    step: "C",
    text: "Como as metas sao combinadas, acompanhadas e revistas ao longo do ciclo?",
    why: "Explora objetivos e metas como rotina, nao como configuracao.",
    tags: ["metas", "objetivos", "acompanhamento"],
    products: ["Objetivos e Metas"]
  },
  {
    id: "a-goals-alignment",
    step: "A",
    text: "Onde a falta de clareza nas metas mais atrapalha: foco, prioridade, acompanhamento ou avaliacao?",
    why: "Mapeia impacto de metas no dia a dia.",
    tags: ["metas", "clareza", "prioridade"],
    products: ["Objetivos e Metas"]
  },
  {
    id: "r-goals-cadence",
    step: "R",
    text: "Como seria uma rotina de acompanhamento de metas que ajudasse o time a ajustar rota durante o ciclo?",
    why: "Explora Metas como gestao continua.",
    tags: ["metas", "acompanhamento", "rota"],
    products: ["Objetivos e Metas"]
  },
  {
    id: "e-goals-sponsors",
    step: "E",
    text: "Quais areas precisariam estar envolvidas para metas deixarem de ser um controle do RH e virarem rotina de gestao?",
    why: "Mapeia areas-chave para Objetivos e Metas.",
    tags: ["metas", "rotina", "areas"],
    products: ["Objetivos e Metas"]
  },
  {
    id: "c-people-data",
    step: "C",
    text: "Quais informacoes de pessoas voces gostariam de enxergar melhor para tomar decisao?",
    why: "Traduz dados de pessoas para decisao pratica.",
    tags: ["dados", "decisao", "relatorio"],
    products: ["People Analytics"]
  },
  {
    id: "a-people-data-impact",
    step: "A",
    text: "Que tipo de decisao hoje depende mais de percepcao do que de informacao organizada?",
    why: "Mostra impacto da falta de dados confiaveis.",
    tags: ["dados", "percepcao", "decisao"],
    products: ["People Analytics"]
  },
  {
    id: "r-people-data-story",
    step: "R",
    text: "Que historia sobre pessoas voces gostariam que os dados contassem com mais clareza?",
    why: "Traduz People Analytics para narrativa de decisao.",
    tags: ["dados", "historia", "decisao"],
    products: ["People Analytics"]
  },
  {
    id: "e-people-data-users",
    step: "E",
    text: "Quem usaria esses dados na pratica: RH, diretoria ou lideres?",
    why: "Identifica usuarios de People Analytics.",
    tags: ["dados", "usuarios", "pessoas-chave"],
    products: ["People Analytics"]
  },
  {
    id: "c-assessment-context",
    step: "C",
    text: "Em que momento voces precisam avaliar competencias ou potencial com mais profundidade?",
    why: "Posiciona Assessment para decisoes especificas.",
    tags: ["assessment", "competencias", "potencial"],
    products: ["Assessment"]
  },
  {
    id: "a-assessment-decision",
    step: "A",
    text: "Que decisoes ficam mais sensiveis quando falta clareza sobre competencias ou potencial das pessoas?",
    why: "Conecta Assessment a risco decisorio.",
    tags: ["assessment", "decisao", "competencias"],
    products: ["Assessment"]
  },
  {
    id: "r-assessment-criteria",
    step: "R",
    text: "Quais criterios ajudariam voces a avaliar pessoas de forma mais justa e comparavel?",
    why: "Explora qualidade e consistencia do Assessment.",
    tags: ["assessment", "criterios", "justica"],
    products: ["Assessment"]
  },
  {
    id: "e-assessment-scope",
    step: "E",
    text: "Qual grupo faria mais sentido avaliar primeiro para gerar aprendizado e decisao pratica?",
    why: "Define escopo inicial de Assessment.",
    tags: ["assessment", "escopo", "grupo"],
    products: ["Assessment"]
  },
  {
    id: "c-praise-culture",
    step: "C",
    text: "Como o reconhecimento acontece hoje quando alguem entrega bem ou vive os valores da empresa?",
    why: "Abre conversa sobre Elogios sem tratar como funcionalidade isolada.",
    tags: ["elogios", "reconhecimento", "valores"],
    products: ["Elogios"]
  },
  {
    id: "a-praise-gap",
    step: "A",
    text: "O que se perde quando boas entregas ou comportamentos positivos nao sao reconhecidos no momento certo?",
    why: "Conecta Elogios a cultura e engajamento.",
    tags: ["elogios", "cultura", "engajamento"],
    products: ["Elogios"]
  },
  {
    id: "r-praise-values",
    step: "R",
    text: "Como o reconhecimento poderia reforcar os comportamentos que a empresa quer ver mais?",
    why: "Mostra Elogios como reforco cultural.",
    tags: ["elogios", "comportamento", "valores"],
    products: ["Elogios"]
  },
  {
    id: "c-journeys-development",
    step: "C",
    text: "Quais grupos ou papeis precisam de uma jornada de desenvolvimento mais estruturada hoje?",
    why: "Abre Jornadas de Desenvolvimento por publico e necessidade.",
    tags: ["jornadas", "desenvolvimento", "publico"],
    products: ["Jornadas de Desenvolvimento"]
  },
  {
    id: "a-journeys-business-need",
    step: "A",
    text: "Que problema de negocio essa jornada precisaria resolver para ser prioridade?",
    why: "Conecta jornada customizada ao resultado esperado.",
    tags: ["jornadas", "negocio", "prioridade"],
    products: ["Jornadas de Desenvolvimento"]
  },
  {
    id: "r-journeys-experience",
    step: "R",
    text: "Como voces imaginam uma experiencia de desenvolvimento que combine conteudo, pratica e acompanhamento?",
    why: "Explora desenho da jornada antes da solucao.",
    tags: ["jornadas", "experiencia", "acompanhamento"],
    products: ["Jornadas de Desenvolvimento"]
  },
  {
    id: "c-lms-learning-operation",
    step: "C",
    text: "Como voces organizam hoje cursos, trilhas e historico de aprendizagem das pessoas?",
    why: "Mapeia operacao de LMS/LXP.",
    tags: ["lms", "lxp", "trilhas", "historico"],
    products: ["LMS e LXP"]
  },
  {
    id: "a-lms-engagement",
    step: "A",
    text: "Onde a aprendizagem mais perde forca: acesso ao conteudo, engajamento, acompanhamento ou ligacao com prioridades?",
    why: "Qualifica gargalo de plataforma de aprendizagem.",
    tags: ["lms", "engajamento", "aprendizagem"],
    products: ["LMS e LXP"]
  },
  {
    id: "r-lms-strategy",
    step: "R",
    text: "Como uma plataforma de aprendizagem ajudaria a transformar treinamento em rotina de desenvolvimento?",
    why: "Conecta LMS/LXP a desenvolvimento continuo.",
    tags: ["lms", "desenvolvimento", "rotina"],
    products: ["LMS e LXP"]
  },
  {
    id: "c-sapiencia-content",
    step: "C",
    text: "Quais temas de conteudo fariam mais diferenca para desenvolver lideres ou times agora?",
    why: "Posiciona Sapiencia como biblioteca de conteudos relevantes.",
    tags: ["sapiencia", "conteudo", "temas"],
    products: ["Sapiencia"]
  },
  {
    id: "a-sapiencia-curation",
    step: "A",
    text: "O que dificulta encontrar conteudos bons, curtos e aplicaveis para as necessidades do time?",
    why: "Explora dor de curadoria e qualidade de conteudo.",
    tags: ["sapiencia", "curadoria", "conteudo"],
    products: ["Sapiencia"]
  },
  {
    id: "r-sapiencia-use",
    step: "R",
    text: "Como voces usariam conteudos prontos dentro de trilhas, rituais de lideranca ou campanhas internas?",
    why: "Conecta Sapiencia a uso pratico.",
    tags: ["sapiencia", "trilhas", "lideranca"],
    products: ["Sapiencia"]
  },
  {
    id: "c-social-network-communication",
    step: "C",
    text: "Como a comunicacao interna chega hoje nas pessoas e como elas interagem com esses conteudos?",
    why: "Abre Rede Social Corporativa por comunicacao e engajamento.",
    tags: ["rede social", "comunicacao", "engajamento"],
    products: ["Rede Social Corporativa"]
  },
  {
    id: "a-social-network-participation",
    step: "A",
    text: "O que faz as pessoas participarem pouco das comunicacoes ou iniciativas internas?",
    why: "Mapeia barreiras de participacao.",
    tags: ["rede social", "participacao", "comunicacao"],
    products: ["Rede Social Corporativa"]
  },
  {
    id: "r-social-network-culture",
    step: "R",
    text: "Como uma rede interna poderia aproximar pessoas, cultura e aprendizagem no dia a dia?",
    why: "Conecta rede social a cultura e aprendizagem.",
    tags: ["rede social", "cultura", "aprendizagem"],
    products: ["Rede Social Corporativa"]
  },
  {
    id: "c-corporate-education-strategy",
    step: "C",
    text: "Quais prioridades do negocio precisam virar aprendizagem estruturada para os times?",
    why: "Posiciona Educacao Corporativa ligada a estrategia.",
    tags: ["educacao corporativa", "estrategia", "aprendizagem"],
    products: ["Educacao Corporativa"]
  },
  {
    id: "a-corporate-education-gap",
    step: "A",
    text: "Onde a educacao corporativa mais falha hoje: conteudo, desenho da jornada, escala ou acompanhamento?",
    why: "Qualifica a dor antes de sugerir fabrica, curadoria ou jornadas.",
    tags: ["educacao corporativa", "jornada", "conteudo"],
    products: ["Educacao Corporativa"]
  },
  {
    id: "r-corporate-education-design",
    step: "R",
    text: "Como seria uma jornada de aprendizagem conectada aos resultados que a empresa precisa entregar?",
    why: "Conecta educacao corporativa a resultado.",
    tags: ["educacao corporativa", "resultado", "jornada"],
    products: ["Educacao Corporativa"]
  },
  {
    id: "c-consulting-process",
    step: "C",
    text: "Que processo de pessoas voces querem desenhar ou revisar com mais seguranca agora?",
    why: "Abre consultoria por necessidade de desenho e orientacao.",
    tags: ["consultoria", "processo", "desenho"],
    products: ["Consultoria"]
  },
  {
    id: "a-consulting-capacity",
    step: "A",
    text: "O que torna esse desenho dificil de fazer apenas com o time interno?",
    why: "Qualifica necessidade de apoio consultivo.",
    tags: ["consultoria", "time interno", "apoio"],
    products: ["Consultoria"]
  },
  {
    id: "r-consulting-outcome",
    step: "R",
    text: "Que resultado concreto faria voces sentirem que a consultoria valeu o investimento?",
    why: "Alinha expectativa e sucesso da consultoria.",
    tags: ["consultoria", "resultado", "investimento"],
    products: ["Consultoria"]
  },
  {
    id: "c-learning-need",
    step: "C",
    text: "Como voces identificam quais aprendizados ou treinamentos cada pessoa precisa?",
    why: "Abre aprendizagem ligada a desenvolvimento, nao a catalogo de cursos.",
    tags: ["aprendizagem", "treinamento", "desenvolvimento"],
    products: ["LMS e LXP"]
  },
  {
    id: "a-learning-priority",
    step: "A",
    text: "Quando existe necessidade de treinamento, como voces decidem o que vira prioridade?",
    why: "Qualifica aprendizagem como problema de negocio.",
    tags: ["aprendizagem", "prioridade"],
    products: ["LMS e LXP"]
  },
  {
    id: "c-succession-map",
    step: "C",
    text: "Como voces identificam pessoas prontas para assumir novas responsabilidades?",
    why: "Explora sucessao em linguagem simples.",
    tags: ["sucessao", "prontidao", "talentos"],
    products: ["Mapa de Sucessao"]
  },
  {
    id: "a-succession-risk",
    step: "A",
    text: "Onde a falta de sucessores ou talentos preparados pode virar risco para a empresa?",
    why: "Conecta sucessao a risco de negocio.",
    tags: ["sucessao", "risco", "negocio"],
    products: ["Mapa de Sucessao"]
  },
  {
    id: "c-analyst-daily-work",
    step: "C",
    text: "Na pratica, o que voce precisa fazer hoje para tocar esse processo: planilha, cobranca de lider, consolidacao, comunicacao?",
    why: "Analista costuma conhecer a operacao real melhor do que o impacto executivo.",
    tags: ["persona", "analista", "operacao"],
    personas: ["Analista de RH"],
    commercialMoment: "descobrir"
  },
  {
    id: "c-analyst-who-asked",
    step: "C",
    text: "Essa busca comecou com voce, com alguem do RH ou com algum pedido da lideranca?",
    why: "Descobre se ha sponsor interno ou apenas pesquisa inicial.",
    tags: ["persona", "sponsor"],
    personas: ["Analista de RH"]
  },
  {
    id: "c-coordinator-process-owner",
    step: "C",
    text: "Qual parte do processo fica mais sob sua responsabilidade: desenhar, operar, cobrar lideres ou consolidar resultado?",
    why: "Coordenacao geralmente e dona da execucao e sabe onde trava.",
    tags: ["persona", "coordenacao", "processo"],
    personas: ["Coordenacao de RH"]
  },
  {
    id: "c-head-priority",
    step: "C",
    text: "Dentro das prioridades do RH neste semestre, onde gestao de desempenho entra?",
    why: "Lider de RH tende a conectar processo com prioridade da empresa.",
    tags: ["persona", "head", "prioridade"],
    personas: ["Lider de RH"]
  },
  {
    id: "c-ceo-business-trigger",
    step: "C",
    text: "O que fez esse tema chegar na sua agenda agora: crescimento, lideranca, baixa performance, retencao ou necessidade de escala?",
    why: "Fundador ou CEO responde melhor quando a conversa parte do negocio.",
    tags: ["persona", "ceo", "negocio"],
    personas: ["Fundador ou CEO"]
  },
  {
    id: "c-leader-routine",
    step: "C",
    text: "Na sua rotina como lider, onde a gestao de pessoas fica mais dificil: alinhar expectativa, dar feedback ou acompanhar desenvolvimento?",
    why: "Lideranca de area traz a dor do uso real, nao do processo formal.",
    tags: ["persona", "lideranca"],
    personas: ["Lideranca de area"]
  },
  {
    id: "c-low-leader-way",
    step: "C",
    text: "Hoje cada lider conduz feedback e alinhamento do proprio jeito ou existe alguma orientacao comum?",
    why: "Mapeia ausencia de processo sem soar como checklist.",
    tags: ["processo", "lideranca"],
    maturity: ["Baixa"],
    commercialMoment: "descobrir"
  },
  {
    id: "a-analyst-pain-proof",
    step: "A",
    text: "Que evidencias voce ja tem de que isso e uma dor real para o RH ou para os lideres?",
    why: "Ajuda analista a separar curiosidade de problema priorizado.",
    tags: ["persona", "analista", "evidencia"],
    personas: ["Analista de RH"],
    commercialMoment: "validar-impacto"
  },
  {
    id: "a-coordinator-adhesion",
    step: "A",
    text: "Quando o processo perde adesao, normalmente o problema esta no desenho, na comunicacao ou na cobranca dos lideres?",
    why: "Coordenacao consegue detalhar friccao de execucao.",
    tags: ["persona", "adesao"],
    personas: ["Coordenacao de RH"]
  },
  {
    id: "a-head-leadership-impact",
    step: "A",
    text: "O que voce gostaria que os lideres fizessem melhor depois de organizar esse processo?",
    why: "Lider de RH costuma comprar mudanca de comportamento, nao so ferramenta.",
    tags: ["persona", "lideranca", "impacto"],
    personas: ["Lider de RH"]
  },
  {
    id: "a-ceo-scale-risk",
    step: "A",
    text: "Se a empresa continuar crescendo sem uma rotina clara de performance, qual risco aparece primeiro?",
    why: "CEO tende a reagir a risco de escala e qualidade da lideranca.",
    tags: ["persona", "ceo", "escala"],
    personas: ["Fundador ou CEO"]
  },
  {
    id: "a-leader-team-impact",
    step: "A",
    text: "Quando expectativa ou feedback fica pouco claro, o impacto aparece mais em resultado, comportamento ou desenvolvimento do time?",
    why: "Lideranca de area qualifica impacto do dia a dia.",
    tags: ["persona", "lideranca", "impacto"],
    personas: ["Lideranca de area"]
  },
  {
    id: "c-low-underperformance",
    step: "C",
    text: "Quando alguem esta performando abaixo do esperado, como isso aparece para RH e lideranca?",
    why: "Revela visibilidade, rotina e impacto de performance.",
    tags: ["performance", "rotina"],
    maturity: ["Baixa"],
    signals: ["Dor de performance", "Maturidade baixa"]
  },
  {
    id: "r-analyst-internal-case",
    step: "R",
    text: "Para voce levar isso internamente, que argumento ajudaria mais: reduzir trabalho manual, melhorar adesao dos lideres ou organizar dados?",
    why: "Ajuda analista a virar ponte para sponsor interno.",
    tags: ["persona", "analista", "caso interno"],
    personas: ["Analista de RH"]
  },
  {
    id: "r-coordinator-value",
    step: "R",
    text: "Se o processo ficasse mais padronizado e menos manual, qual seria o ganho mais imediato para voce e para o RH?",
    why: "Coordenacao valoriza execucao mais fluida e menos retrabalho.",
    tags: ["persona", "coordenacao", "valor"],
    personas: ["Coordenacao de RH"]
  },
  {
    id: "r-head-value",
    step: "R",
    text: "Como voce descreveria o valor de uma rotina que ajude lideres a decidir e desenvolver melhor, alem de apenas fazer avaliacao?",
    why: "Testa valor estrategico com lider de RH.",
    tags: ["persona", "head", "valor"],
    personas: ["Lider de RH"]
  },
  {
    id: "r-ceo-value",
    step: "R",
    text: "Como voce conectaria clareza sobre desempenho e desenvolvimento da lideranca com os objetivos do negocio?",
    why: "Conecta Qulture.Rocks com escala e previsibilidade para CEO.",
    tags: ["persona", "ceo", "valor"],
    personas: ["Fundador ou CEO"]
  },
  {
    id: "r-leader-value",
    step: "R",
    text: "O que mudaria na rotina da lideranca se o acompanhamento das pessoas nao dependesse so de memoria e conversas soltas?",
    why: "Aproxima valor do cotidiano do gestor.",
    tags: ["persona", "lideranca", "valor"],
    personas: ["Lideranca de area"]
  },
  {
    id: "c-low-what-missing",
    step: "C",
    text: "O que voces sentem que falta hoje: clareza de expectativa, rotina de conversa ou historico registrado?",
    why: "Ajuda a separar dor de processo, lideranca e dados.",
    tags: ["clareza", "historico"],
    maturity: ["Baixa"]
  },
  {
    id: "e-analyst-stakeholder-map",
    step: "E",
    text: "Quem seria a melhor pessoa para validar prioridade e orcamento se fizer sentido avancarmos?",
    why: "Analista raramente decide sozinho; precisa mapear caminho.",
    tags: ["persona", "analista", "pessoas-chave"],
    personas: ["Analista de RH"],
    commercialMoment: "avancar"
  },
  {
    id: "e-coordinator-next-room",
    step: "E",
    text: "Quem voce envolveria na proxima conversa para conectar a dor operacional com a decisao de avancar?",
    why: "Coordenacao pode abrir porta para sponsor e usuario da dor.",
    tags: ["persona", "coordenacao", "pessoas-chave"],
    personas: ["Coordenacao de RH"]
  },
  {
    id: "e-head-decision-path",
    step: "E",
    text: "Se a hipotese fizer sentido, qual seria o caminho interno para avaliar isso: voce lidera, envolve CEO ou chama liderancas para validar?",
    why: "Lider de RH pode desenhar o processo de decisao.",
    tags: ["persona", "head", "decisao"],
    personas: ["Lider de RH"]
  },
  {
    id: "e-ceo-next-step",
    step: "E",
    text: "Qual formato de proxima conversa ajudaria mais: aprofundar impacto no negocio ou ver uma demonstracao aplicada ao cenario da empresa?",
    why: "Com CEO, o proximo passo deve respeitar tempo e foco executivo.",
    tags: ["persona", "ceo", "proximo passo"],
    personas: ["Fundador ou CEO"]
  },
  {
    id: "e-leader-rh-bridge",
    step: "E",
    text: "Quem de RH deveria entrar para conectar essa dor da lideranca com um processo da empresa?",
    why: "Lideranca de area normalmente influencia, mas precisa de RH.",
    tags: ["persona", "lideranca", "ponte"],
    personas: ["Lideranca de area"]
  },
  {
    id: "c-mid-where-stuck",
    step: "C",
    text: "O processo existe, mas onde ele mais trava: adesao dos lideres, operacao do RH ou uso dos dados?",
    why: "Qualifica maturidade media e onde esta a friccao real.",
    tags: ["adesao", "operacao", "dados"],
    maturity: ["Media"],
    signals: ["Processo manual", "Maturidade media"]
  },
  {
    id: "c-mid-after-cycle",
    step: "C",
    text: "O que acontece depois que a avaliacao termina?",
    why: "Mostra se a avaliacao gera desenvolvimento ou vira evento isolado.",
    tags: ["avaliacao", "desenvolvimento"],
    maturity: ["Media"],
    signals: ["Dor de performance", "Interesse em PDI"]
  },
  {
    id: "c-high-next-evolution",
    step: "C",
    text: "O que voces querem evoluir agora: governanca, analytics, sucessao ou conexao com desenvolvimento?",
    why: "Direciona conversa de conta madura para agenda estrategica.",
    tags: ["governanca", "analytics", "sucessao"],
    maturity: ["Alta"],
    signals: ["Maturidade alta"]
  },
  {
    id: "c-high-data-decisions",
    step: "C",
    text: "Quais decisoes sobre pessoas ainda dependem mais de percepcao do que de dados?",
    why: "Abre espaco para falar de dados de pessoas sem vender cedo.",
    tags: ["dados", "decisao"],
    maturity: ["Alta"],
    signals: ["People Analytics", "Maturidade alta"]
  },
  {
    id: "a-impact-founder",
    step: "A",
    text: "Se isso continuar do jeito que esta, que impacto chega na operacao ou no crescimento da empresa?",
    why: "Traduz dor de RH para impacto executivo.",
    tags: ["impacto", "negocio"],
    personas: ["Fundador ou CEO"],
    commercialMoment: "validar-impacto"
  },
  {
    id: "a-impact-people",
    step: "A",
    text: "Onde essa falta de clareza mais pesa para o RH: operacao, lideranca, dados ou confianca no processo?",
    why: "Ajuda RH a nomear a dor principal.",
    tags: ["rh", "impacto"],
    personas: ["Lider de RH", "Coordenacao de RH"],
    commercialMoment: "validar-impacto"
  },
  {
    id: "a-manual-cost",
    step: "A",
    text: "Quanto tempo do RH vai embora hoje consolidando planilhas, cobrando lideres ou organizando informacao manualmente?",
    why: "Quantifica custo operacional do processo manual.",
    tags: ["processo manual", "tempo"],
    signals: ["Processo manual"]
  },
  {
    id: "a-feedback-risk",
    step: "A",
    text: "Quando feedback nao acontece com consistencia, o que costuma aparecer depois: desalinhamento, baixa performance ou surpresa em avaliacao?",
    why: "Conecta feedback com consequencias observaveis.",
    tags: ["feedback", "risco"],
    signals: ["Interesse em feedback"]
  },
  {
    id: "a-climate-consequence",
    step: "A",
    text: "Quando clima ou engajamento aparece como dor, voces conseguem conectar isso com lideranca e rotina de gestao?",
    why: "Liga clima a comportamento de lideranca e gestao continua.",
    tags: ["clima", "lideranca"],
    signals: ["Dor de clima"]
  },
  {
    id: "a-no-priority",
    step: "A",
    text: "Esse tema esta na mesa para resolver agora ou ainda e uma exploracao para entender caminhos?",
    why: "Evita criar urgencia artificial e calibra follow-up.",
    tags: ["prioridade", "timing"],
    signals: ["Sem prioridade clara"],
    commercialMoment: "validar-impacto"
  },
  {
    id: "r-low-hypothesis",
    step: "R",
    text: "Como voce imagina uma rotina simples que ajude lideres e RH sem deixar o processo pesado?",
    why: "Testa hipotese de valor para baixa maturidade.",
    tags: ["hipotese", "baixa maturidade"],
    maturity: ["Baixa"]
  },
  {
    id: "r-mid-hypothesis",
    step: "R",
    text: "Onde voce enxerga mais oportunidade de evolucao: padronizar o processo, aumentar adesao ou melhorar o uso dos dados?",
    why: "Valida maturidade media e evita pitch generico.",
    tags: ["hipotese", "adesao"],
    maturity: ["Media"]
  },
  {
    id: "r-high-hypothesis",
    step: "R",
    text: "Qual evolucao faria mais diferenca agora: governanca, dados ou conexao entre desempenho e desenvolvimento?",
    why: "Ajusta proposta para empresa madura.",
    tags: ["hipotese", "governanca"],
    maturity: ["Alta"]
  },
  {
    id: "r-pdi-value",
    step: "R",
    text: "O que precisa acontecer para a avaliacao virar desenvolvimento acompanhado, e nao apenas uma foto do ciclo?",
    why: "Conecta PDI com execucao continua.",
    tags: ["pdi", "desenvolvimento"],
    signals: ["Interesse em PDI"]
  },
  {
    id: "r-okrs-value",
    step: "R",
    text: "Quando voces falam de metas, a dor esta mais em definir bem, acompanhar durante o ciclo ou conectar com avaliacao?",
    why: "Separa dor de metas da dor de avaliacao.",
    tags: ["okr", "metas"],
    signals: ["Interesse em OKRs/metas"]
  },
  {
    id: "e-stakeholders",
    step: "E",
    text: "Quem precisa participar da proxima conversa para ela nao virar uma demonstracao bonita, mas sem decisao depois?",
    why: "Mapeia pessoas-chave sem soar burocratico.",
    tags: ["pessoas-chave", "decisao"],
    commercialMoment: "avancar"
  },
  {
    id: "e-anti-demo",
    step: "E",
    text: "Antes de eu sugerir uma demonstracao, qual cenario voces gostariam de ver para a conversa ser realmente util?",
    why: "Evita demonstracao cedo demais e define criterio de sucesso.",
    tags: ["demonstracao", "criterio"],
    commercialMoment: "anti-demo"
  },
  {
    id: "e-budget",
    step: "E",
    text: "Se voces encontrarem uma solucao que faca sentido, ja existe algum caminho interno para priorizar investimento?",
    why: "Abre orcamento com naturalidade.",
    tags: ["orcamento", "priorizacao"],
    signals: ["Sem orcamento", "Orcamento mapeado"]
  },
  {
    id: "e-no-decision-maker",
    step: "E",
    text: "Quem alem de voce sentiria a dor no dia a dia e quem precisaria validar uma mudanca desse tipo?",
    why: "Ajuda quando ainda nao ha decisor envolvido.",
    tags: ["decisor", "pessoas-chave"],
    signals: ["Sem decisor"],
    personas: ["Analista de RH"]
  },
  {
    id: "e-timing",
    step: "E",
    text: "Existe algum marco nos proximos meses que torna esse tema mais urgente, como ciclo, planejamento ou mudanca de lideranca?",
    why: "Valida timing real.",
    tags: ["urgencia", "timing"],
    signals: ["Urgencia", "Sem prioridade clara"]
  }
];
