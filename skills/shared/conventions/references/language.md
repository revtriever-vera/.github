# Language

The split is by audience, not by file type.

| English                                                        | pt-BR                                              |
| -------------------------------------------------------------- | -------------------------------------------------- |
| Code: identifiers, types, file names                           | Business rules (`docs/regras/`, when the repo has it) |
| Routes and URLs (`/accounts`, `/transactions/import`)          | Product decisions (`docs/<contexto>.md`)           |
| Log messages and `LOG_IDENTIFIER`                              | Commits, issues, PR descriptions, PR comments      |
| Error codes (`identity.invalid_email_otp`)                     | Conversation and any doc internal to the team      |
| Skills and design docs (`docs/<module>.md`)                    |                                                    |

- **The interface is i18n from day one** (pt-BR and en): every string a user reads is a translation key, `i18next` + `react-i18next` in `vera-fe`, with `i18next/no-literal-string` as the gate in JSX. Locale resolution is the user's setting, then the company's, then the browser's, fallback pt-BR. The backend returns an error `code` and never UI text; the web app owns the code-to-message mapping (`ui-and-styling`, `data-fetching`).
- **Formatting goes through `Intl` with the resolved locale and the data's own currency**, never a fixed `'pt-BR'` or `'BRL'`.
- **A design doc and a business-rules doc about the same module are not duplicates**: one says how a balance is converted, the other which rate applies on which day.
- **In prose the domain word stays pt-BR** ("patrimônio", "gasto", "orçamento"); **in code it is English, always the same English**. A term missing below has not been decided: add the row in the PR that introduces it, so the next person does not invent a synonym.

| pt-BR (fala, docs, issues)         | English (code, route, identifier)      |
| ---------------------------------- | -------------------------------------- |
| empresa / conta do cliente         | company (tenant, `companyId`)          |
| patrimônio                         | net worth                              |
| ativo                              | asset                                  |
| gasto                              | expense                                |
| transação                          | transaction                            |
| categoria                          | category                               |
| orçamento                          | budget                                 |
| moeda base                         | base currency                          |
| cotação (PTAX)                     | exchange rate                          |
| classe de ativo                    | asset class (`assetClass`)             |
| meta                               | target (`target`)                      |
| faixa de tolerância                | tolerance (`tolerance`)                |
| aporte                             | contribution (`contribution`)          |
| posição                            | position (`position`)                  |
| renda fixa                         | fixed income (`fixedIncome`)           |
| cotação de ativo                   | quote (`quote`)                        |
| exposição                          | exposure (`exposure`)                  |
| carteira                           | portfolio (`portfolio`)                |
| catálogo (de ativos)               | catalog (`catalog`)                    |
| dados de mercado                   | market data (`marketData`)             |
| gastos (a área, não um lançamento) | spending (`spending`)                  |
| regra (de categorização)           | rule (`rule`)                          |
| fixa / flexível                    | fixed / flexible (`fixed`, `flexible`) |
| conexão (com o banco)              | connection (`connection`)              |
| item (da Pluggy)                   | item (`item`)                          |
| importação (de extrato)            | statement import (`statementImport`)   |
| meta de economia                   | savings goal (`savingsGoal`)           |
| corte (sugestão de limite)         | cut (`cut`)                            |
| conta financeira                   | financial account (`financialAccount`) |
