# CARE Copilot

SaaS web para uso diario de pre-vendas B2B da Qulture.Rocks, focado em organizar a fila, priorizar e qualificar leads small ate 150 colaboradores.

## Como rodar

```bash
npm install
npm run dev
```

Depois abra:

```txt
http://localhost:3000
```

## Como subir no GitHub

1. Crie um repositorio novo no GitHub.
2. No terminal, dentro da pasta do projeto, rode:

```bash
git init
git add .
git commit -m "Initial CARE Copilot app"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/NOME_DO_REPOSITORIO.git
git push -u origin main
```

## Como publicar na Vercel

1. Entre na Vercel.
2. Clique em **Add New Project**.
3. Escolha o repositorio do GitHub.
4. Configure:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
5. Clique em **Deploy**.

O projeto nao precisa de backend para o MVP. Os dados ficam no navegador via `localStorage`.

## O que o MVP inclui

- Fila diaria de leads com prioridade, status, proxima acao e data
- Entrada manual, texto livre do HubSpot e upload de print com OCR via Tesseract.js
- Revisao editavel da extracao com confianca por campo
- Workspace de qualificacao C.A.R.E com contexto, alinhamento, relevancia e encaminhamento
- Scoring ICP, maturidade, recomendacoes de produtos e nota operacional pronta para HubSpot
- Services abstraidos para futura API, IA multimodal e integracao HubSpot
