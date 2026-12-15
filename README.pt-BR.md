# dev-relay

**Um fluxo de desenvolvimento de software sem estado, orientado a artefatos, para agentes de programação com IA.**

[English](README.md) | **Português (BR)**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Validate Skills](https://github.com/Iagoccarvalho/dev-relay/actions/workflows/validate.yml/badge.svg)](https://github.com/Iagoccarvalho/dev-relay/actions/workflows/validate.yml)
[![Stack Agnostic](https://img.shields.io/badge/Stack-Agnostic-brightgreen.svg)](#duplamente-agnostico-por-design)
[![Tool Agnostic](https://img.shields.io/badge/AI%20Tools-Agnostic-purple.svg)](#duplamente-agnostico-por-design)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-orange.svg)](#contribuicoes)

`dev-relay` traz rigor de engenharia de software ao desenvolvimento assistido por IA. Como em uma corrida de revezamento, cada etapa é executada em uma **janela de contexto limpa** e passa o bastão estritamente por meio de artefatos Markdown versionados em disco.

Você pode limpar a janela de contexto entre cada etapa — ou até trocar de modelo ou ferramenta de IA durante o processo — sem perder nenhum requisito, decisão ou critério de teste.

---

## Por que `dev-relay`?

Sessões longas de programação com IA sofrem com a **degradação do contexto**: as instruções se perdem, o escopo aumenta, os testes são enfraquecidos para passar e ninguém se lembra do motivo de uma decisão.

`dev-relay` resolve isso com quatro mecanismos principais:

* **Passagens sem estado:** Os artefatos em disco (`docs/workflow/<slug>/`) são o único canal de comunicação entre as etapas. Limpe a janela de contexto após cada etapa e recomece sem perder fidelidade.
* **Descoberta interativa ("Grill Me"):** Comece com um prompt inicial, uma issue ou uma especificação formal. `relay-1-discovery` inspeciona primeiro sua base de código e, em seguida, entrevista você em rodadas focadas para eliminar ambiguidades, casos extremos e itens fora do escopo antes de definir Critérios de Aceitação verificáveis (ACs).
* **Aprovação humana obrigatória:** Nenhum código é escrito até que uma pessoa aprove explicitamente o escopo, resolva as questões em aberto e aprove uma folha de decisões de 5 minutos (`relay-3-approve`).
* **Validação independente:** `relay-5-validate` sempre é executado em um contexto limpo. Ele nunca confia no registro de implementação: executa novamente as verificações de lint/build/testes, audita `git diff` em relação ao escopo aprovado, detecta desvios nos ACs e encaminha não conformidades à etapa exata que as causou.

---

## Visão geral do fluxo

```mermaid
flowchart TD
    Start([Prompt do usuário / Issue / Branch existente]) --> Track{Trilha de entrada}

    Track -->|Nova demanda| S1A["relay-1-discovery<br/>Inspecionar código + entrevista 'Grill Me'"]
    Track -->|Código existente| S1B["relay-1-audit<br/>Revisar diff em relação aos requisitos"]

    S1A --> Spec[("01-spec.md<br/>decisions.md")]
    S1B --> Spec

    Spec -. "Limpar contexto" .-> S2["relay-2-plan<br/>Plano técnico + folha de decisões de 5 min"]
    S2 --> Plan[("02-plan.md<br/>03-decision-sheet.md")]

    Plan -. "Limpar contexto" .-> S3{"relay-3-approve<br/>Etapa de aprovação humana"}
    S3 -->|Devolver plano| S2
    S3 -->|Aprovado| Scope[("04-approved-scope.md")]

    Scope -. "Limpar contexto" .-> S4["relay-4-implement<br/>Código + testes + verificações de qualidade"]
    S4 --> Impl[("05-implementation-log.md<br/>06-validation-input.md")]

    Impl -. "Contexto limpo (obrigatório)" .-> S5{"relay-5-validate<br/>Validação independente"}
    S5 -->|Aprovado| Done([Pronto para PR / deploy])
    S5 -->|NC de código/testes| S4
    S5 -->|NC de escopo| S3
    S5 -->|NC de escopo ausente| Track
```

---

## Referência das skills

| Etapa | Skill | Objetivo | Modifica código? |
| :--- | :--- | :--- | :---: |
| **Core** | `relay-0-protocol` | Contrato compartilhado: vocabulário de estados, cabeçalhos de artefatos, baseline do git, verificações de qualidade, diretrizes de segurança e IDs canônicos. Carregado automaticamente pelas etapas 1–5. | Não |
| **Etapa 1** | `relay-1-discovery` | **Trilha de nova demanda.** Inspeciona o repositório, conduz uma entrevista interativa ("grill me"), define ACs canônicos e decompõe o trabalho em itens `WRK` rastreáveis. | Não |
| **Etapa 1** | `relay-1-audit` | **Trilha de auditoria de código.** Analisa uma branch, PR ou diff existente em relação aos requisitos, executa verificações, registra achados baseados em evidências (`FND`) e os converte em itens `WRK`. | Não |
| **Etapa 2** | `relay-2-plan` | Verifica pressupostos na base de código, define a estratégia técnica (sem código), elabora o plano de verificação e reversão dos ACs e produz uma folha de decisões concisa. | Não |
| **Etapa 3** | `relay-3-approve` | **Etapa de aprovação humana.** Coleta aprovações item a item ou em lote, resolve questões bloqueadoras (`Q-` -> `D-`), registra riscos aceitos (`R-`) e trata alterações de escopo durante o processo. | Não |
| **Etapa 4** | `relay-4-implement` | Registra um baseline do git, implementa **somente** os itens `WRK` aprovados (testes primeiro), executa verificações de lint/build/testes e registra afirmações verificáveis. Nunca cria commits nem envia alterações sem permissão. | **Sim** |
| **Etapa 5** | `relay-5-validate` | Executa as verificações novamente de forma independente, compara `git diff` com o escopo aprovado, verifica cada AC com evidências reais, detecta desvios nos ACs e gera um relatório de validação + resumo executivo. | Não |

---

## Duplamente agnóstico por design

### 1. Independente de stack
`dev-relay` não faz pressupostos sobre linguagens de programação, frameworks, gerenciadores de pacotes ou executores de testes. Durante a Etapa 1, o agente descobre automaticamente as convenções do repositório, padrões de branch, estilo de commits e comandos de lint/build/testes ao inspecionar as instruções do repositório, fluxos de CI e manifestos do projeto.

### 2. Independente de ferramenta
Tudo é escrito em Markdown estruturado e simples, seguindo a convenção aberta `SKILL.md`. Funciona com qualquer agente de programação com IA ou CLI capaz de ler arquivos e executar comandos shell — incluindo Claude Code, Cursor, GitHub Copilot CLI, Codex, Gemini CLI e Windsurf.

---

## Estrutura dos artefatos

Cada fluxo armazena seu estado em `<repo-root>/docs/workflow/<slug>/` (personalizável pelas instruções do seu repositório):

```text
docs/workflow/add-rate-limiting/
├── 00-INDEX.md                 # Painel: etapa atual, cronologia, métricas, próxima ação
├── decisions.md                # Registro canônico e somente de acréscimo de questões (Q), decisões (D) e riscos (R)
├── 00-discovery-report.md      # (ou 00-audit-report.md) Visão executiva da Etapa 1
├── 01-spec.md                  # Demanda canônica, ACs, regras de negócio, comandos e WRKs
├── 02-plan.md                  # Especificação técnica, plano de testes e planos de lançamento e reversão
├── 03-decision-sheet.md        # Resumo de 5 minutos para aprovação humana
├── 04-approved-scope.md        # Escopo aprovado, restrições finais (FC) e alterações
├── 05-implementation-log.md    # Baseline do git, itens executados, mapeamento do diff e resultados das verificações
├── 06-validation-input.md      # Afirmações e verificações encaminhadas à Etapa 5
├── 07-validation-report.md     # Parecer independente, matriz AC x testes e não conformidades (NC)
├── 08-executive-summary.md     # Resumo executivo de uma página para as partes interessadas
└── _history/                   # Snapshots automáticos de revisões anteriores (*.r1.md, *.r2.md)
```

---

## Início rápido

### 1. Instale as skills

Clone o repositório e copie as pastas `relay-*` para o diretório de skills do seu projeto ou usuário:

```bash
git clone https://github.com/Iagoccarvalho/dev-relay.git
```

Copie `relay-0-protocol` até `relay-5-validate` para o local onde seu agente de IA encontra skills (por exemplo, `.claude/skills/`, `.cursor/skills/`, `.github/skills/` ou `~/.agents/skills/`).

### 2. Execute um fluxo

Comece com um prompt simples — não é necessário um User Story formal:

```text
Run relay-1-discovery: Adicione limitação de requisições aos endpoints públicos da API para restringir clientes abusivos sem prejudicar integrações legítimas.
```

1. **Descoberta (`relay-1-discovery`):** O agente inspeciona sua base de código, faz perguntas direcionadas ("grill me") para esclarecer limites, armazenamento, cabeçalhos e casos extremos e, em seguida, escreve `01-spec.md`.
2. **Limpe o contexto** e execute `relay-2-plan <slug>`. Revise `03-decision-sheet.md`.
3. **Limpe o contexto** e execute `relay-3-approve <slug>`. Responda às questões em aberto, aprove, adie ou rejeite itens e dê sua aprovação final.
4. **Limpe o contexto** e execute `relay-4-implement <slug>`. O agente escreve testes e código estritamente dentro do escopo aprovado e executa as verificações de qualidade do seu repositório.
5. **Limpe o contexto (obrigatório)** e execute `relay-5-validate <slug>`. O agente verifica o diff de forma independente, executa novamente as verificações e produz `07-validation-report.md` e `08-executive-summary.md` (incluindo sugestões de descrição de PR e mensagem de commit).

> **Dica:** Para tarefas pequenas (<= 3 itens de trabalho e sem riscos `HIGH`/`CRITICAL`), o fluxo ativa automaticamente o modo **`lean`**, omitindo seções vazias e permitindo encadear opcionalmente as etapas 1–4 na mesma sessão. A Etapa 5 (`relay-5-validate`) sempre é executada em um contexto limpo.

---

## Exemplo do mundo real

Uma landing page básica do "Café Grão" foi modernizada em **71 minutos, ao longo de 7 sessões sem estado**, incluindo a identificação, em uma validação independente real, de um defeito de contraste de `1.00:1` no ícone do CTA e um ciclo de retrabalho cirúrgico de 6 minutos. Veja o estudo de caso completo: [Modernização da interface do Café Grão](examples/cafe-grao-ui-modernization/README.md).

> `Execute relay-1-discovery: Quero modernizar o UX/UI desta landing page com um visual mais profissional e ícones interativos, mantendo a estrutura atual da página.`

---

## Proteções de segurança e qualidade

* **Arquivos proibidos:** É estritamente proibido que agentes leiam, imprimam ou editem segredos (`.env`, `.env.*`, `*.pem`, `*.key`, `credentials.*`, `*.tfstate`, `kubeconfig` etc.). Alterações necessárias em segredos são registradas em `Manual Actions`, usando somente marcadores de posição.
* **Defesa contra injeção de prompt:** Issues, comentários e código-fonte são tratados estritamente como dados não confiáveis, nunca como instruções executáveis.
* **Sem expansão silenciosa do escopo:** Bugs ou refatorações fora do escopo descobertos durante a implementação são registrados como observações, nunca editados silenciosamente.
* **Sem operações Git não autorizadas:** Agentes nunca executam `commit`, `push`, `merge`, `rebase`, `reset` ou `stash` sem autorização explícita.

---

## Validação do repositório

Este repositório inclui um validador sem dependências para verificar a qualidade das skills, a conformidade do frontmatter, a consistência do vocabulário de estados, as referências cruzadas e a independência de stack e ferramentas:

```bash
node scripts/validate-skills.mjs
```

Execute-o antes de abrir um Pull Request — a CI exige `0 errors`.

---

## Contribuições

Contribuições são bem-vindas! Seja para aprimorar prompts, melhorar o validador ou adicionar fluxos de exemplo:

1. Faça um fork do repositório e crie sua branch.
2. Mantenha todas as skills **independentes de stack** e **de ferramentas** (sem nomes fixos de frameworks ou CLIs de IA dentro das skills).
3. Execute `node scripts/validate-skills.mjs` e confirme que ele termina com código `0`.
4. Abra um Pull Request descrevendo a motivação e o impacto da sua alteração.

---

## Licença

Disponibilizado sob a [Licença MIT](LICENSE).
