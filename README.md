# .github

Repositório de defaults da organização **revtriever-vera** (produto **Vera**): templates de issue e PR, o README do perfil, o script do project board, as **skills do Claude Code** distribuídas para os outros repositórios e os arquivos que montam a **pasta de trabalho** dos agentes.

O repositório é **público**, como toda a organização: nada aqui pode conter ID de conta AWS, ID de VPC/subnet/security group/RDS, endpoint, ARN, e-mail ou telefone pessoal, token ou chave. Esses valores vêm de variáveis e secrets.

## Antes de usar

- **Sync de skills desligada até o dono configurar o acesso.** O workflow `sync-skills.yml` só roda por `workflow_dispatch` e o job de sync roda quando `vars.SKILLS_SYNC_ENABLED == 'true'` ou quando a execução manual marca `dry_run`. Sem a variável e sem `dry_run`, o workflow termina com um aviso explícito (job `disabled`) e não sincroniza nada. Até lá, copie `skills/<grupo>/*` à mão para `.claude/skills/` em `vera-api`/`vera-fe`.
- **Secret `GH_TOKEN`:** fine-grained PAT com `Contents: Read and write` em `vera-api` e `vera-fe` (nada além disso). Sem ele, a execução real da sync falha com uma anotação de erro clara por repositório; o `dry_run` funciona sem o secret e sem a variável `SKILLS_SYNC_ENABLED`. O cadastro do secret e da variável é o card revtriever-vera/vera#31. O PAT expira sem aviso: anote a data de expiração.
- **Runner:** o workflow roda em `ubuntu-latest`.

```
.github/
├── ISSUE_TEMPLATE/       # PRD, feature, bug, tech debt, QA + links de contato
├── pull_request_template.md
└── workflows/sync-skills.yml
AGENTS.md                 # instruções de quem trabalha neste repo (CLAUDE.md é link)
contract/                 # contrato de trabalho dos agentes + script que o injeta
guard/                    # trava dos agentes (Claude Code, Codex, Antigravity) e lembrete do pr-watch
profile/README.md         # página da org (github.com/revtriever-vera)
skills/                   # fonte de verdade das skills do Claude Code
test/                     # testes dos scripts verify das skills e fixtures/ (configuração fictícia da org acme)
workspace/                # workspace.json (configuração da org), AGENTS.md da pasta, setup.sh e os radares in-flight e pr-watch
setup-project.sh          # prepara o project board da org
```

## Contrato de trabalho

`contract/CONTRACT.md` é o contrato que todo agente carrega: a cadeia de trabalho (como classificar o pedido, planejar, entregar e provar), onde ficam as skills e as paradas que esperam o mantenedor. A mesma Sync Skills o escreve, entre os marcadores `contract:start` e `contract:end`, no início do `AGENTS.md` de cada repositório destino (`contract/inject.sh <arquivo> [contrato]`, que também roda à mão). Se o repositório só tem `CLAUDE.md`, a sync o renomeia para `AGENTS.md` e deixa `CLAUDE.md` como link. Repositório sem `AGENTS.md` não recebe o bloco: o card do repositório cria o arquivo. Mude o contrato aqui, nunca dentro do bloco; o `dry_run` não o injeta.

## Pasta de trabalho dos agentes

Toda sessão de agente começa numa pasta única, com um clone de cada repositório da org lado a lado. Este repositório fica nela com o nome `org-github`. Para montar a pasta (ou atualizar depois de um merge aqui):

```bash
mkdir <pasta-de-trabalho> && cd <pasta-de-trabalho>
gh repo clone revtriever-vera/.github org-github
bash org-github/workspace/setup.sh
```

O `setup.sh` pode rodar quantas vezes quiser e:

- clona os repositórios de `workspace/workspace.json` que faltam;
- escreve o `AGENTS.md` da pasta (título, `workspace/AGENTS.md` e o contrato por `contract/inject.sh`), com `CLAUDE.md` como link, e cria `AGENTS.local.md` a partir de `workspace/AGENTS.local.example.md` quando não existe;
- cria os atalhos `.agents/skills/` e `.claude/skills/` para `org-github/skills/shared/`;
- copia a configuração e os radares para `.agents/` (`workspace.json`, `repo-context.mjs`, `in-flight.mjs`, `pr-watch.mjs`);
- liga a trava (`guard/guard.mjs`) no Claude Code (`.claude/settings.json`), no Codex (`.codex/hooks.json`) e no Antigravity (`.agents/hooks.json`), e o lembrete do `pr-watch` depois de `gh pr create` e `gh pr merge`;
- limita os subagentes do Claude Code a um nível (`CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH=1`).

Não toca em `AGENTS.local.md`, em `.agents/local/`, nos clones nem nos outros hooks que já existirem.

A trava bloqueia só o irreversível: `git push` direto para `main`, force-push sem `--force-with-lease`, wipe local de worktree (`git reset --hard`, `git clean -f`, `git checkout -- .`), leitura direta de segredo (`.env`, `~/.secrets`) e pede confirmação antes de disparar workflow `*-prod` que não seja deploy ou que esteja em `productionWorkflows`.

O que é desta org fica em `workspace/workspace.json`; os scripts o leem ao rodar. Depois de mudar o arquivo, rode o `setup.sh` de novo.

| Campo | Quem lê | O que é |
| --- | --- | --- |
| `org`, `product` | todos; `product` é o título do `AGENTS.md` | a org no GitHub e o nome do produto |
| `repos`, `repoAliases` | `setup.sh`, `in-flight`, `pr-watch` | os clones da pasta e o nome local de um repo com outro nome no GitHub (`org-github` → `.github`) |
| `codeChecks`, `prodWorkflows` | `pr-watch` | por repo, o check de código (`workflow` e `job`) que o PR precisa ter verde e os workflows de deploy que provam a publicação |
| `applyWorkflows` | `pr-watch` | repo que publica por um workflow de apply: o job e os passos que precisam passar |
| `metricsWaitRepos` | `pr-watch` | repos em que o `prod-check` espera as métricas da versão nova e roda de novo |
| `productionWorkflows` | trava | workflows que rodam sobre dado de produção e não terminam em `-prod`; a trava pede confirmação, além da regra do sufixo |
| `grafanaEnvFile` | trava | o único arquivo de credencial (`~/...`) que pode ser carregado com `source` |
| `review` | `pr-watch` | `maxReads` (teto de leituras), `automatedRepos` (repos com revisão automática, pelo nome no GitHub), `tierTag` (marca de risco que pede sign-off; sem ela nenhum parecer é marcado), `approver` (a quem escalar), `alternateReviewer` (revisor alternativo; sem ele o veredito não cita nenhum) e `independentMarker` (marcador do comentário de revisão independente; sem ele nenhuma declaração conta como leitura) |
| `hookKey` | `setup.sh` | a chave da trava em `.agents/hooks.json` |

Aqui o teto é de 2 leituras, porque a terceira leitura de um PR é uma parada do contrato, e o escalonamento vai ao mantenedor. Sem `workspace.json` legível, `in-flight` e `pr-watch` param com uma mensagem, e a trava continua bloqueando push na `main`, force-push sem lease, wipe e leitura de segredo.

Os scripts e os testes de `workspace/`, `guard/`, `contract/inject.sh` e `test/fixtures/workspace.example.json` são idênticos aos de outra org do mantenedor que usa a mesma estrutura: uma mudança neles é feita nas duas, para que não divirjam. Só `workspace/workspace.json`, `workspace/AGENTS.md`, `workspace/AGENTS.local.example.md`, o contrato e este README são desta org. A Sync Skills não copia `workspace/` nem `guard/` para os repositórios de código. Testes (nenhum workflow os roda; rode antes do PR):

```bash
node --test guard/*.test.mjs workspace/*.test.mjs test/*.test.mjs
```

## Skills: fonte única de verdade

A pasta `skills/` é a **fonte única** das skills do Claude Code. Cada repositório recebe só as skills relevantes ao seu contexto, no formato nativo `.claude/skills/<nome>/SKILL.md`. As skills são genéricas de stack e processo (camadas, dados, filas, testes, front, convenções); skills de módulos de negócio da Vera nascem junto com o módulo.

### Como funciona

1. Abra um PR aqui alterando arquivos em `skills/`.
2. O PR precisa de **aprovação humana**: esse é o gate de qualidade.
3. Depois do merge em `main`, dispare a action **Sync Skills** manualmente (`workflow_dispatch`); ela dá push direto na `main` dos repositórios configurados.
4. Nenhuma aprovação adicional nos repositórios destino: o gate já aconteceu aqui.
5. O Claude Code descobre as skills sozinho em `.claude/skills/`.

### Estrutura

```
skills/
├── sync-config.json                 # mapeamento repo → grupos
├── shared/                          # todos os repos recebem
│   ├── conventions/                 # SKILL.md curto; references/: idioma e glossário, dados e tipagem, git e PR, milestone, repositório público
│   ├── pr-review/SKILL.md           # como revisar um PR
│   ├── qa-run/SKILL.md              # como executar o roteiro de QA de uma milestone
│   ├── planning/                    # plano antes do código: milestone, PRD, cards, roteiro de QA
│   ├── grilling/                    # entrevista de uma pergunta por vez até fechar a decisão
│   ├── product-ux-framing/          # enquadrar o problema de produto e de UX antes de desenhar
│   ├── interaction-design/          # princípios e rubrica de design de interação
│   ├── prototype/                   # protótipo descartável para responder uma dúvida
│   ├── diagnosing-bugs/             # disciplina para bugs difíceis
│   ├── prod-check/                  # conferir se o deploy chegou e o que ele faz em produção
│   ├── retro/                       # transformar um problema da entrega em uma mudança proposta
│   ├── to-questionnaire/            # questionário para quem decide fora da conversa
│   ├── wait-what/                   # explicar de novo, em linguagem simples, quando a pessoa se perdeu
│   └── writing-for-agents/          # escrever skills e AGENTS.md
├── backend/                         # repos NestJS
│   ├── api-conventions/SKILL.md     # DTO/zod, OpenAPI, controller, contrato de erro
│   ├── architecture/SKILL.md        # camadas, ports, injeção
│   ├── caching/SKILL.md
│   ├── data-access/SKILL.md         # Kysely, tenant (companyId), migrations
│   ├── infrastructure/SKILL.md      # CDK, ambientes dev/prod, CI/CD
│   ├── local-dev/SKILL.md
│   ├── no-polling/SKILL.md          # trabalho disparado por fato ou prazo, nunca por varredura
│   ├── observability/SKILL.md       # pino, OTel, requestId
│   ├── queues-and-scheduling/SKILL.md
│   ├── testing/SKILL.md
│   └── verify/                      # prova antes do PR + scripts/verify.mjs (checagens mecânicas)
├── frontend/                        # repos React
│   ├── data-fetching/SKILL.md
│   ├── forms/SKILL.md
│   ├── frontend-architecture/SKILL.md
│   ├── testing/SKILL.md
│   ├── ui-and-styling/SKILL.md      # design system e i18n (pt-BR e en)
│   └── verify/                      # prova antes do PR + scripts/verify.mjs (checagens mecânicas)
├── interface/                       # só o front recebe: qualidade de interface (web)
│   ├── better-accessibility/        # WCAG 2.2, teclado, leitor de tela
│   ├── better-colors/               # paleta, contraste, tokens
│   ├── better-interface/            # revisão de interface de ponta a ponta
│   ├── better-layout/               # espaçamento, alinhamento, adaptação
│   ├── better-motion/               # animação e transições
│   ├── better-typography/           # fontes, espaçamento e tamanho de texto
│   ├── better-ui/                   # ícones, superfícies, detalhes de UI
│   ├── better-writing/              # textos de interface
│   └── interface-review/            # revisa o diff de uma mudança de interface
└── LICENSE-*                        # licenças MIT das skills adaptadas de terceiros
```

### Mapeamento por grupo

| Grupo        | Pastas recebidas                    | Repositórios |
| ------------ | ----------------------------------- | ------------ |
| **backend**  | `shared` + `backend`                | `vera-api`   |
| **frontend** | `shared` + `frontend` + `interface` | `vera-fe`    |

`prod-check` está em `shared` por decisão do card #82 (chega aos dois repos): no `vera-fe` ele confere só o pipeline e a saúde da API, como a própria skill explica.

`vera-observability` não recebe skills (repositório sem aplicação rodando). Para adicionar repositórios ou grupos, edite `skills/sync-config.json`.

### `.claude/skills` no repositório destino é um espelho

A sync **poda** qualquer skill que não esteja no conjunto canônico do grupo: editar uma skill direto no destino não adianta, o próximo sync sobrescreve. Cada repositório sincronizado ganha `.claude/skills/.synced-from-org`, listando o conjunto canônico e os grupos de origem.

Se um repositório precisa de uma skill só dele, declare em `keep` no `sync-config.json`:

```json
"keep": { "vera-api": ["skill-so-daqui"] }
```

### Execução manual

A action aceita `workflow_dispatch` com `repos` (lista separada por vírgula, ou `all`) e `dry_run`. Simule sempre com `dry_run: true` primeiro: ela só imprime `<repo> ← [<grupos>]`, sem clonar nem dar push, mesmo com `SKILLS_SYNC_ENABLED` desligada. Execuções da sync são serializadas (`concurrency: sync-skills`, sem cancelar a que está em andamento). O token do PAT vai ao `git` por `http.extraheader` e nunca é gravado na URL nem em `.git/config` dos destinos. Na execução real, para o `vera-api`, a sync compara as portas da skill `backend/local-dev` com o `docker-compose.yml` e emite um `::warning` se divergirem (não falha). Os repositórios destino precisam aceitar push direto na `main` pelo bot; se um ruleset bloquear, a sync falha com `push bloqueado` no log.

## Workflows

| Workflow        | Trigger                                                                          | O que faz                                        |
| --------------- | -------------------------------------------------------------------------------- | ------------------------------------------------ |
| **Sync Skills** | Manual (`workflow_dispatch`), atrás de `vars.SKILLS_SYNC_ENABLED` (ou `dry_run`) | Sincroniza `.claude/skills/` nos repos do config |

## Issue templates

`.github/ISSUE_TEMPLATE/` vale para todos os repositórios da org sem template próprio.

| Template       | Título    | Labels aplicadas                         |
| -------------- | --------- | ---------------------------------------- |
| PRD (Roadmap)  | `[PRD] `  | `type: prd` · `status: refinement`       |
| Feature        | `[FEAT] ` | `type: feature` · `status: refinement`   |
| Bug            | `[BUG] `  | `type: bug` · `status: refinement`       |
| Débito técnico | `[TECH] ` | `type: tech-debt` · `status: refinement` |
| Handoff de QA  | `[QA] `   | `type: qa`                               |

As labels são aplicadas pelos templates, mas **não são criadas por este repositório**: precisam existir na org/repositório, senão o GitHub as ignora.

## PR template

`.github/pull_request_template.md`: o que muda, por quê, como validar e um checklist de merge (lint/typecheck/testes, Swagger, migration aditiva, PII em log, repositório público, skills atualizadas, custo AWS).

## Perfil da org

`profile/README.md` é a página renderizada em [github.com/revtriever-vera](https://github.com/revtriever-vera), possível porque este repositório é público.

## Project board

`setup-project.sh <número>` adiciona ao Project da org os campos que faltam (`Priority`, `Size`, `Area`, `Target`, `Spent (h)`), pulando os que já existem, e vincula `vera`, `vera-api`, `vera-fe` e `vera-observability`. Exige o número de um Project existente (não cria outro) e o escopo `project` no `gh`:

```bash
gh auth refresh -h github.com -s project
./setup-project.sh <número>
```

As colunas de Status ficam por conta da UI; a sugestão está no final do script.
