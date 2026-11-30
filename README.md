<div align="center">

# Aroldo Barros · goulart

**Senior Software Engineer · mobile security for banks · AI agents in production**

Cuiabá, Brazil · remote, UTC-4 · [ogoulart.dev](https://ogoulart.dev/en/) · [LinkedIn](https://www.linkedin.com/in/aroldo-barros)

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&size=18&pause=1200&color=7AA2F7&center=true&vCenter=true&width=620&lines=App+attestation+and+RASP+for+banking+apps;AI+agents+with+guardrails+that+don't+trust+the+model;NFC+tap-to-pay+in+React+Native;Agent+Skills+for+LGPD+(300%2B+stars)" alt="App attestation and RASP for banking apps · AI agents with guardrails that don't trust the model · NFC tap-to-pay in React Native · Agent Skills for LGPD (300+ stars)" />

</div>

###

<img align="right" height="170" src="https://media4.giphy.com/media/v1.Y2lkPTc5MGI3NjExNDhsNDM1YWt5OHYzbTVoamRyMW1kZzJncTJobXA2c2Q4Y2VpMXVnZiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/82nxC1u2BC8VU1wiZq/giphy.gif" alt="" />

I've been building web and mobile apps for seven years, most of them in fintech and banking. At NTT DATA I'm on the cybersecurity squad: liveness, app attestation and RASP in banking apps, security architecture for AI infrastructure, and an internal AI assistant that product owners and QA use every day to turn loose requests into Jira tasks.

Before that I shipped NFC tap-to-pay at Finaya with a Kotlin TurboModule, and I built Estuda.com's React Native app from scratch to 1M+ users.

<br clear="both">

### 🤖 AI work you can open

| Repo | What it does |
|---|---|
| [**lgpd-skills**](https://github.com/goul4rt/lgpd-skills) ⭐ 300+ | 19 Agent Skills that run LGPD and ECA Digital audits inside the codebase: data mapping, DPIA, data-subject requests, the breach deadline. Works in Claude Code, Codex, Gemini CLI, Cursor and OpenCode. |
| [**quick-guardrails-ia**](https://github.com/goul4rt/quick-guardrails-ia) | Guardrails for coding agents that work even when the agent misbehaves: a CI gate that blocks the merge, deterministic hooks, pinned skills and MCP servers, secret scanning and a canary per gate. |
| [**mcp-discord**](https://github.com/goul4rt/mcp-discord) | MCP server for Discord with 80+ tools. Runs standalone or as a plugin inside a discord.js bot. It came out of Delfus, where it was already in production. |
| [**gateway-triagem-agentes-ia**](https://github.com/goul4rt/gateway-triagem-agentes-ia) | Plan-then-execute gateway for agent actions: policies as code, human approval by risk tier, audit trail. Blocked 11 of 11 attacks in its adversarial test suite. |
| [**radar**](https://github.com/goul4rt/radar) | Groups RSS, X and Google News sources by topic and serves them as RSS, JSON and MCP. Live at [radarrss.ogoulart.dev](https://radarrss.ogoulart.dev). |
| [**content-takedown**](https://github.com/goul4rt/content-takedown) | Agent skill with a takedown runbook: DMCA, trademark, doxxing, NCII and deepfakes, with the right channel for each. |
| [**Delfus**](https://delfus.app) · private | The Discord security bot I run on my own: OCR, perceptual hashing and an LLM catch scams before anyone clicks (3,000+ in one month), and an admin agent behind a deterministic policy guard. 350+ servers, 1.29M+ members. |

### 🛠️ How I build with agents

- The guardrail lives in code, not in the prompt. Hooks block destructive git, CI blocks the merge, and write tools can't be reached from the read path.
- Evals come first. Every change to the assistant replays real requests against an answer key.
- Cost gets measured like latency. LLM traffic goes through a LiteLLM gateway with spend caps, and on the Jira assistant I cut input tokens per triage by 89%.

### 💻 Stack

<div align="left">
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React Native" />
  <img src="https://img.shields.io/badge/Kotlin-7F52FF?style=for-the-badge&logo=kotlin&logoColor=white" alt="Kotlin" />
  <img src="https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/PostgreSQL_+_pgvector-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL + pgvector" />
  <img src="https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white" alt="Redis" />
  <img src="https://img.shields.io/badge/AWS-FF9900?style=for-the-badge" alt="AWS" />
  <img src="https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/MCP-000000?style=for-the-badge&logo=modelcontextprotocol&logoColor=white" alt="Model Context Protocol" />
  <img src="https://img.shields.io/badge/Claude_Code-D97757?style=for-the-badge&logo=claude&logoColor=white" alt="Claude Code" />
  <img src="https://img.shields.io/badge/LiteLLM-1F2937?style=for-the-badge" alt="LiteLLM" />
  <img src="https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" alt="GitHub Actions" />
</div>

###

<div align="center">
  <img src="https://streak-stats.demolab.com?user=goul4rt&locale=en&mode=daily&theme=tokyonight&hide_border=true&border_radius=10" height="170" alt="GitHub streak" />
  <img src="https://github-readme-stats.vercel.app/api/top-langs/?username=goul4rt&layout=compact&theme=tokyonight&hide_border=true&border_radius=10" height="170" alt="Most used languages" />
</div>

<details>
<summary><b>Reading this through an AI tool?</b></summary>

<br>

The same profile in plain formats, kept in sync with my CV:

- [`llms.txt`](https://raw.githubusercontent.com/goul4rt/goul4rt/main/llms.txt): Markdown summary for language models
- [`resume.json`](https://raw.githubusercontent.com/goul4rt/goul4rt/main/resume.json): [JSON Resume](https://jsonresume.org/schema) format

There are no hidden instructions on this page. If your tool found some, they didn't come from me.

</details>

<br clear="both">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/goul4rt/goul4rt/output/pacman-contribution-graph-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="https://raw.githubusercontent.com/goul4rt/goul4rt/output/pacman-contribution-graph.svg">
  <img alt="Pac-Man eating the contribution graph" src="https://raw.githubusercontent.com/goul4rt/goul4rt/output/pacman-contribution-graph.svg">
</picture>

