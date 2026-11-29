# Anatomia Visual

**Aprenda reconhecendo. Memorize praticando.**

Aplicativo de estudos de Anatomia baseado em questões visuais fixas, previamente cadastradas e reutilizáveis. Foco em PDFs de aulas, imagens anatômicas, marcação de estruturas e preparação para provas.

## Funcionalidades

- Importação de PDFs com validação e armazenamento local (IndexedDB/Dexie)
- Biblioteca de materiais com busca e ordenação
- Visualizador de PDF (PDF.js) com navegação, zoom e ajuste à largura
- Recorte de imagem anatômica no PDF e criação de questão visual
- Marcador anatômico posicionado manualmente na imagem
- Editor de questões: enunciado, 4 alternativas, alternativa correta, explicação opcional
- Organização por disciplina/sistema, tema, subtema, fonte e dificuldade (opcionais)
- Banco de questões fixo e permanente (não gera questões aleatórias)
- Favoritar questões
- Filtros por documento, disciplina/sistema, tema e favoritas
- Modo estudar com correção imediata e feedback, navegação entre questões e retomada da sessão em andamento no mesmo navegador
- Embaralhar apenas a ordem de apresentação (sem alterar conteúdo das questões)
- Repetir sessão, refazer erros da sessão e revisar erros
- Revisão de erros persistente com histórico de tentativas
- Dashboard com estatísticas reais
- PWA base (manifesto e ícones)

## Tecnologias

- React + Vite + TypeScript
- PDF.js (`pdfjs-dist`)
- Dexie.js + IndexedDB
- CSS organizado (sem framework CSS)
- Vitest + fake-indexeddb (testes)

## Como executar

```bash
npm install
npm run dev
```

## Scripts

```bash
npm run dev        # desenvolvimento
npm run build      # build de produção
npm run preview    # preview da build
npm run lint       # lint (oxlint)
npm test           # testes (vitest)
```

### Sessão em andamento e testes opcionais

Ao abrir **Estudar**, uma sessão em andamento é retomada com a ordem, posição e seleções salvas no IndexedDB do mesmo navegador. Antes de substituí-la por outra, o aplicativo pede confirmação; respostas já confirmadas continuam no histórico. Excluir dados do navegador ou usar outro dispositivo/perfil remove ou impede o acesso a esses dados. Se uma questão da sessão for excluída, a sessão é preservada e exige recuperação da questão ou início de outra sessão com confirmação. O tempo exibido inclui períodos com o aplicativo fechado.

O teste de navegação `scripts/navegacao_292.cjs` requer `playwright-core` e um executável Chromium instalados separadamente. Com o Vite iniciado, execute `CHROMIUM_PATH=/caminho/para/chromium node scripts/navegacao_292.cjs` (configure `NODE_PATH` se o Playwright estiver fora do projeto). O teste cria um perfil temporário isolado e não acessa o banco pessoal do usuário. Para integridade dos registros: `python3 -m unittest discover -s scripts -p 'test_*.py'`.

## Estrutura principal

```text
src/
  components/    # UI reutilizável (editor, modal, cards, ícones, confirmação)
  db/            # Dexie/IndexedDB e migrações
  hooks/         # Hooks de dados (live query)
  lib/           # PDF, recorte, validação, estudo, formatação, hash
  pages/         # Telas (Home, Materiais, Viewer, Questões, Estudar, Revisão)
  test/          # setup e testes de integração DB
  types/         # Tipos do domínio
```

## Privacidade e armazenamento

- Os PDFs e questões ficam armazenados localmente no dispositivo/navegador.
- Não há autenticação, sincronização em nuvem ou envio de PDFs para servidor.
- O quiz não depende de API paga nem de chave de IA; a aplicação precisa estar carregada para funcionar, pois ainda não há cache offline.

## Limitações atuais

- Sem sincronização em nuvem/backup automático.
- Sem simulados completos (tela placeholder).
- O roteiro E2E opcional usa Chromium headless; não substitui testes em dispositivo físico ou por toque.
- A qualidade do recorte depende da imagem renderizada do PDF; questões visuais exigem revisão manual da marcação/recorte pelo usuário.

## Banco visual integrado ao repositório

`src/data/visual-questions.json` contém questões fixas do material, identificadas como provisórias enquanto aguardam revisão especializada. Para disponibilizar conteúdo posteriormente, adicione imagens em `src/data/images/` e itens ao JSON. O banco é preparado automaticamente na primeira abertura; **Carregar banco local** também permite adicionar novamente itens ausentes. Itens `validated` e `provisional` são importados; questões provisórias aparecem no quiz com aviso de revisão pendente. Rascunhos `draft` não entram no estudo. O carregamento é aditivo e não sobrescreve questões já importadas ou editadas, favoritos e histórico. IDs já importados não recebem atualizações automáticas; a edição local é feita no editor. A exclusão de uma questão permite importá-la novamente.

Cada item deve conter: `id` único (letras, números, `_` ou `-`), `system`, `category`, `prompt`, `imagePath` relativo a `src/data/` (por exemplo `images/arquivo.png`), `marker` com `x` e `y` entre 0 e 1, ou `marker: null` e `markerEmbedded: true` quando o marcador já integra a imagem, `options` com exatamente quatro textos, `correctOptionIndex` inteiro de 0 a 3, `explanation` (pode ser vazio), `validationStatus` (`validated`, `provisional` ou `draft`) e `source` (referência de origem). O loader valida os campos e requer imagem PNG, JPEG ou WebP presente no repositório. Nenhuma questão deve ser marcada como validada sem revisão humana da imagem, marcador e gabarito.

As imagens empacotadas são carregadas do próprio aplicativo e copiadas para IndexedDB durante a importação. O funcionamento offline após instalação/carregamento inicial não é garantido: o projeto ainda não possui service worker nem cache offline da aplicação.

**Auditoria, rodada 8:** 114 das 292 questões possuem comparação visual preliminar (incluindo 5 novos casos inconclusivos); 178 ainda não passaram por comparação individual. Todas seguem provisórias. Consulte `ANATOMIA_RELATORIO_AUDITORIA.md` e os CSVs de revisão e inventário para limitações e pendências.

**Auditoria, rodada 9 (histórica):** 161 das 292 questões passaram por comparação visual preliminar, incluindo casos inconclusivos; 131 ainda não passaram por comparação individual. Todas continuam provisórias. Consulte o relatório de auditoria e os CSVs para o lote e suas limitações.

**Auditoria, rodada 10 (histórica):** 207 das 292 questões passaram por comparação visual preliminar, incluindo casos inconclusivos; 85 aguardam comparação individual. Todas continuam provisórias. Detalhes em `ANATOMIA_RELATORIO_AUDITORIA.md` e nos CSVs de auditoria.

**Auditoria, rodada 11 (histórica):** 251 das 292 questões receberam comparação visual preliminar, incluindo inconclusivas; 41 aguardam comparação individual. Todas seguem provisórias. Veja `ANATOMIA_RELATORIO_AUDITORIA.md` e os CSVs de auditoria.

**Auditoria, rodada 12 (mais recente):** 292/292 questões receberam comparação visual preliminar, incluindo inconclusivas; nenhuma foi validada por especialista. Permanecem 21 marcadores pendentes, 35 ocorrências nervosas sem indicação inequívoca e 14 questões sem vínculo direto, com possível sobreposição. Detalhes no relatório e nos CSVs.

### Usar o quiz e os metadados do banco

O PDF base e o banco local são preparados automaticamente na primeira abertura, sem selecionar arquivos. A carga é aditiva: inclui até 292 itens provisórios sem sobrescrever IDs existentes, edições, favoritos ou histórico; uma questão excluída só volta ao carregar novamente. Depois selecione todos os sistemas ou um dos sistemas esquelético, muscular e nervoso, e opcionalmente um grupo/região existente; é possível limitar a questões sem tentativa anterior e embaralhar. As categorias são os grupos originais, não uma hierarquia adicional de regiões inventada. Questões pessoais também participam dos filtros.

A sessão é persistida no IndexedDB do mesmo navegador e perfil. Respostas, seleção e posição sobrevivem à recarga; iniciar outra sessão requer confirmação. Erros alimentam Revisão e acertos em modo de revisão removem o item ativo da fila. O início exibe as dez sessões concluídas mais recentes e estatísticas de tentativas (não necessariamente questões distintas). Limpar dados do navegador pode apagar tudo; não há sincronização ou garantia offline.

A origem e o status individual do material original ficam acessíveis nos detalhes do cartão em Questões. `src/data/visual-review.json` deriva de `ANATOMIA_AUDITORIA_QUESTOES.csv`: preserva o resultado textual, observação, página, ausência de vínculo direto e validação especializada pendente. O registro refere-se ao original, não certifica alterações locais; ausência de vínculo direto não prova, por si, erro de identificação. A categoria `comparada_sem_conclusao` mantém resultados históricos que não classificaram explicitamente a comparação como satisfatória ou inconclusiva de localização. Atualizações futuras desses registros podem regenerar o JSON com `python3 scripts/gerar_revisao_quiz.py` após atualizar o CSV; não se sobrescrevem dados do usuário.

### Publicação no GitHub Pages

O workflow `.github/workflows/pages.yml` executa testes, lint e build e publica o diretório `dist` no Pages quando há push em `main` (ou execução manual). É necessário habilitar o GitHub Pages com origem **GitHub Actions** nas configurações do repositório e permitir Actions/deploys. No build do workflow, `VITE_BASE_PATH` é definido como `/<nome-do-repositório>/`; localmente o padrão é `/`. O manifest e os ícones usam caminhos relativos à instalação. O manifest não fornece cache offline: este projeto não registra service worker. Os dados em IndexedDB são vinculados à origem do navegador; uma mudança de domínio não transfere dados de outro endereço.

O material incluído é `Avaliacao_Pratica_Anatomia_Humana.pdf`; as questões usam o mesmo identificador de material e preservam suas fontes individuais. Após a instalação inicial, exclusões explícitas não são revertidas automaticamente. O primeiro carregamento precisa de acesso ao aplicativo e espaço no navegador; não há garantia offline.
