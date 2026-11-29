# Rodada atual — retomada, navegação e auditoria visual

**Situação atual (rodada 12):** 292/292 questões receberam comparação visual preliminar, incluindo resultados inconclusivos; nenhuma foi validada por especialista. As seções anteriores registram resultados históricos, não o progresso atual. A validação anatômica integral continua pendente.

## Funcionalidade implementada

- A sessão ativa, sua ordem já embaralhada, modo, configuração, índice, seleções e respostas confirmadas são gravados em IndexedDB. Ao recarregar, reabrir no mesmo perfil ou voltar a Estudar, a posição é recuperada automaticamente.
- Questão anterior permanece desabilitada na primeira; uma resposta já confirmada é mostrada novamente sem criar tentativa adicional. Seleções ainda não confirmadas também sobrevivem à navegação e ao recarregamento. O progresso representa respostas confirmadas, não apenas a posição.
- Iniciar outra sessão com uma ativa pede confirmação explícita. Substituir descarta a sessão incompleta e seus rascunhos, mas não apaga respostas confirmadas já registradas. Uma transação verifica o ID que foi efetivamente confirmado, para não substituir outra sessão por engano.
- Confirmação de resposta, tentativa e revisão são transacionais; concluir grava a sessão concluída e remove a ativa na mesma transação. Respostas já confirmadas não geram duplicatas ao revisitar. Se uma questão da sessão foi removida, não se omite silenciosamente: a sessão fica preservada e é apresentado aviso.
- A persistência usa o mesmo dispositivo, navegador e perfil: limpar dados do navegador ou trocar de perfil/dispositivo não permite recuperação. Não há sincronização nem garantia de abertura offline. O tempo exibido inclui períodos com o aplicativo fechado.

## Auditoria visual — registro histórico da rodada inicial

| Indicador | Resultado |
|---|---:|
| Questões | 292, todas provisórias |
| Verificadas estruturalmente | 292 |
| Questões comparadas nesta rodada | 36: 29 novas e 7 reexaminadas |
| Comparação visual preliminar acumulada | 68 (39 anteriores + 29 novas) |
| Ainda sem comparação visual preliminar | 224 |
| Correspondências anatomicamente validadas por especialista | 0 |
| Marcadores pontuais associados provisoriamente / pendentes | 248 / 21 de 269 |
| Ocorrências nervosas sem indicação individual inequívoca | 35 |
| Questões sem vínculo direto na mesma página | 14 |
| Suspeitas de posição ainda inconclusivas | 2 |
| Questões ou recortes alterados por anatomia nesta rodada | 0 |

Os IDs, resultados e observações das 36 comparações desta rodada constam em [ANATOMIA_REVISAO_VISUAL_LOTE_ATUAL.csv](ANATOMIA_REVISAO_VISUAL_LOTE_ATUAL.csv), e foram incorporados à [auditoria por questão](ANATOMIA_AUDITORIA_QUESTOES.csv). Os lotes incluem p.2–11, 14–22, 32, 41, 110, 111, 113–116; foram confrontados os PDFs com e sem nomes, as imagens, marcadores e textos cadastrados. Essas comparações são preliminares: não provam por si a estrutura indicada, nem substituem exame especializado de opções, gabarito e explicação. O corte inferior preexistente dos palatinos foi preservado.

As 14 questões sem vínculo foram reexaminadas: p.32 e p.41 usam marcadores editoriais sobre figuras sem linhas individuais; p.110, 111, 113 e 115 também usam pontos editoriais sem indicação individual na própria página; p.116 possui ponto editorial e referência cruzada de estrutura da p.103. A ausência de vínculo não foi preenchida com um marcador de fonte inventado. As suspeitas de `rod5-p114-pedunculo-cerebelar` (na margem) e `rod5-p114-piramide` (próximo às raízes) foram reexaminadas e continuam inconclusivas, sem alteração.

As páginas dos 21 marcadores pendentes e das 35 ocorrências nervosas foram novamente triadas nas renderizações do PDF; não foi encontrada evidência suficiente nesta triagem para criar nova questão. O motivo individual permanece nos CSVs correspondentes. A triagem não equivale a resolver ou validar as indicações.

## Testes da rodada inicial

- Vitest: **30 testes passaram**, incluindo quatro cenários novos de persistência, fechamento/reabertura da conexão, seleção não confirmada, voltar/avançar, concorrência e idempotência, prevenção de substituição silenciosa, conclusão transacional e questão ausente.
- Integridade CSV: **2 testes passaram**; lint sem erros/avisos; build passou com aviso existente de chunk acima de 500 kB.
- Chromium headless, 375 × 812: importação e percurso de **292/292 questões**, inclusive as dez individualizadas; imagens, alternativas, marcadores cadastrados, aviso, respostas, avanço, feedback e overflow verificados. A seleção não confirmada sobreviveu a recarregamento e fechamento/reabertura do perfil; na questão 2, voltar à primeira e avançar preservou ambas as respostas; cancelar a substituição retornou à sessão ativa. Ao terminar, havia 292 tentativas, 145 itens de revisão, uma sessão concluída e nenhuma sessão ativa; os dados persistiram após recarregar, sem erro JavaScript. O perfil de testes foi isolado. O roteiro está em `scripts/navegacao_292.cjs` e requer Chromium e Playwright externos.
- Sem testes em dispositivo físico. Testes de software não validam anatomia.

---

# Histórico da rodada anterior

# Auditoria de correspondência — relatório da rodada atual

**Estado: parcial; a auditoria completa solicitada ainda não foi concluída.** As contagens abaixo diferenciam verificação de metadados, comparação visual preliminar e validação anatômica. Nenhuma questão foi promovida a validada. Os PDFs identificados e sem nomes foram recuperados da base do repositório para consulta local, sem envio externo.

## Resumo quantitativo

| Medida | Resultado |
|---|---:|
| Questões no banco | 292, todas provisórias |
| Indicações visuais no registro | 304, das quais 269 pontuais segundo o inventário existente |
| Pontuais com associação editorial provisória | 248; **não são 248 confirmações anatômicas** |
| Pontuais pendentes | 21 |
| Questões com vínculo direto na mesma página do registro | 278 |
| Questões sem vínculo direto na mesma página | 14, listadas abaixo |
| Referências cruzadas da p.103 corrigidas para IDs existentes | 5 |
| Questões verificadas estruturalmente por script | 292 |
| Questões com comparação preliminar do recorte e posição do ponto com a figura | 39: dez do lote de grupos e 29 das p.113–115 |
| Questões ainda sem essa comparação visual preliminar nesta rodada | 253 |
| Questões integralmente auditadas em todos os critérios pedidos nesta rodada | 0; a verificação de alternativas e explicações foi apenas estrutural |
| Correspondências confirmadas por revisão anatômica especializada | 0 |
| Ocorrências nervosas sem indicação individual inequívoca | 35; mantidas |
| Questões corrigidas, excluídas ou acrescentadas nesta rodada | 0 |

O arquivo [ANATOMIA_AUDITORIA_QUESTOES.csv](ANATOMIA_AUDITORIA_QUESTOES.csv) contém uma linha por questão, com página citada, recorte, coordenadas, alternativas, gabarito, explicação, referências e resultado; é gerado por `python3 scripts/auditoria_inventario.py`. Ele **não** afirma que a existência do arquivo prova que seu recorte corresponda à página. Os estados de revisão não são validação anatômica. A verificação automática conferiu IDs, arquivo existente, menção da página do ID na fonte, quatro alternativas textualmente distintas, gabarito em faixa, explicação não vazia, estado provisório, vínculos e repetição de arquivo mais coordenada. Conferência semântica da explicação e da posição ainda precisa de revisão humana.

## Divergências confirmadas e correção

Em `ANATOMIA_MARCADORES.csv`, cinco indicações coloridas da p.103 tinham `p112` ou `p116` no campo `questao_id`, embora esses textos não fossem IDs de questões. A comparação das p.103, 112 e 116 e dos gabaritos cadastrados mostrou que se tratava de **referências cruzadas a estruturas representadas em outras páginas**, não de pontos individuais da p.103. Corrigidos, respectivamente, para `nervoso-p112-diencefalo`, `nervoso-p112-mesencefalo`, `nervoso-p112-ponte`, `nervoso-p112-bulbo` e `nervoso-p116-cerebelo`. O estado “representada em outra página” foi preservado. Isso corrige cinco referências inválidas no registro, sem alterar questões ou alegar que os pontos dos outros recortes foram validados.

Não foi encontrada duplicata **exata** pela combinação de arquivo de imagem, marcador e tipo incorporado; não foi feita uma auditoria completa de duplicatas semânticas. Não foram detectados IDs repetidos nem duas linhas diretas vinculadas ao mesmo ID. A mesma estrutura pode aparecer em figuras ou linhas diferentes sem constituir duplicata indevida. A verificação automática não identifica recortes diferentes com a mesma figura ou pontos visualmente coincidentes.

O campo técnico `sourcePage` da importação do banco fixo continua `0`; a página textual consta em `source`. Isso não comprova que a página exibida no arquivo seja incorreta, mas impede usar `sourcePage` como página real para as questões importadas. Não foi alterado, pois a origem do banco fixo e a migração dos dados já importados precisariam de tratamento cuidadoso.

### Questões sem vínculo direto na própria página

Os seguintes IDs não aparecem como associação direta a uma indicação da sua página: `nervoso-p110-corpo-caloso`, `nervoso-p113-oculomotor`, `nervoso-p113-troclear`, `nervoso-p113-trigemeo`, `nervoso-p113-abducente`, `nervoso-p111-talamo`, `nervoso-p115-ganglio-sensitivo`, `nervoso-p116-cerebelo`, `acidente-p32-carpo`, `acidente-p32-metacarpo`, `acidente-p32-falange-mao`, `acidente-p41-tarso`, `acidente-p41-metatarso` e `acidente-p41-falange-pe`. A questão do cerebelo agora também é destino da referência cruzada da p.103; isso **não** fornece marcador individual da p.116. Ausência de associação não é prova de que a questão ou o marcador editorial seja inválido.

### Suspeitas visuais não corrigidas

- `rod5-p114-pedunculo-cerebelar`: ponto muito próximo à margem esquerda do desenho; precisa de ampliação e revisão especializada.
- `rod5-p114-piramide`: ponto próximo de raízes nervosas na imagem; sua localização exata frente à pirâmide precisa de revisão.

Não se alterou marcador, gabarito ou recorte por mera suspeita. Nos dez itens individualizados das p.16–18 e 85, foram comparados recortes e pontos com as linhas dos PDFs. Algumas linhas costais atingem transições/cartilagem e as perguntas usam a categoria da costela; posicionamento e classificação continuam provisórios. Nas p.113–115 a comparação foi preliminar, não a conferência completa das alternativas e explicações. Os recortes anteriormente aprovados não foram modificados. A verificação anterior que descartou a troca dos dois recortes indicados das p.114/115 permanece limitada a esses arquivos, não a todos os marcadores dessas páginas.

## Pendências e nervoso

As 21 indicações pendentes foram novamente examinadas nas renderizações das p.7, 12, 13, 50, 52, 64, 72, 73, 74, 84, 92, 93, 94, 97 e 114. Seus alvos pretendidos e razões individuais estão no [registro de marcadores](ANATOMIA_MARCADORES.csv). O nome no slide não resolve sozinho ponta fora da estrutura, limite incerto ou superposição; nenhum dos 21 foi convertido em nova questão nesta rodada. Por exemplo, a p.64 situa a seta da fóvea fora da cabeça femoral e a p.92 aponta uma região distal em vez de demonstrar inequivocamente ancôneo. Nas p.12–13 permanecem as dúvidas de limites e ocultação das tachinhas.

As páginas que contêm as 35 ocorrências nervosas foram reexaminadas; o resultado de cada ocorrência permanece em [ANATOMIA_OCORRENCIAS_NERVOSAS.csv](ANATOMIA_OCORRENCIAS_NERVOSAS.csv). As figuras das p.104–107 destacam regiões, não fornecendo uma indicação individual das demais entradas listadas; p.108 identifica os dois giros e o sulco central, mas não os outros dois sulcos da lista; p.109–111 repetem a figura sagital sem linha individual para as entradas pendentes; p.113 tem lista e desenho sem correspondência individual por linha; p.114 lista o par I sem indicação individual visível; p.115 não identifica individualmente as raízes ou a união em nervo misto. Não foram presumidas correspondências somente pela legenda ou por outra página.

## Testes executados

- `npm test`: 26 testes passaram.
- `npm run lint`: zero erros e avisos.
- `npm run build`: passou; permanece aviso de chunk superior a 500 kB.
- `python3 -m unittest discover -s scripts -p 'test_*.py' -v`: dois testes de integridade de referências passaram. Não verificam anatomia.
- Chromium headless, viewport 375 × 812, banco novo: importadas e respondidas **292/292** questões; verificadas imagem carregada, alternativas, aviso provisório, marcador conforme representação cadastrada, resposta correta/incorreta e avanço. Foram percorridas especificamente as dez novas. Houve 146 acertos e 146 erros segundo os gabaritos cadastrados, sem erros JavaScript nem overflow detectado. Na questão 5, sair para Questões e retornar a Estudar preservou posição e feedback. Após conclusão e recarregamento persistiram 292 questões, 292 respostas, 146 itens de revisão e uma sessão concluída.
- Ensaio separado: ao recarregar durante a questão 2, a resposta anterior persistiu, mas a sessão em andamento não foi retomada. Não existe botão de voltar à questão anterior na interface atual; testou-se o retorno à tela de estudo, não retorno individual entre questões. Não foi alterado esse comportamento nesta auditoria.

Testes de software e concordância com texto da fonte **não comprovam anatomia**. Para concluir a solicitação, ainda são necessários o exame individual completo dos 292 itens — inclusive ponto, gabarito e explicação — e a revisão especializada antes de mudar sua classificação.

## Rodada 8 — comparação adicional (sem validação especializada)

Foram comparadas **46 questões ainda não comparadas individualmente**, das páginas 23–31, 33–40, 103–109 e 112. As duas versões dos PDFs, recorte e indicação foram confrontados com os dados de resposta, alternativas, explicação e vínculos do inventário. O registro anterior foi preservado e as novas linhas estão em `ANATOMIA_REVISAO_VISUAL_LOTE_ATUAL.csv`; o inventário por questão foi regenerado. Resultado desta rodada: **41 correspondências visuais preliminares satisfatórias**, **5 inconclusivas**, **0 divergências comprovadas**, **0 correções** e **0 questões anteriormente comparadas reexaminadas como parte deste lote de 46**. Satisfatória significa apenas ausência de discrepância aparente na comparação, não confirmação anatômica ou validação por especialista.

As cinco inconclusivas são `esqueleto-p35-isquio` e `esqueleto-p36-pubis` (ponta da tachinha junto ao forame/limite), `nervoso-p108-sulco-central` (ponto editorial junto à borda vermelha entre giros) e `nervoso-p109-sulco-parieto-occipital` e `nervoso-p109-sulco-calcarino` (posição fina dos pontos em relação aos traçados). A dúvida não comprova erro nem justifica alterar recortes ou gabaritos. Em páginas nervosas com regiões coloridas e listas, o ponto é editorial e a lista não demonstra ligação individual da cor; permanece necessária revisão anatômica.

Acumulado: **114/292 com comparação visual preliminar, incluindo as cinco inconclusivas; 178 ainda sem comparação individual**. As 292 continuam provisórias e nenhuma foi validada. A triagem adicional não resolveu nenhum dos **21 marcadores pontuais pendentes** nem das **35 ocorrências nervosas sem indicação individual inequívoca**. Permanecem **14 questões sem vínculo direto na própria página**; não se confundem pontos editoriais com marcações da fonte. A triagem de pendências não equivale a nova comparação individual dessas 14 questões.

Testes repetidos nesta rodada: 30 testes Vitest e 2 testes Python passaram; lint e build passaram, com aviso de chunk acima de 500 kB. Playwright/Chromium em viewport 375×812, perfil isolado: retomada após reload e reabertura, seleção e resposta persistidas, anterior/próxima, proteção contra substituição, 292/292 respostas, conclusão e reload final passaram; 292 tentativas, 145 itens de revisão, 1 sessão concluída, nenhuma ativa e nenhum erro JS. O teste usa gabaritos cadastrados, não prova a anatomia; não houve teste em dispositivo físico.

## Rodada 9 — mais 47 comparações individuais

**Escopo:** 47 questões ainda não comparadas individualmente das páginas PDF 42 e 44–55: tarso (7), crânio (13), esterno (3), clavícula (2), escápula (12), vértebra (4) e úmero (6). Foram examinadas as versões identificada e sem nomes, recorte com ponto editorial, alvo e estruturas vizinhas; gabarito, alternativas, explicação e associação no inventário foram confrontados. A numeração e as linhas da fonte são referências, não prova isolada de anatomia. Todas continuam provisórias.

**Resultado do lote:** 41 correspondências visuais preliminares satisfatórias; 6 inconclusivas; nenhuma divergência comprovada e nenhuma correção. Correspondência satisfatória não equivale a validação especializada. As seis inconclusivas, registradas individualmente, são:

- `esqueleto-p42-talus`: mancha escura residual sobreposta ao ponto no recorte dificulta a inspeção da superfície.
- `acidente-p44-estiloide-temporal`: ponto no extremo de projeção delgada, parcialmente junto ao fundo.
- `esqueleto-p44-condilar-rod4` e `esqueleto-p44-coronoide-rod4`: limites dos processos junto ao arco e articulação são pouco nítidos ou parcialmente encobertos.
- `acidente-p54-tuberculo-menor`: relevo proximal discreto próximo a outras estruturas.
- `acidente-p55-sulco-intertubercular`: relevo/sulco pouco definido e limites não inequívocos nesta vista.

Nenhuma dessas dúvidas prova erro ou autoriza deslocar ponto/alterar gabarito. Algumas explicações são genéricas, mas não foi identificada uma divergência comprovada. Foram mantidos os recortes e as questões.

**Acumulado:** 161/292 questões passaram por comparação visual preliminar, incluindo resultados inconclusivos; 131 ainda não passaram por comparação individual. Os 5 casos inconclusivos da rodada 8 não foram reexaminados nesta rodada por falta de evidência nova útil. Não há questão nervosa não examinada individualmente segundo o inventário atual; as 14 sem vínculo direto na página já haviam recebido comparação preliminar, mas continuam sem vínculo inequívoco. Sua contagem não é somada às 47. Entre os 21 marcadores pendentes, as linhas da cavidade glenoidal p.50 e face posterior p.52 foram novamente confrontadas nas duas versões e continuam pendentes. Nenhuma das 35 ocorrências nervosas sem indicação individual foi resolvida nesta rodada. O número de registros pendentes, vínculos e questões não deve ser somado como se fossem conjuntos disjuntos.

**Registros:** o histórico permanece em `ANATOMIA_REVISAO_VISUAL_LOTE_ATUAL.csv`; `ANATOMIA_AUDITORIA_QUESTOES.csv` foi regenerado, com 292 linhas, 278 vínculos na própria página, 14 sem, 16 alertas estruturais e zero vínculos com IDs inválidos. Inventário por página e observações dos marcadores foram atualizados. Os CSVs são rastreabilidade, não validação anatômica.

**Verificação funcional:** sem alteração de código, dados do banco de questões ou recortes nesta rodada. Passaram 30 testes Vitest e 2 testes Python de inventário. Playwright/Chromium em viewport 375×812 e perfil isolado percorreu 292 questões, com retomada após reload e reabertura, seleção e resposta persistidas, anterior/próxima, proteção contra substituição, conclusão e reload: 292 tentativas, 145 itens de revisão, uma sessão concluída, nenhuma ativa e zero erros de página. Esse teste usa o gabarito cadastrado e não valida anatomia. Lint e build não foram repetidos nesta rodada por não haver mudanças de código; passaram na rodada anterior, com aviso de chunk grande. Não houve teste em dispositivo físico.

## Rodada 10 — 46 questões ainda não comparadas

**Seleção e método.** Foram selecionadas exclusivamente 46 questões cujo status anterior era `não concluída`: 42 ósseas das páginas PDF 56–69 e quatro musculares das páginas 71–72. Para cada uma foram confrontadas as duas versões do PDF, a página, a imagem/recorte, a posição do ponto editorial, as estruturas adjacentes, gabarito, alternativas, explicação e referência individual no CSV de marcadores. As explicações de várias questões são genéricas; sua ausência de contradição aparente não as transforma em validação anatômica. Uma linha ou legenda não foi tomada isoladamente como prova. Na p.69 os nomes ficam próximos às extremidades da fíbula, sem linha pontual explícita; os pontos são editoriais.

**Resultado desta rodada:** 36 correspondências visuais preliminares satisfatórias, 10 inconclusivas, nenhuma divergência comprovada, nenhuma correção e nenhuma questão já comparada reexaminada. Satisfatória significa compatibilidade aparente com a figura e suas relações, não validação especializada. As dez inconclusivas são:

| Questão | Motivo da incerteza |
|---|---|
| `esqueleto-p56-crista-medial-rod4` | Ponto interno próximo à borda; limite da crista em relação ao tracejado é pouco definido. |
| `acidente-p57-tuberosidade-deltoidea` | Relevo pouco visível na diáfise, apesar da proximidade da seta da fonte. |
| `esqueleto-p59-tuberosidade-rod4` | Relevo da tuberosidade da ulna pouco distinto na figura separada. |
| `acidente-p61-espinha-anteroinferior` | Ponto na borda e seta original fora da peça; projeção discreta. |
| `acidente-p61-espinha-posteroinferior` | Ponto e seta original junto ao fundo, sem relevo exato inequívoco. |
| `acidente-p62-incisura-isquiatica-maior` | Ponto próximo ao limite superior da concavidade; extensão do alvo exige confirmação. |
| `acidente-p64-colo-femur` | Ponto na transição próxima ao trocanter, com limite fino do colo incerto. |
| `acidente-p68-tuberosidade-tibia` | Ponto abaixo de relevo esbranquiçado; limites na peça são incertos. |
| `muscular-p71-ventre-occipital` | Região apresenta sobreposição de vasos/nervos e delimitação do ventre incerta. |
| `muscular-p72-procero` | Região medial estreita e próxima do abaixador do supercílio. |

Não se alterou questão por mera suspeita; pontos em concavidades ou margens não são automaticamente classificados como erros. Detalhes individuais e vínculos estão em `ANATOMIA_REVISAO_VISUAL_LOTE_ATUAL.csv`; o inventário por questão foi regenerado e os de páginas e marcadores atualizados. Os seis inconclusivos da rodada 9 e os demais casos anteriores permanecem abertos: não houve nova evidência suficiente para reclassificá-los nesta rodada.

**Acumulado:** 207 das 292 questões receberam comparação preliminar, incluindo inconclusivas; **85** ainda aguardam comparação individual. Todas seguem provisórias. Permanecem **21 marcadores pontuais pendentes**, **35 ocorrências nervosas sem indicação individual inequívoca** e **14 questões sem vínculo direto na própria página**. Esses totais não são conjuntos necessariamente disjuntos. Não foram feitas novas associações ou afirmações de resolução nessas pendências.

**Integridade e funcionalidade:** o inventário gerado registra 292 questões, 278 vínculos na própria página, 14 sem vínculo, 16 alertas estruturais e zero vínculos com IDs inválidos. Passaram os 2 testes Python de rastreabilidade e 30 testes Vitest. Em Chromium 375×812 e perfil isolado, o roteiro percorreu as 292 questões, com retomada após reload e reabertura, persistência de seleção/resposta, anterior/próxima, proteção de substituição, conclusão e reload final: 292 tentativas, 145 itens de revisão, uma sessão concluída, zero ativas e zero erros de página. Não houve alteração de código, banco de questões ou recortes nesta rodada; lint e build não foram repetidos. Esses testes não validam anatomia e não substituem teste em dispositivo físico.

## Rodada 11 — 44 novas comparações visuais individuais

**Escopo e método.** Selecionadas exclusivamente 44 questões cujo resultado anterior era `não concluída`, todas musculares, das páginas PDF 73–86. Para cada questão foram confrontados os dois PDFs originais, a página, o recorte e o ponto editorial com a linha da fonte e as estruturas vizinhas; também foram examinados gabarito, alternativas, explicação e vínculo no registro de marcadores. O ponto editorial não é uma seta original. O nome na fonte, isoladamente, não comprova o alvo. Muitas explicações são genéricas, de modo que sua compatibilidade aparente não substitui revisão especializada.

**Resultado desta rodada:** 20 correspondências visuais preliminares satisfatórias; 24 inconclusivas; zero divergências comprovadas e zero correções. Não houve reexame de questões previamente comparadas, nem alteração de recortes, marcadores ou gabaritos. Satisfatória significa apenas ausência de discrepância aparente na comparação, não validação anatômica.

**Inconclusivas:** os 24 registros detalhados em `ANATOMIA_REVISAO_VISUAL_LOTE_ATUAL.csv` são:

- P.74: `muscular-p74-zigomatico-maior` e `muscular-p74-zigomatico-menor` — feixes estreitos próximos de outros músculos faciais.
- P.75–76: `muscular-p75-depressor-angulo-boca`, `muscular-p75-depressor-labio-inferior`, `muscular-p75-risorio` e `muscular-p76-bucinador` — limites ou sobreposição de feixes da boca e bochecha.
- P.77: `muscular-p77-auricular-anterior`, `muscular-p77-auricular-posterior`, `muscular-p77-auricular-superior` e `muscular-p77-temporoparietal` — fibras estreitas, próximas ou sobrepostas a vasos e nervos.
- P.79: `muscular-p79-escaleno-anterior`, `muscular-p79-escaleno-medio`, `muscular-p79-escaleno-posterior` e `muscular-p79-levantador-escapula` — delimitação entre feixes cervicais e estruturas vizinhas.
- P.80–81: `muscular-p80-esterno-hioideo`, `muscular-p80-omo-hioideo`, `muscular-p81-peitoral-menor` e `muscular-p81-serrato-anterior` — feixes adjacentes ou limites na área dissecada.
- P.83: `muscular-p83-romboide-maior` e `muscular-p83-romboide-menor` — separação fina de feixes próximos à escápula.
- P.85–86: `muscular-p85-biceps-braquial`, `muscular-p85-braquial`, `muscular-p86-triceps-rod4` e `rod5-p86-braquial` — limites de camadas ou pontos próximos à margem e nervos.

Essas dúvidas não comprovam erro; não foi forçada identificação. Os casos inconclusivos das rodadas anteriores permanecem sem reclassificação, pois não surgiu evidência nova suficiente para resolvê-los.

**Progresso:** 251 de 292 questões (**86,0%**) possuem alguma comparação visual preliminar registrada, incluindo as inconclusivas; **41** aguardam comparação individual. Todas continuam provisórias, sem validação especializada. Permanecem **21 marcadores pontuais pendentes**, **35 ocorrências nervosas sem indicação individual inequívoca** e **14 questões sem vínculo direto na própria página**. Essas contagens podem se sobrepor e não devem ser somadas. Nenhuma dessas pendências foi declarada resolvida nesta rodada.

**Rastreabilidade e testes:** o histórico foi mantido no CSV de revisão; atualizados também os inventários por página, marcadores e questão. A auditoria estrutural regenerada registra 292 questões, 278 com vínculo na própria página, 14 sem, 16 alertas e nenhum vínculo com ID inválido. Passaram 2 testes Python e 30 testes Vitest. No Chromium com viewport 375×812 e perfil isolado, o percurso das 292 questões verificou retomada após reload e reabertura, seleção e resposta persistidas, anterior/próxima, proteção contra substituição, conclusão e reload final: 292 tentativas, 145 itens de revisão, uma sessão concluída, nenhuma ativa e zero erros de página. Não houve alteração de código, banco de questões ou imagens; lint e build não foram repetidos. Testes funcionais não validam anatomia; não houve teste em dispositivo físico.

## Rodada 12 — 41 comparações restantes

Selecionadas exclusivamente as 41 questões anteriormente marcadas `não concluída`, das páginas 87–91 e 93–101. Confrontados os dois PDFs, páginas, recortes e pontos editoriais com as linhas e estruturas vizinhas; examinados gabaritos, alternativas, explicações e vínculos de inventário. Ampliações foram usadas para inspecionar os pontos. Os registros anteriores não foram reclassificados. A maioria das explicações é genérica e compatibilidade textual não comprova anatomia.

**Resultado:** 15 correspondências preliminares satisfatórias e 26 inconclusivas por fronteiras pouco claras, proximidade ou sobreposição. A justificativa individual está em `ANATOMIA_REVISAO_VISUAL_LOTE_ATUAL.csv` e o resultado foi incorporado à auditoria por questão. Nenhuma divergência foi considerada visualmente comprovada; não foram alteradas questões, gabaritos ou recortes. Resultado satisfatório significa apenas ausência de discrepância aparente, não validação especializada.

**Acumulado:** 292/292 questões têm comparação visual preliminar registrada, inclusive inconclusivas; zero aguardam uma primeira comparação individual. Todas as 292 continuam provisórias e nenhuma foi validada anatomicamente por especialista. Permanecem separadamente 21 marcadores pontuais pendentes, 35 ocorrências nervosas sem indicação individual inequívoca e 14 questões sem vínculo direto na própria página; essas categorias podem se sobrepor e não devem ser somadas. Os inconclusivos anteriores e as duas suspeitas da p.114 seguem abertos.

**Integridade e estabilidade:** auditoria regenerada com 292 questões, 278 vínculos diretos, 14 sem vínculo direto, 16 alertas estruturais e zero vínculos inválidos; 2 testes Python e 30 Vitest passaram. No Chromium em viewport 375×812, o roteiro percorreu 292 questões, verificou retomada e navegação, e registrou 292 tentativas, 145 itens de revisão, uma sessão concluída, nenhuma ativa e zero erros de página. Sem mudanças de código nesta rodada, lint e build não foram repetidos; passaram na rodada 8, com aviso de chunk grande no build. Não houve teste em dispositivo físico; testes funcionais não validam anatomia.
