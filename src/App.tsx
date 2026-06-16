import { useMemo, useState } from "react";
import type { CareStepId, ConfidenceLevel, HubspotExtraction, Lead, LeadPriority, LeadStatus, ProductFocus } from "./types/lead";
import { careSteps, maturityHypotheses } from "./data/careQuestions";
import { productFocusOptions } from "./data/productFocus";
import { extractTextFromImage } from "./services/ocrService";
import { parseHubspotText } from "./services/hubspotParser";
import { buildAskedQuestionsSummary, buildExecutiveSummary, buildFollowUp, buildHubspotSummary } from "./services/crmSummaryService";
import { getFallbackQuestions, getPersonaProfile, getRecommendedQuestions, getSupportQuestions, inferPersona } from "./services/questionRecommendationService";
import { useLeadStore } from "./store/useLeadStore";

type View = "dashboard" | "import" | "review" | "care" | "summary";

const statusOptions: LeadStatus[] = ["Novo", "Em conversa", "Qualificado", "Nutrir", "Descartado"];
const priorityOptions: LeadPriority[] = ["Alta", "Media", "Baixa"];
const todayString = () => new Date().toISOString().slice(0, 10);

const emptyExtraction: HubspotExtraction = {
  companyName: "",
  domain: "",
  segment: "",
  employeeCount: "",
  contactName: "",
  contactRole: "",
  email: "",
  phone: "",
  leadSource: "",
  pipelineStage: "",
  owner: "",
  createdAt: "",
  lastActivity: "",
  productInterest: "",
  crmNotes: "",
  detectedPains: [],
  detectedSignals: [],
  confidenceByField: {
    companyName: "Baixa",
    domain: "Baixa",
    segment: "Baixa",
    employeeCount: "Baixa",
    contactName: "Baixa",
    contactRole: "Baixa",
    email: "Baixa",
    phone: "Baixa",
    leadSource: "Baixa",
    pipelineStage: "Baixa",
    owner: "Baixa",
    createdAt: "Baixa",
    lastActivity: "Baixa",
    productInterest: "Baixa",
    crmNotes: "Baixa",
    detectedPains: "Baixa",
    detectedSignals: "Baixa"
  }
};

const fieldLabels: Partial<Record<keyof HubspotExtraction, string>> = {
  companyName: "Nome da empresa",
  domain: "Dominio",
  segment: "Segmento",
  employeeCount: "Numero de colaboradores",
  contactName: "Nome do contato",
  contactRole: "Cargo do contato",
  email: "E-mail",
  phone: "Telefone",
  leadSource: "Fonte do lead",
  pipelineStage: "Etapa do funil",
  owner: "Responsavel",
  createdAt: "Data de criacao",
  lastActivity: "Ultima atividade",
  productInterest: "Produto de interesse",
  crmNotes: "Notas do CRM",
  detectedPains: "Dores mencionadas",
  detectedSignals: "Sinais detectados"
};

function cls(...values: Array<string | false | undefined>) {
  return values.filter(Boolean).join(" ");
}

function Badge({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "blue" | "green" | "amber" | "red" | "neutral" }) {
  const tones = {
    blue: "bg-[#FCEAF6] text-care-blue border-[#F2C8E5]",
    green: "bg-care-teal/30 text-care-blue border-care-teal",
    amber: "bg-amber-50 text-care-amber border-amber-100",
    red: "bg-red-50 text-care-red border-red-100",
    neutral: "bg-slate-50 text-slate-700 border-slate-200"
  };
  return <span className={cls("inline-flex items-center rounded-md border px-2 py-1 text-xs font-semibold", tones[tone])}>{children}</span>;
}

function Button({ children, variant = "primary", ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  const variants = {
    primary: "bg-care-blue text-white shadow-sm hover:bg-care-wineDark",
    secondary: "bg-white text-care-blue border border-care-blue hover:bg-[#FCEAF6]",
    ghost: "bg-transparent text-care-blue hover:bg-[#FCEAF6]",
    danger: "bg-red-50 text-care-red hover:bg-red-100"
  };
  return (
    <button {...props} className={cls("rounded-md px-3 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50", variants[variant], props.className)}>
      {children}
    </button>
  );
}

function Header({ view, setView }: { view: View; setView: (view: View) => void }) {
  return (
    <header className="border-b border-line bg-white text-ink">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-care-blue text-2xl font-black text-white">Q</div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-care-blue">Qulture Rocks | pre-vendas</p>
            <h1 className="text-2xl font-bold text-care-blue">CARE Copilot</h1>
          </div>
        </div>
        <nav className="flex flex-wrap gap-2">
          {[
            ["dashboard", "Minha fila"],
            ["import", "Novo lead"]
          ].map(([id, label]) => (
            <Button key={id} variant={view === id ? "primary" : "secondary"} onClick={() => setView(id as View)}>
              {label}
            </Button>
          ))}
        </nav>
      </div>
    </header>
  );
}

function Dashboard({ setView, openLead }: { setView: (view: View) => void; openLead: (lead: Lead, view: View) => void }) {
  const { leads, deleteLead, updateLead } = useLeadStore();
  const today = todayString();
  const activeLeads = leads.filter((lead) => !["Qualificado", "Descartado"].includes(lead.status));
  const dueToday = activeLeads.filter((lead) => (lead.nextActionDate || today) <= today);
  const hotLeads = activeLeads.filter((lead) => (lead.priority ?? "Media") === "Alta" || lead.icpClassification === "Forte");
  const discoveryLeads = activeLeads.filter((lead) => lead.status === "Em conversa");
  const priorityRank: Record<LeadPriority, number> = { Alta: 0, Media: 1, Baixa: 2 };
  const sortedLeads = [...leads].sort((a, b) => {
    const priorityDiff = priorityRank[a.priority ?? "Media"] - priorityRank[b.priority ?? "Media"];
    if (priorityDiff !== 0) return priorityDiff;
    return String(a.nextActionDate || today).localeCompare(String(b.nextActionDate || today));
  });

  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <section className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-ink">Minha fila de qualificacao</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">Use esta tela todos os dias para decidir quem abordar, qual conversa conduzir e qual proxima acao registrar no HubSpot.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => setView("import")}>Adicionar lead</Button>
          <Button variant="secondary" onClick={() => setView("import")}>Colar HubSpot</Button>
          <Button variant="secondary" onClick={() => setView("import")}>Importar print</Button>
        </div>
      </section>

      <section className="mb-5 grid gap-3 md:grid-cols-4">
        {[
          ["Para agir hoje", dueToday.length, "Leads com proxima acao vencendo hoje."],
          ["Em conversa", discoveryLeads.length, "Conversas abertas para entender melhor a necessidade."],
          ["Alta prioridade", hotLeads.length, "Contas com fit forte ou prioridade alta."],
          ["Base ativa", activeLeads.length, "Leads ainda nao finalizados."]
        ].map(([label, value, help]) => (
          <article key={label} className="rounded-lg border border-line bg-white p-4 shadow-soft">
            <p className="text-xs font-bold uppercase text-slate-500">{label}</p>
            <strong className="mt-2 block text-3xl text-ink">{value}</strong>
            <p className="mt-1 text-xs text-slate-500">{help}</p>
          </article>
        ))}
      </section>

      <section className="mb-5 rounded-lg border border-line bg-white p-4 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-ink">Plano do dia</h3>
            <p className="text-sm text-slate-600">Comece pelos leads vencidos ou de prioridade alta. Abra a qualificacao, conduza C.A.R.E e salve a proxima acao.</p>
          </div>
          {dueToday[0] && <Button onClick={() => openLead(dueToday[0], "care")}>Abrir proximo lead</Button>}
        </div>
      </section>

      <section className="mb-5 grid gap-3 md:grid-cols-4">
        {[ 
          ["Diagnostico", "Entender desempenho, clima, metas e dados."],
          ["Desenvolvimento", "Conectar feedbacks, 1:1s e PDI a planos de acao."],
          ["Educacao corporativa", "Mapear necessidade de aprendizagem e trilhas."],
          ["Consultoria", "Apoiar desenho de processo e ciclo de desempenho."]
        ].map(([title, text]) => (
          <article key={title} className="rounded-lg border border-care-blue bg-care-blue p-4 text-white shadow-soft">
            <div className="mb-3 h-1.5 w-12 rounded-full bg-care-teal" />
            <h3 className="font-bold text-white">{title}</h3>
            <p className="mt-2 text-sm text-white/90">{text}</p>
          </article>
        ))}
      </section>

      <div className="overflow-hidden rounded-lg border border-line bg-white shadow-soft">
        <div className="grid min-w-[1240px] grid-cols-[1.2fr_1fr_.7fr_.7fr_.8fr_1.2fr_.9fr_1.2fr] gap-3 border-b border-care-blue bg-care-blue px-4 py-3 text-xs font-bold uppercase text-white">
          <span>Conta</span><span>Contato</span><span>ICP</span><span>Prioridade</span><span>Status</span><span>Proxima acao</span><span>Quando</span><span>Operacao</span>
        </div>
        <div className="overflow-x-auto">
          {sortedLeads.map((lead) => (
            <article key={lead.id} className="grid min-w-[1240px] grid-cols-[1.2fr_1fr_.7fr_.7fr_.8fr_1.2fr_.9fr_1.2fr] items-center gap-3 border-b border-line px-4 py-4 text-sm last:border-b-0">
              <button className="text-left" onClick={() => openLead(lead, "care")}>
                <strong className="block text-ink">{lead.companyName}</strong>
                <span className="text-xs text-slate-500">{lead.segment || "Segmento a mapear"} - {lead.employeeCount || "?"} colabs</span>
              </button>
              <span>{lead.contactName}<small className="block text-slate-500">{lead.contactRole}</small></span>
              <span><Badge tone={lead.icpClassification === "Forte" ? "green" : lead.icpClassification === "Medio" ? "amber" : "red"}>{lead.icpScore} - {lead.icpClassification}</Badge></span>
              <select className="rounded-md border border-line bg-white px-2 py-2 text-xs" value={lead.priority ?? "Media"} onChange={(event) => updateLead(lead.id, { priority: event.target.value as LeadPriority })}>
                {priorityOptions.map((priority) => <option key={priority}>{priority}</option>)}
              </select>
              <select className="rounded-md border border-line bg-white px-2 py-2 text-xs" value={lead.status} onChange={(event) => updateLead(lead.id, { status: event.target.value as LeadStatus })}>
                {statusOptions.map((status) => <option key={status}>{status}</option>)}
              </select>
              <input className="rounded-md border border-line px-2 py-2 text-xs" value={lead.nextAction || lead.recommendedNextStep} onChange={(event) => updateLead(lead.id, { nextAction: event.target.value })} />
              <input className="rounded-md border border-line px-2 py-2 text-xs" type="date" value={lead.nextActionDate || today} onChange={(event) => updateLead(lead.id, { nextActionDate: event.target.value })} />
              <div className="flex flex-wrap gap-1">
                <Button variant="primary" onClick={() => openLead(lead, "care")}>Qualificar</Button>
                <Button variant="ghost" onClick={() => openLead(lead, "summary")}>Nota</Button>
                <Button variant="danger" onClick={() => deleteLead(lead.id)}>Excluir</Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}

function ImportLead({ setView, setExtraction }: { setView: (view: View) => void; setExtraction: (extraction: HubspotExtraction) => void }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [isOcrRunning, setIsOcrRunning] = useState(false);
  const [pasteHint, setPasteHint] = useState("Clique aqui e use Ctrl+V para colar um print do HubSpot.");

  function review(extraction: HubspotExtraction) {
    setExtraction(extraction);
    setView("review");
  }

  async function runOcr() {
    if (!image) return;
    setIsOcrRunning(true);
    try {
      const extracted = await extractTextFromImage(image);
      review(parseHubspotText(extracted));
    } finally {
      setIsOcrRunning(false);
    }
  }

  function setImageFile(file: File | null) {
    setImage(file);
    setPreview(file ? URL.createObjectURL(file) : "");
    setPasteHint(file ? "Print carregado. Agora extraia as informacoes." : "Clique aqui e use Ctrl+V para colar um print do HubSpot.");
  }

  function handlePaste(event: React.ClipboardEvent<HTMLDivElement>) {
    const pastedImage = Array.from(event.clipboardData.items)
      .find((item) => item.type.startsWith("image/"))
      ?.getAsFile();

    if (!pastedImage) {
      setPasteHint("Nao encontrei imagem no clipboard. Copie o print e tente Ctrl+V novamente.");
      return;
    }

    setImageFile(new File([pastedImage], `hubspot-print-${Date.now()}.png`, { type: pastedImage.type || "image/png" }));
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <h2 className="text-xl font-bold text-ink">Adicionar lead na fila</h2>
      <p className="mt-1 text-sm text-slate-600">Entre com dados do HubSpot, revise a extracao e transforme isso em uma qualificacao ativa.</p>
      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <h3 className="font-bold text-ink">Preencher manualmente</h3>
          <p className="mt-2 text-sm text-slate-600">Crie um lead mesmo sem dados completos e complete durante a conversa.</p>
          <Button className="mt-4" onClick={() => review(emptyExtraction)}>Comecar</Button>
        </div>
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft lg:col-span-1">
          <h3 className="font-bold text-ink">Colar texto do HubSpot</h3>
          <textarea className="mt-3 h-48 w-full rounded-md border border-line p-3 text-sm outline-care-blue" value={text} onChange={(event) => setText(event.target.value)} placeholder="Cole propriedades, notas e atividades do HubSpot..." />
          <Button className="mt-3" disabled={!text.trim()} onClick={() => review(parseHubspotText(text))}>Analisar e revisar</Button>
        </div>
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <h3 className="font-bold text-ink">Enviar print do HubSpot</h3>
          <div
            className="mt-3 rounded-lg border border-dashed border-line bg-slate-50 p-4 outline-care-blue focus:border-care-blue focus:bg-blue-50"
            onPaste={handlePaste}
            tabIndex={0}
          >
            <p className="text-sm font-semibold text-ink">Cole o print direto aqui</p>
            <p className="mt-1 text-xs text-slate-600">{pasteHint}</p>
          </div>
          <input className="mt-3 w-full text-sm" type="file" accept="image/png,image/jpeg,image/jpg" onChange={(event) => setImageFile(event.target.files?.[0] ?? null)} />
          {preview && <img className="mt-3 max-h-52 w-full rounded-md border border-line object-contain" src={preview} alt="Preview do print do HubSpot" />}
          <Button className="mt-3" disabled={!image || isOcrRunning} onClick={runOcr}>{isOcrRunning ? "Extraindo..." : "Extrair informacoes"}</Button>
        </div>
      </section>
    </main>
  );
}

function EditableField({ field, extraction, setExtraction }: { field: keyof HubspotExtraction; extraction: HubspotExtraction; setExtraction: (next: HubspotExtraction) => void }) {
  if (field === "confidenceByField") return null;
  const value = extraction[field];
  const confidence = extraction.confidenceByField[field as keyof HubspotExtraction["confidenceByField"]];
  const low = confidence === "Baixa";
  const stringValue = Array.isArray(value) ? value.join(", ") : String(value ?? "");

  function update(nextValue: string) {
    const parsed = field === "employeeCount" ? (nextValue ? Number(nextValue) : "") : ["detectedPains", "detectedSignals"].includes(field) ? nextValue.split(",").map((item) => item.trim()).filter(Boolean) : nextValue;
    setExtraction({ ...extraction, [field]: parsed, confidenceByField: { ...extraction.confidenceByField, [field]: nextValue ? "Alta" as ConfidenceLevel : "Baixa" as ConfidenceLevel } });
  }

  return (
    <label className={cls("block rounded-lg border p-3", low ? "border-amber-300 bg-amber-50" : "border-line bg-white")}>
      <span className="mb-1 flex items-center justify-between gap-3 text-xs font-bold uppercase text-slate-500">
        {fieldLabels[field]} <Badge tone={low ? "amber" : confidence === "Alta" ? "green" : "blue"}>{confidence}</Badge>
      </span>
      {field === "crmNotes" ? (
        <textarea className="min-h-24 w-full bg-transparent text-sm outline-none" value={stringValue} onChange={(event) => update(event.target.value)} />
      ) : (
        <input className="w-full bg-transparent text-sm outline-none" value={stringValue} onChange={(event) => update(event.target.value)} />
      )}
    </label>
  );
}

function ReviewExtraction({ extraction, setExtraction, setView, onConfirm }: { extraction: HubspotExtraction; setExtraction: (extraction: HubspotExtraction) => void; setView: (view: View) => void; onConfirm: () => void }) {
  const fields = Object.keys(fieldLabels) as Array<keyof HubspotExtraction>;
  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-ink">Revisar antes de colocar na fila</h2>
          <p className="mt-1 text-sm text-slate-600">A extracao automatica e apenas um ponto de partida. Ajuste os campos criticos antes de qualificar.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onConfirm}>Salvar lead e qualificar</Button>
          <Button variant="secondary" onClick={() => setExtraction(parseHubspotText(extraction.crmNotes))}>Reprocessar</Button>
          <Button variant="secondary" onClick={() => setView("import")}>Voltar</Button>
        </div>
      </div>
      <section className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {fields.map((field) => <EditableField key={field} field={field} extraction={extraction} setExtraction={setExtraction} />)}
      </section>
    </main>
  );
}

function CareCopilot({ lead, setView }: { lead: Lead; setView: (view: View) => void }) {
  const [active, setActive] = useState<CareStepId>("C");
  const { leads, updateCareNote, updateLead, toggleAskedQuestion } = useLeadStore();
  const liveLead = leads.find((item) => item.id === lead.id) ?? lead;
  const step = careSteps.find((item) => item.id === active)!;
  const index = careSteps.findIndex((item) => item.id === active);
  const persona = inferPersona(liveLead);
  const personaProfile = getPersonaProfile(liveLead);
  const recommendedQuestions = getRecommendedQuestions(liveLead, active);
  const supportQuestions = getSupportQuestions(liveLead, active);
  const fallbackQuestions = getFallbackQuestions(active);
  const nextQuestion = recommendedQuestions[0]?.text ?? fallbackQuestions[0]?.text ?? step.questions[0];
  const askedInStep = (liveLead.askedQuestions ?? []).filter((question) => question.step === active);
  const isQuestionAsked = (id: string) => (liveLead.askedQuestions ?? []).some((question) => question.id === id);

  function toggleQuestion(question: { id: string; step: CareStepId; text: string; productConnection?: string }) {
    toggleAskedQuestion(liveLead.id, {
      id: question.id,
      step: question.step,
      text: question.text,
      productConnection: question.productConnection
    });
  }

  function next() {
    if (index < careSteps.length - 1) {
      setActive(careSteps[index + 1].id);
      updateLead(liveLead.id, { status: "Em conversa" });
      return;
    }

    updateLead(liveLead.id, {
      status: "Qualificado",
      nextAction: liveLead.recommendedNextStep,
      nextActionDate: todayString()
    });
    setView("summary");
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-ink">Qualificacao ativa: {liveLead.companyName}</h2>
          <p className="mt-1 text-sm text-slate-600">{liveLead.contactName} - {liveLead.contactRole} - ICP {liveLead.icpScore}/100 - Maturidade {liveLead.maturity} - Persona provavel: {persona}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setView("dashboard")}>Voltar para fila</Button>
          <Button variant="secondary" onClick={() => setView("summary")}>Nota HubSpot</Button>
        </div>
      </div>

      <section className="mt-5 grid gap-4 lg:grid-cols-4">
        <article className="rounded-lg border border-line bg-white p-4 shadow-soft">
          <p className="text-xs font-bold uppercase text-slate-500">Prioridade</p>
          <select className="mt-2 w-full rounded-md border border-line bg-white px-2 py-2 text-sm" value={liveLead.priority ?? "Media"} onChange={(event) => updateLead(liveLead.id, { priority: event.target.value as LeadPriority })}>
            {priorityOptions.map((priority) => <option key={priority}>{priority}</option>)}
          </select>
        </article>
        <article className="rounded-lg border border-line bg-white p-4 shadow-soft">
          <p className="text-xs font-bold uppercase text-slate-500">Status</p>
          <select className="mt-2 w-full rounded-md border border-line bg-white px-2 py-2 text-sm" value={liveLead.status} onChange={(event) => updateLead(liveLead.id, { status: event.target.value as LeadStatus })}>
            {statusOptions.map((status) => <option key={status}>{status}</option>)}
          </select>
        </article>
        <article className="rounded-lg border border-line bg-white p-4 shadow-soft">
          <p className="text-xs font-bold uppercase text-slate-500">Foco da conversa</p>
          <select className="mt-2 w-full rounded-md border border-line bg-white px-2 py-2 text-sm" value={liveLead.productFocus ?? "Geral"} onChange={(event) => updateLead(liveLead.id, { productFocus: event.target.value as ProductFocus })}>
            {productFocusOptions.map((product) => <option key={product}>{product}</option>)}
          </select>
        </article>
        <article className="rounded-lg border border-line bg-white p-4 shadow-soft lg:col-span-1">
          <p className="text-xs font-bold uppercase text-slate-500">Proxima acao</p>
          <div className="mt-2 grid gap-2">
            <input className="rounded-md border border-line px-3 py-2 text-sm" value={liveLead.nextAction || liveLead.recommendedNextStep} onChange={(event) => updateLead(liveLead.id, { nextAction: event.target.value })} />
            <input className="rounded-md border border-line px-3 py-2 text-sm" type="date" value={liveLead.nextActionDate || todayString()} onChange={(event) => updateLead(liveLead.id, { nextActionDate: event.target.value })} />
          </div>
        </article>
      </section>

      <section className="mt-5 grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
        <article className="rounded-lg border border-line bg-white p-4 shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase text-care-teal">Como conversar com esta persona</p>
              <h3 className="mt-1 text-lg font-bold text-ink">{personaProfile.persona}</h3>
            </div>
            <Badge tone="blue">{personaProfile.bestTone}</Badge>
          </div>
          <p className="mt-3 text-sm text-slate-700">{personaProfile.roleInSmallBusiness}</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="rounded-md bg-slate-50 p-3">
              <p className="text-xs font-bold uppercase text-slate-500">Geralmente sabe</p>
              <ul className="mt-2 space-y-1 text-sm text-slate-700">
                {personaProfile.usuallyKnows.map((item) => <li key={item}>- {item}</li>)}
              </ul>
            </div>
            <div className="rounded-md bg-slate-50 p-3">
              <p className="text-xs font-bold uppercase text-slate-500">Pode nao saber</p>
              <ul className="mt-2 space-y-1 text-sm text-slate-700">
                {personaProfile.mayNotKnow.map((item) => <li key={item}>- {item}</li>)}
              </ul>
            </div>
          </div>
        </article>
        <article className="rounded-lg border border-line bg-white p-4 shadow-soft">
          <p className="text-xs font-bold uppercase text-slate-500">Objetivo com essa pessoa</p>
          <p className="mt-2 text-sm text-slate-700">{personaProfile.conversationGoal}</p>
          <p className="mt-4 text-xs font-bold uppercase text-slate-500">Risco comercial</p>
          <p className="mt-2 text-sm text-slate-700">{personaProfile.commercialRisk}</p>
        </article>
      </section>

      <div className="mt-5 grid grid-cols-4 gap-2">
        {careSteps.map((item, itemIndex) => (
          <button key={item.id} className={cls("rounded-md border px-3 py-3 text-left text-sm font-bold", item.id === active ? "border-care-blue bg-[#FCEAF6] text-care-blue" : itemIndex < index ? "border-care-teal bg-care-teal/20 text-care-blue" : "border-line bg-white text-slate-600")} onClick={() => setActive(item.id)}>
            {item.title}
          </button>
        ))}
      </div>

      <section className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_.9fr]">
        <div className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <p className="text-xs font-bold uppercase text-care-teal">Objetivo da conversa</p>
          <h3 className="mt-1 text-2xl font-bold text-ink">{step.name}</h3>
          <p className="mt-2 text-slate-700">{step.objective}</p>
          <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50 p-4">
            <p className="text-xs font-bold uppercase text-care-blue">Abertura sugerida</p>
            <p className="mt-2 text-sm text-ink">{step.opening}</p>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-[1.15fr_.85fr]">
            <div>
              <p className="text-sm font-bold text-ink">{liveLead.productFocus === "Geral" ? "Perguntas recomendadas agora" : `Perguntas de ${liveLead.productFocus}`}</p>
              <div className="mt-2 space-y-2">
                {recommendedQuestions.map((question) => (
                  <button
                    key={question.id}
                    className={cls(
                      "block w-full rounded-md border p-3 text-left text-sm transition hover:border-care-blue",
                      isQuestionAsked(question.id) ? "border-care-blue bg-[#FCEAF6] shadow-sm" : "border-line bg-white"
                    )}
                    onClick={() => toggleQuestion(question)}
                  >
                    <span className="mb-2 flex items-start justify-between gap-3">
                      <strong className="block text-ink">{question.text}</strong>
                      <span className="flex shrink-0 flex-col items-end gap-1">
                        {question.products?.includes(liveLead.productFocus) && liveLead.productFocus !== "Geral" && <span className="rounded-md bg-care-teal px-2 py-1 text-xs font-bold text-care-blue">Produto</span>}
                        <span className={cls("rounded-md px-2 py-1 text-xs font-bold", isQuestionAsked(question.id) ? "bg-care-blue text-white" : "bg-slate-100 text-slate-500")}>
                          {isQuestionAsked(question.id) ? "Feita" : "Marcar"}
                        </span>
                      </span>
                    </span>
                    <span className="mt-1 block text-xs text-slate-500">{question.why}</span>
                    <span className="mt-2 inline-flex rounded-md bg-care-teal/30 px-2 py-1 text-xs font-semibold text-care-blue">Conecta com: {question.productConnection}</span>
                  </button>
                ))}
              </div>
              {liveLead.productFocus !== "Geral" && supportQuestions.length > 0 && (
                <>
                  <p className="mt-4 text-sm font-bold text-ink">Perguntas de apoio</p>
                  <div className="mt-2 space-y-2">
                    {supportQuestions.map((question) => (
                      <button
                        key={question.id}
                        className={cls(
                          "block w-full rounded-md border p-3 text-left text-sm hover:border-care-blue",
                          isQuestionAsked(question.id) ? "border-care-blue bg-[#FCEAF6] text-ink" : "border-slate-200 bg-slate-50 text-slate-700"
                        )}
                        onClick={() => toggleQuestion(question)}
                      >
                        <span className="flex items-start justify-between gap-3">
                          <span>{question.text}</span>
                          <span className={cls("shrink-0 rounded-md px-2 py-1 text-xs font-bold", isQuestionAsked(question.id) ? "bg-care-blue text-white" : "bg-white text-slate-500")}>
                            {isQuestionAsked(question.id) ? "Feita" : "Marcar"}
                          </span>
                        </span>
                        <span className="mt-1 block text-xs text-slate-500">{question.why}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
              <p className="mt-4 text-sm font-bold text-ink">Perguntas base</p>
              <div className="mt-2 space-y-2">
                {fallbackQuestions.map((question) => (
                  <button
                    key={question.id}
                    className={cls(
                      "block w-full rounded-md border p-3 text-left text-sm hover:border-care-blue",
                      isQuestionAsked(question.id) ? "border-care-blue bg-[#FCEAF6] text-ink" : "border-slate-200 bg-slate-50 text-slate-700"
                    )}
                    onClick={() => toggleQuestion(question)}
                  >
                    <span className="flex items-start justify-between gap-3">
                      <span>{question.text}</span>
                      <span className={cls("shrink-0 rounded-md px-2 py-1 text-xs font-bold", isQuestionAsked(question.id) ? "bg-care-blue text-white" : "bg-white text-slate-500")}>
                        {isQuestionAsked(question.id) ? "Feita" : "Marcar"}
                      </span>
                    </span>
                    <span className="mt-2 inline-flex rounded-md bg-white px-2 py-1 text-xs font-semibold text-care-blue">Conecta com: {question.productConnection}</span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-bold text-ink">Microfrases consultivas</p>
              <div className="mt-2 flex flex-wrap gap-2">{step.microPhrases.map((phrase) => <Badge key={phrase} tone="blue">{phrase}</Badge>)}</div>
              <p className="mt-5 text-sm font-bold text-ink">Sugestao da proxima pergunta</p>
              <p className="mt-2 rounded-md bg-slate-50 p-3 text-sm text-slate-700">{nextQuestion}</p>
              <p className="mt-5 text-sm font-bold text-ink">Por que essas perguntas?</p>
              <div className="mt-2 space-y-2 text-sm text-slate-600">
                <p>Combinam etapa C.A.R.E, maturidade {liveLead.maturity}, persona {persona}, foco {liveLead.productFocus ?? "Geral"} e sinais detectados.</p>
                <p>Use como guia de conversa, nao como roteiro rigido.</p>
              </div>
            </div>
          </div>
        </div>
        <aside className="rounded-lg border border-line bg-white p-5 shadow-soft">
          <p className="text-sm font-bold text-ink">Hipotese atual da conta</p>
          <p className="mt-2 text-sm text-slate-700">{maturityHypotheses[liveLead.maturity]}</p>
          <p className="mt-5 text-sm font-bold text-ink">Sinais capturados</p>
          <div className="mt-2 flex flex-wrap gap-2">{liveLead.detectedSignals.map((signal) => <Badge key={signal} tone="neutral">{signal}</Badge>)}</div>
          <p className="mt-5 text-sm font-bold text-ink">Perguntas feitas nesta etapa</p>
          <div className="mt-2 space-y-2">
            {askedInStep.length > 0 ? askedInStep.map((question) => (
              <button key={question.id} className="block w-full rounded-md border border-care-blue bg-[#FCEAF6] p-2 text-left text-xs text-care-blue" onClick={() => toggleQuestion(question)}>
                {question.text}
              </button>
            )) : <p className="rounded-md bg-slate-50 p-3 text-sm text-slate-500">Clique nas perguntas que voce fizer para registrar a conversa.</p>}
          </div>
          <label className="mt-5 block">
            <span className="text-sm font-bold text-ink">Notas da conversa</span>
            <textarea className="mt-2 h-48 w-full rounded-md border border-line p-3 text-sm outline-care-blue" value={liveLead.careNotes[active]} onChange={(event) => updateCareNote(liveLead.id, active, event.target.value)} placeholder="Registre falas, impactos, objecoes e sinais para decidir o proximo passo." />
          </label>
          <Button className="mt-4 w-full" onClick={next}>{active === "E" ? "Concluir qualificacao" : "Avancar etapa"}</Button>
        </aside>
      </section>
    </main>
  );
}

function Summary({ lead, setView }: { lead: Lead; setView: (view: View) => void }) {
  const [copied, setCopied] = useState(false);
  const hubspot = useMemo(() => buildHubspotSummary(lead), [lead]);
  const followUp = useMemo(() => buildFollowUp(lead), [lead]);

  async function copy() {
    await navigator.clipboard.writeText(hubspot);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <main className="mx-auto max-w-7xl px-5 py-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-ink">Nota operacional do lead</h2>
          <p className="mt-1 text-sm text-slate-600">{lead.companyName} - {lead.nextAction || lead.recommendedNextStep}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setView("dashboard")}>Voltar para fila</Button>
          <Button onClick={copy}>{copied ? "Copiado" : "Copiar nota para HubSpot"}</Button>
        </div>
      </div>
      <section className="mt-6 grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
        <div className="space-y-4">
          {[
            ["Resumo executivo da conta", buildExecutiveSummary(lead)],
            ["Contexto atual", lead.careNotes.C || lead.crmNotes],
            ["Principais dores", lead.detectedPains.join(", ") || "A validar"],
            ["Impactos mapeados", lead.careNotes.A || "Aprofundar impacto com RH, lideres e colaboradores."],
            ["Maturidade identificada", lead.maturity],
            ["Produtos recomendados", lead.recommendedProducts.join(", ")],
            ["Perguntas feitas", buildAskedQuestionsSummary(lead)],
            ["Proxima acao", `${lead.nextAction || lead.recommendedNextStep} - ${lead.nextActionDate || todayString()}`],
            ["Riscos da oportunidade", lead.detectedSignals.includes("Sem orcamento") ? "Orcamento ainda nao mapeado." : "Validar decisores e urgencia real."]
          ].map(([title, content]) => (
            <article key={title} className="rounded-lg border border-line bg-white p-4 shadow-soft">
              <h3 className="text-sm font-bold text-ink">{title}</h3>
              <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{content}</p>
            </article>
          ))}
        </div>
        <div className="space-y-4">
          <article className="rounded-lg border border-line bg-white p-4 shadow-soft">
            <h3 className="text-sm font-bold text-ink">Nota pronta para HubSpot</h3>
            <pre className="mt-3 max-h-[420px] overflow-auto whitespace-pre-wrap rounded-md bg-slate-950 p-4 text-sm text-slate-50">{hubspot}</pre>
          </article>
          <article className="rounded-lg border border-line bg-white p-4 shadow-soft">
            <h3 className="text-sm font-bold text-ink">Sugestao de follow-up</h3>
            <p className="mt-2 text-sm text-slate-700">{followUp}</p>
          </article>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const [view, setView] = useState<View>("dashboard");
  const [extraction, setExtraction] = useState<HubspotExtraction>(emptyExtraction);
  const [selectedLeadId, setSelectedLeadId] = useState<string>("");
  const { leads, addLead } = useLeadStore();
  const selectedLead = leads.find((lead) => lead.id === selectedLeadId) ?? leads[0];

  function openLead(lead: Lead, nextView: View) {
    setSelectedLeadId(lead.id);
    setView(nextView);
  }

  function confirmExtraction() {
    const lead = addLead(extraction);
    setSelectedLeadId(lead.id);
    setView("care");
  }

  return (
    <div className="min-h-screen bg-fog text-ink">
      <Header view={view} setView={setView} />
      {view === "dashboard" && <Dashboard setView={setView} openLead={openLead} />}
      {view === "import" && <ImportLead setView={setView} setExtraction={setExtraction} />}
      {view === "review" && <ReviewExtraction extraction={extraction} setExtraction={setExtraction} setView={setView} onConfirm={confirmExtraction} />}
      {view === "care" && selectedLead && <CareCopilot lead={selectedLead} setView={setView} />}
      {view === "summary" && selectedLead && <Summary lead={selectedLead} setView={setView} />}
    </div>
  );
}
