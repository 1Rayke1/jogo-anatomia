# Implementação do PDF de Anatomia — progresso

**Estado: EM ANDAMENTO — NÃO CONCLUÍDO.** O arquivo principal tem 116 páginas. Foram feitas triagem visual por miniaturas de todas as páginas, extração de texto das duas versões e comparação direcionada dos itens já implementados. Isso **não equivale** a investigar e identificar todos os marcadores. O inventário preliminar por página está em [ANATOMIA_INVENTARIO.csv](ANATOMIA_INVENTARIO.csv); campos de alvos e contagens não verificados estão identificados como pendentes.

## Medidas atuais

| Indicador | Estado |
|---|---:|
| Páginas do PDF principal | 116 |
| Páginas com triagem visual/textual inicial | 116 |
| Aberturas de seção | 4 (1, 43, 70, 102) |
| Páginas restantes com conteúdo anatômico potencial | 112 — triagem inicial, aproveitamento não confirmado |
| Páginas com questões integradas | 109 — 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90, 91, 93, 94, 95, 96, 97, 98, 99, 100, 101, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116 |
| Páginas de conteúdo ainda sem questões | 3 — conteúdo potencial; aproveitamento não confirmado |
| Estruturas distintas com questão integrada | Não recalculado: pode haver repetição entre páginas |
| Questões criadas e integradas ao arquivo local | 292 |
| Questões com `validated` | 0 |
| Questões `provisional` jogáveis | 292 |
| Questões `draft` integradas | 0 |
| Indicações pontuais da fonte inventariadas | 269: 248 associadas provisoriamente e 21 pendentes |
| Indicações pontuais ainda sem questão individual | 21 pendentes por incerteza |
| Ocorrências nervosas antes listadas sem marcador | 40 examinadas: 5 com correspondência por cor e 35 sem indicação individual inequívoca |
| Páginas inteiramente concluídas e revisadas | 0; as 109 com questões permanecem provisórias ou têm alvos pendentes |
| Sistemas integralmente concluídos | Nenhum |

A importação no IndexedDB é **iniciada pelo usuário** em Questões → **Carregar banco local**. A importação é aditiva por ID e não sobrescreve questões existentes, favoritos ou histórico. Não há como afirmar que não existam duplicatas semânticas com questões manuais já existentes em um navegador. Todas as 292 questões atuais mostram aviso de conteúdo provisório. As avaliações `CONFIRMADA` do relatório anterior eram investigação visual dos recortes, não revisão especializada nem validação de questão; não foram convertidas em `validated`.

Para resultados mais recentes, consulte [ANATOMIA_RELATORIO_AUDITORIA.md](ANATOMIA_RELATORIO_AUDITORIA.md). A sessão em andamento agora é retomável no mesmo navegador e possui navegação anterior/próxima; seções de etapas anteriores abaixo são históricas.

## Organização e lotes

- **Esquelético — crânio (PDF 2–15): em andamento.** Questões integradas nas páginas 2–11, 14 e 15. Vômer e conchas nasais inferiores seguem sem gabarito seguro; demais páginas ainda pendentes de mapeamento individual. Os recortes do Lote 1 não foram substituídos.
- **Esquelético — tórax, coluna, cinturas e membros (PDF 16–42): em andamento.** Ossos isolados (27–31 e 37–40), regiões vertebrais (20, 23–26), grupos da mão e do pé (32, 41) e costelas (16–18) têm marcação editorial; esterno (19), atlas (21), áxis (22) e porções da pelve (34–36) usam tachinhas originais. Outras páginas e alvos requerem tratamento.
- **Esquelético — acidentes anatômicos (PDF 44–69): em andamento.** Todas essas páginas têm ao menos um alvo convertido; o mapeamento é parcial em várias delas e as posições continuam provisórias.
- **Muscular (PDF 71–101): em andamento.** Há 89 questões; a página 92 ainda não tem questão, além de alvos não mapeados nas demais. As posições foram transferidas individualmente das linhas da fonte e requerem revisão.
- **Nervoso (PDF 103–116): em andamento.** Seis questões nas páginas 104–105: lobos frontal, parietal, temporal e occipital, cerebelo e ínsula. As imagens originais não tinham alfinete vermelho: foi adicionada uma única marcação editorial por questão. Há também questões nas páginas 103 e 106–116. Todas precisam de revisão especializada; os demais alvos continuam pendentes.

### Páginas do sistema nervoso

- **102:** abertura; **103:** telencéfalo em recorte sem legenda, visão geral parcialmente tratada.
- **104:** lobos e cerebelo; **105:** ínsula; ambas parcialmente implementadas.
- **106–107:** três giros frontais e três temporais implementados; sulcos pendentes. **108:** giros pré e pós-central e sulco central implementados em recorte parcial; outros sulcos pendentes. **109–110:** sulcos parieto-occipital e calcarino e corpo caloso implementados; demais alvos pendentes. **111:** tálamo provisório; demais subdivisões do diencéfalo pendentes. **112:** mesencéfalo, ponte, bulbo e região do diencéfalo implementados.
- **113:** quatro nervos cranianos provisórios; 114: dez nervos cranianos provisórios (II–XI) e outras oito estruturas; **115:** três meninges, gânglio dorsal, canal central e substâncias cinzenta e branca em recortes parciais; raízes e nervo misto pendentes; **116:** cerebelo provisório. Esses temas constam das imagens/legendas, mas o mapeamento individual das estruturas e marcadores ainda não foi concluído. Algumas imagens mantêm textos incorporados mesmo na versão dita “sem nomes”.
- A lista do PDF identificado na página 113 repete o numeral VII para vestibulococlear; a página 114 usa VIII. Os pares III–VI foram comparados com a figura da página 114; o vestibulococlear foi incluído provisoriamente na página 114; outros alvos permanecem pendentes.

A triagem não identificou seções autônomas de sistemas cardiovascular, respiratório, digestório, urinário ou reprodutor; não foram criadas seções ou estruturas artificiais para eles.

## Riscos e limitações

- É indispensável revisar manualmente cada gabarito e cada alvo; testes de software não comprovam anatomia. O vômer e a concha inferior seguem pendentes.
- O PDF contém imagens com atribuição/marcas de terceiros, inclusive Kenhub e Dreamstime (imagem da página 106 adicionada nesta rodada). A imagem da ínsula preserva a marca original; direitos de reutilização/redistribuição não foram verificados. Verificar autorização antes de qualquer publicação.
- Ambos os PDFs preservam legendas em várias páginas do conjunto esquelético; em outras as figuras mantêm texto embutido. Para não revelar gabaritos e preservar um único marcador, o processamento das páginas multialvo exige trabalho específico, não extração cega.
- O formato atual mantém as questões importadas localmente e não atualiza um ID existente automaticamente; alterações futuras em conteúdo já importado exigem estratégia de atualização que preserve edições e histórico.
- Renderização e interações foram verificadas em Chromium automatizado com viewport móvel, não em dispositivo físico. Estudo após recarregar sem rede não foi garantido.

## Testes desta etapa

- `npm test`: 26 testes passaram, incluindo schema, imagens existentes, alternativas, IDs, importação repetida e preservação de dados locais em IndexedDB simulado.
- `npm run lint`: sem erros ou avisos.
- `npm run build`: passou, com aviso de bundle maior que 500 kB.
- Chromium/viewport 375×812: importação de 19 questões e repetição sem duplicação por ID; filtro do sistema nervoso, imagem, aviso provisório, resposta e persistência após recarregar. Outra sessão percorreu todas as 19 imagens/questões, verificou quatro alternativas, presença de marcador adicional apenas quando necessário, feedback, resultado de 18 acertos/1 erro e registro de revisão. Testes exercitam o gabarito cadastrado, **não validam sua exatidão anatômica**.

## Lote adicional — giros, sulcos e tronco

Foram adicionadas 13 questões provisórias com marcação editorial sobre figuras das páginas 106, 107, 109 e 112; a questão do corpo caloso usa a figura da página 109, repetida na 110. Os recortes e as 19 questões anteriores foram preservados. As cores e a posição orientam os alvos, mas a correspondência dos sulcos e os limites anatômicos precisam de revisão especializada. As figuras 109/110 mantêm traços coloridos originais, além do marcador editorial. Não houve teste de navegador para as novas questões nesta rodada.

Testes após o acréscimo: `npm test` (26 testes passaram), `npm run lint` e `npm run build` passaram; permanece o aviso de bundle acima de 500 kB.

### Lote desta rodada — nervos cranianos (p. 113)

Quatro questões provisórias: III, IV, V e VI, a partir da comparação topográfica com a figura legendada da página 114. Marcadores editoriais isolados, não presentes na fonte. Não se presumiu que a lista da página 113 mapeie os demais nervos; esses continuam pendentes, inclusive pela divergência VII/VIII da fonte. Revisão especializada necessária.

### Lote desta rodada — musculatura do tronco e da coxa

Dezoito questões provisórias nas páginas 81–83, 93 e 96. Os pontos foram transferidos individualmente das extremidades das linhas do PDF identificado para as imagens incorporadas, sem conservar as demais linhas. A fonte chama o latíssimo de grande dorsal e o bíceps femoral de bíceps da coxa. Nem todos os alvos dessas páginas foram necessariamente tratados; a revisão anatômica permanece necessária.

### Lote desta rodada — sulco central e meninges (p. 108 e 115)

Três questões dos giros e do sulco central e três das camadas meníngeas. Os recortes excluem rótulos incorporados à figura; são parciais e devem ser revistos por especialista. A medula espinal, raízes e demais estruturas da p. 115 ainda não foram integralmente mapeadas.

### Lote desta rodada — ossos do crânio, tórax e atlas

Sete questões provisórias nas páginas 2, 3, 5–7, 19 e 21; cada recorte mantém uma tachinha original. Nas páginas 6 e 7 foi escolhida a figura da base interna do crânio, excluindo a segunda tachinha. A página 4 permanece pendente porque a ponta está próxima à sutura; 8 e 9 exigem conferência fina das estruturas vizinhas. Nada foi marcado como validado.

### Lote desta rodada — face, braço e perna

Treze questões provisórias nas páginas 78, 85, 98–100, com pontos transferidos das linhas individuais das figuras identificadas. A figura foi extraída sem as linhas e reorientada conforme a transformação do PDF; o resultado exige revisão anatômica. As páginas com mais alvos permanecem parcialmente tratadas.

### Lote desta rodada — pescoço e quadríceps

Sete questões provisórias nas páginas 80 e 94; o recorte da primeira figura da p. 94 não inclui a segunda figura e seu alvo vasto intermédio, que permanece pendente. Marcadores editoriais transferidos a partir das linhas individuais; requerem revisão especializada.

### Testes da rodada atual

Após cada lote, `npm test` (26 testes), `npm run lint` e `npm run build` passaram. Permanece o aviso de bundle acima de 500 kB. Em Chromium automatizado no viewport 375 × 812, o banco de 87 questões foi importado e todas foram percorridas: imagens carregaram, havia quatro alternativas e aviso provisório, respostas foram confirmadas e a sessão terminou (33 acertos/54 erros ao escolher sempre a primeira alternativa), sem erro de página nem overflow horizontal. Um teste separado verificou persistência das 87 questões após recarregar. Nenhum desses testes valida a anatomia. Não foram testados aparelhos físicos.

### Rodada atual — regiões encefálicas e gânglio espinal

Quatro questões provisórias: telencéfalo (103), tálamo (111), gânglio da raiz dorsal (115) e cerebelo (116). No diagrama espinal apenas a intumescência ganglionar foi convertida; as raízes e sua orientação continuam pendentes, pois não há linhas identificadoras individuais suficientes. O recorte da página 116 conserva marcas de origem Kenhub; direitos não verificados. Demais nervos cranianos permanecem pendentes quando a correspondência com a figura identificada não é clara.

### Rodada atual — musculatura da face, pescoço, dorso e antebraço

Foram acrescentadas 28 questões provisórias nas páginas 71, 73, 75–76, 79, 84 e 87–91. As posições foram transferidas individualmente das extremidades das linhas da versão identificada para a imagem incorporada sem linhas. Nem todos os alvos dessas páginas foram tratados; alguns são estreitos ou se sobrepõem e exigem revisão anatômica especializada.

### Rodada atual — acidentes ósseos

40 questões provisórias nas páginas 48–50, 53, 57–58, 60–65 e 68–69. Pontos editoriais foram colocados junto às extremidades das setas da fonte (ou em posições anatômicas evidentes para a fíbula), sobre imagens sem setas. Os pontos ligeiramente externos das setas foram ajustados para a estrutura quando necessário. A fóvea da cabeça femoral e demais alvos não mapeados permanecem pendentes; revisão especializada é obrigatória.

### Rodada atual — porções do osso do quadril

Três questões provisórias nas páginas 34–36, com uma tachinha original por recorte. As indicações de ílio, ísquio e púbis seguem o modelo e a topografia, com limites entre ossos fusionados sujeitos à revisão anatômica.

### Rodada atual — acidentes do crânio, escápula, úmero e fêmur

32 questões provisórias em 44–47, 51–52, 54–56 e 66–67. Cada ponto foi comparado individualmente com as setas do PDF identificado; quando elas terminavam fora do osso, o ponto foi aproximado do alvo. Áreas pequenas e limites, inclusive fossas e côndilos, requerem revisão por especialista; alvos não incluídos permanecem pendentes.

### Rodada atual — braço, pelve e perna posterior

Dez questões provisórias nas páginas 86, 95, 97 e 101. As extremidades das linhas foram transferidas individualmente para as imagens sem as linhas; estruturas profundas e pequenas da região glútea permanecem parcialmente pendentes. Revisão especializada é necessária.

### Rodada atual — acidentes da ulna

4 questões provisórias na página 59, com a figura lateral direita isolada sem setas. O alvo tuberosidade, presente na segunda figura da página, continua pendente. Revisão especializada necessária.

### Rodada atual — regiões vertebrais, mão e pé

11 questões provisórias nas páginas 20, 23–26, 32 e 41, com imagem extraída sem chaves e um marcador editorial em cada região. As regiões vertebrais foram relacionadas às chaves e cores da fonte; na mão e no pé, os pontos distinguem carpo ou tarso, metacarpo ou metatarso, e falanges. A marcação não identifica ossos individuais do carpo ou tarso; os demais alvos permanecem pendentes de revisão.

### Rodada atual — grupos de costelas

3 questões provisórias nas páginas 16–18. Um ponto editorial foi colocado em uma das costelas indicadas em cada figura. As alternativas distinguem explicitamente costelas falsas não flutuantes de flutuantes, pois as flutuantes também são classificadas como falsas em sentido amplo. A posição exata requer revisão.

### Rodada atual — áxis

Uma questão provisória sobre C2 na página 22, com a tachinha original e recorte da região cervical; a figura isolada adjacente foi excluída do recorte. A ponta e os limites da vértebra devem ser revisados.

### Testes finais da rodada atual

Após cada lote, `npm test` (26 testes), `npm run lint` e `npm run build` passaram; persiste o aviso de bundle acima de 500 kB. Em Chromium automatizado a 375 × 812, as 223 questões foram importadas e percorridas: imagens carregaram, quatro alternativas e aviso provisório apareceram, respostas foram confirmadas, a sessão concluiu e os dados persistiram ao recarregar. Não houve erro de página ou overflow horizontal detectado. Escolher a primeira opção gerou 84 acertos e 139 erros; isso testa o fluxo, não a exatidão anatômica. Não houve teste em dispositivo físico.

### Rodada atual — ossos do carpo e tarso (33 e 42)

Foram adicionadas 15 questões provisórias. Os oito números da p. 33 e os sete números da p. 42 foram associados individualmente à legenda da versão identificada e transferidos para as imagens subjacentes sem as sobreposições numéricas do PDF. Na p. 42 permanecem marcas impressas no modelo, que não são a legenda numérica da questão. Limites entre ossos próximos exigem revisão especializada.

### Rodada atual — marcadores cranianos (4 e 8)

Foram adicionadas duas questões provisórias: occipital e lacrimal. O exame ampliado mostra a ponta da p. 4 inferior à sutura e a da p. 8 na região medial da órbita; ambas estão perto de limites e precisam de confirmação especializada. À época os marcadores das páginas 9, 12 e 13 permaneciam pendentes; posteriormente foi criada uma questão provisória na página 9.

### Rodada atual — músculos da face e couro cabeludo (72, 74, 77)

Dez questões provisórias, com pontos transferidos individualmente das linhas do PDF identificado para a figura sem as linhas. As estruturas da região facial são pequenas e algumas linhas da p. 74 se sobrepõem; o abaixador do supercílio e dois alvos próximos da p. 74 ainda exigem mapeamento seguro. Todas as posições e os gabaritos devem ser revistos por especialista.

### Rodada atual — osso nasal (p. 9)

Uma questão provisória com a tachinha original: a posição na ponte nasal e a legenda sustentam a identificação provável. A ponta está próxima aos limites com frontal e maxila; não é uma confirmação definitiva.

### Rodada atual — nervos cranianos (114)

Quatro questões provisórias para V, VI, VII e VIII, com marcador editorial sobre recorte central sem nomes. As linhas originais permanecem na figura. Outros nervos e estruturas desta página ainda não foram mapeados; posição e gabarito requerem revisão especializada.

### Verificação após as últimas adições

Com 255 questões, `npm test` passou (26 testes), `npm run lint` passou sem avisos e `npm run build` passou com aviso de bundle acima de 500 kB. Em Chromium automatizado a 375 × 812, as 255 questões foram percorridas com imagens, alternativas e aviso provisório; a sessão terminou e a contagem persistiu após recarga, sem erro de página ou overflow horizontal detectado. Escolher sempre a primeira alternativa produziu 116 acertos e 139 erros; isso não valida anatomia. Não houve teste em aparelho físico.

### Rodada posterior — nervos, medula, mandíbula, úmero, ulna e braço

Foram preservadas as 255 questões anteriores e adicionadas **14 questões provisórias**: cinco na página 114 (oculomotor III, troclear IV, glossofaríngeo IX, vago X e acessório XI), duas na 115 (substância cinzenta e branca), duas na 44 (processos coronoide e condilar da mandíbula), duas na 56 (cristas supraepicondilares), uma na 59 (tuberosidade da ulna, figura isolada) e duas na 86 (deltoide e tríceps). Os pontos editoriais foram comparados com as linhas, traços ou legendas da fonte; a identificação e a posição continuam sujeitas a revisão especializada. As figuras da p. 114 são novas questões em uma figura diferente da p. 113, não substituições das anteriores. As raízes e o nervo misto da p. 115 continuam pendentes: o esquema não permite afirmar a conexão com segurança suficiente. Não foram encontrados plexos nervosos identificados na triagem; o plexo coroide listado na p. 110 não é um plexo nervoso.

#### Contagem de pendências

O inventário agora apresenta, para cada página, contagem de questões, **mínimo conhecido** de marcadores não convertidos, nomes dos marcadores conhecidos e itens listados sem apontamento individual. O número zero nessa coluna **não comprova** que não haja outros marcadores: a recontagem visual individual completa das 109 páginas ainda não foi concluída. Foram documentados **pelo menos 31 marcadores originais pendentes**: 5 no esquelético (incluindo os das páginas 12 e 13), 14 no muscular (incluindo o da página 92) e 12 no nervoso. Destes, **28** estão nas 109 páginas com questões e **3** nas páginas sem questões. Há ainda **40 ocorrências de itens listados sem marcador individual** nas páginas nervosas; são candidatos de triagem, não 40 marcadores nem 40 gabaritos seguros, e alguns repetem estruturas em páginas diferentes. O total de marcadores ainda não identificados pode ser maior. Não se deve declarar páginas concluídas nem converter uma legenda em gabarito apenas por ela existir.

#### Verificação técnica posterior

Com 269 questões, `npm test` passou (26 testes), `npm run lint` passou sem avisos e `npm run build` passou com aviso de bundle acima de 500 kB. Chromium automatizado em viewport 375 × 812 percorreu as 269 questões, conferiu carregamento das imagens, alternativas e avisos, concluiu a sessão e confirmou persistência após recarga; não foram detectados erros de página ou overflow horizontal. Escolher sempre a primeira alternativa gerou 126 acertos e 143 erros: isso testa o fluxo, não a anatomia. Não houve teste em aparelho físico. Direitos de redistribuição das figuras continuam não verificados.

### Etapa posterior — inventário por indicação e novos alvos

Foram adicionadas **13 questões provisórias**, sem alterar as 269 existentes: nove na página 114 (nervo óptico, quiasma e trato ópticos, corpo mamilar, pedúnculos cerebral e cerebelar médio, ponte, pirâmide bulbar e medula espinal); uma na 115 (canal central); uma na 51 (face posterior da escápula); uma na 86 (braquial); e uma na 6, para a segunda tachinha, na vista lateral do esfenoide. As imagens novas foram recortadas sem legendas e os pontos foram comparados às indicações da fonte. A segunda vista da p. 6 não substitui a questão existente da vista intracraniana. Pontos próximos de limites, especialmente pedúnculos, medula e braquial, requerem revisão especializada. A p. 51 tinha uma seta adicional não registrada na contagem anterior; também foi registrada a segunda tachinha da p. 7, ainda pendente.

#### Inventário individual e critério de contagem

A triagem visual abrangeu as 116 páginas, e o arquivo [ANATOMIA_MARCADORES.csv](ANATOMIA_MARCADORES.csv) relaciona **304 indicações visuais por página**, incluindo 269 marcações pontuais (tachinhas, setas/linhas, números e chaves) e 35 indicações por cor, legenda junto à imagem ou figura isolada. Não confundir indicação visual com validação anatômica. A associação das questões anteriores foi levantada com base no banco e nas legendas da fonte: **a conferência especializada das posições e a verificação fina da correspondência de todas as questões preexistentes ainda não foram concluídas**, portanto a contagem é de trabalho e pode necessitar correção.

Das **269 marcações pontuais**, 238 têm questão provisória associada à mesma página; outras 10 linhas (páginas 16–18 e 85) indicam exemplos de uma categoria já representada em grupo, mas não têm questão individual para cada linha; **21 permanecem pendentes** por ambiguidade de alvo ou posição. Assim, 248 estão identificadas ou representadas por grupo, mas **31 não têm questão individual**. Das 35 outras indicações visuais, 30 têm questão na página e cinco regiões coloridas da p. 103 estão representadas em outras páginas. Essas classificações são provisórias, não atestam que o mapeamento é anatomicamente correto nem que a cobertura está validada.

Os 21 pontos pendentes distribuem-se por **7, 12, 13, 50, 52, 64, 72, 73, 74, 84, 92, 93, 94, 97 e 114**; são três nas páginas sem qualquer questão (12, 13 e 92) e 18 nas páginas já trabalhadas. Os 10 pontos adicionais representados apenas em grupo ficam em **16, 17, 18 e 85**. As páginas 12 e 13 mantêm tachinhas em regiões de limite ou ocultas; na 92 a extremidade da linha rotulada ancôneo parece estar em outro ventre muscular. Não foi forçado gabarito para elas. Raízes e nervo misto da p. 115 permanecem sem questão por não haver linha individual segura.

A conferência das **40 ocorrências nervosas** está em [ANATOMIA_OCORRENCIAS_NERVOSAS.csv](ANATOMIA_OCORRENCIAS_NERVOSAS.csv): cinco na p. 103 têm correspondência por cor e já estão representadas em outras páginas; 35 não têm ligação individual inequívoca entre lista e figura. Isso inclui o par I da p. 114, as raízes da p. 115 e o plexo coroide da p. 110. Este último não é um plexo nervoso; não foi identificado plexo nervoso rotulado na triagem. Não foram criadas questões apenas com base em lista.

#### Testes da etapa

Com 282 questões, `npm test` passou (26 testes), `npm run lint` passou sem avisos e `npm run build` passou com aviso de bundle acima de 500 kB. Chromium automatizado em viewport 375 × 812 percorreu as 282 questões, conferiu imagens, quatro alternativas e aviso provisório, terminou a sessão e confirmou persistência após recarga; não detectou erros de página ou overflow horizontal. Escolher sempre a primeira alternativa gerou 139 acertos e 143 erros. Não houve teste em dispositivo físico. Testes funcionais não validam anatomia ou direitos das figuras.

## Próximo lote a executar

Conferir finamente as associações e posições das indicações inventariadas, resolver as 21 pendências e as 10 linhas apenas representadas em grupo, priorizando sistema nervoso; manter em investigação as três páginas ainda sem questão (12, 13 e 92), sem atribuir gabarito quando a ponta não o sustentar. Na 92, a linha rotulada ancôneo parece incidir sobre ventre muscular distal, exigindo confirmação especializada. Em seguida continuar nervos cranianos, medula e raízes, e todos os alvos pendentes das páginas parcialmente convertidas (inclusive 72, 74 e 114). Revisar as 282 questões e permissões das imagens. Não declarar conclusão sem tratar as incertezas e obter revisão especializada.

## Rodada 6 — individualização e limites da auditoria

O banco contém **292 questões provisórias**, preservando as 282 anteriores. As dez novas individualizam dez linhas antes registradas em grupo: seis na p.16, duas na p.17, uma na p.18 e a segunda linha do tríceps na p.85. Foram transferidas as extremidades das linhas da fonte para as figuras sem linhas; p.16–18 perguntam a categoria, não um número de costela, pois as linhas por vezes caem na cartilagem ou perto de junções. Coordenadas e gabaritos permanecem provisórios. As questões anteriores não foram alteradas nem excluídas.

O registro mantém **304 indicações**, incluindo os **269 pontos** anteriormente contados: **248 associados editorialmente a questões e 21 pendentes**, sem linhas restantes na categoria agrupada. Isto é contabilidade do inventário, não prova de que todos os pontos estejam anatomicamente resolvidos: as 238 associações antigas não foram integralmente conferidas visualmente nesta rodada. As cinco regiões coloridas da p.103 continuam representadas em outra página. Outros 30 registros não pontuais estão associados a questões. Existem 14 questões anteriores sem vínculo individual no CSV (corpo caloso p.110, III–VI p.113, tálamo p.111, gânglio p.115, cerebelo p.116, carpo/metacarpo/falanges p.32 e tarso/metatarso/falanges p.41); a ausência de vínculo não significa erro. Um mesmo alvo repetido em p.6 usa duas vistas distintas. Não foi encontrada duplicata exata de imagem + marcador no levantamento automático; isso não substitui conferência visual de todas as 292 questões.

As 21 pendências das p.7, 12, 13, 50, 52, 64, 72, 73, 74, 84, 92, 93, 94, 97 e 114 foram reavaliadas na renderização identificada; seus motivos individuais constam no CSV. Permanecem pendentes, pois o texto pretendido não demonstra que a ponta caia inequivocamente no alvo. Em particular, p.50 a seta da cavidade está na margem; p.52 a seta da face posterior termina fora da face visível; p.64 a seta da fóvea fica fora da cabeça; p.92 a linha de ancôneo aponta um ventre distal; p.114 as linhas XII e oliva terminam junto a raízes/limites. Nas p.12 e 13, tachinhas ainda não demonstram limites seguros. Isso não implica inexistência anatômica dos alvos.

A inspeção comparativa das p.103–111 e 113–115 mantém as **35 ocorrências de lista sem indicação individual inequívoca**: não foram convertidas em setas ou questões com base apenas na legenda. O registro nervoso conserva a decisão para cada ocorrência; a revisão foi comparativa, não validação especializada completa. A suspeita de inversão p.114/115 foi verificada diretamente: `nervoso_p114_rod3.png` mostra tronco encefálico, como p.114, e `nervoso_p115_substancias_rod4.png` mostra corte medular, como p.115; não se confirmou troca desses dois recortes. Isto não valida todos os marcadores dessas páginas.

Verificação nesta rodada: 26 testes passaram, lint sem erros e build concluído com aviso de chunk >500 kB. Navegação automatizada não foi repetida nesta rodada: o navegador e as dependências temporárias da rodada anterior não estavam disponíveis. A navegação anterior cobriu 282, não as dez novas. Ainda faltam conferência visual individual de todas as associações antigas e revisão anatômica independente; não declarar o inventário encerrado ou as 292 questões validadas.


## Rodada atual — sessão persistente e lote visual

A sessão ativa é salva localmente com posição, ordem, seleções e respostas; inclui navegação anterior/próxima e confirmação antes de substituir sessão incompleta. A conclusão e as tentativas são gravadas de forma transacional. Após reabrir o mesmo perfil, o quiz é retomado pela aba Estudar. Não há sincronização entre dispositivos nem garantia offline.

Comparação visual preliminar: 36 questões examinadas nesta rodada, das quais 29 novas e 7 reexaminadas; total acumulado 68, restando 224 sem comparação visual preliminar. Os IDs e observações estão em `ANATOMIA_REVISAO_VISUAL_LOTE_ATUAL.csv`. As 14 sem vínculo direto e as duas suspeitas foram reexaminadas; continuam sem associação artificial ou correção não comprovada. As 21 pendências pontuais e 35 ocorrências nervosas sem indicação individual foram novamente triadas e mantidas. Todos os 292 itens permanecem provisórios.

Testes: 30 Vitest, 2 de integridade, lint e build passaram (build com aviso de chunk grande). Navegação Chromium móvel percorreu 292 questões, incluiu as 10 novas, confirmou retomada por recarga e reabertura, retorno, avanço, confirmação antes de substituir, persistência e conclusão; não valida anatomia. Detalhes e limitações no relatório de auditoria.

### Atualização da rodada 8
Mais 46 questões tiveram comparação individual preliminar: 41 satisfatórias e 5 inconclusivas, sem correções; acumulado 114 comparadas e 178 sem comparação individual. As 292 permanecem provisórias. As pendências de 21 marcadores, 35 ocorrências nervosas e 14 questões sem vínculo direto persistem. Detalhes e testes repetidos em `ANATOMIA_RELATORIO_AUDITORIA.md` e `ANATOMIA_REVISAO_VISUAL_LOTE_ATUAL.csv`.

### Atualização da rodada 9
Mais 47 questões comparadas individualmente (41 satisfatórias preliminarmente, 6 inconclusivas); acumulado 161 comparadas e 131 ainda sem comparação. Não houve correção nem validação anatômica. Os 21 marcadores, 35 ocorrências nervosas e 14 questões sem vínculo direto permanecem pendentes; detalhes, ressalvas e testes em `ANATOMIA_RELATORIO_AUDITORIA.md`.

### Atualização da rodada 10
Mais 46 questões ainda não comparadas foram examinadas: 36 satisfatórias preliminarmente e 10 inconclusivas, sem correções. Acumulado: 207/292 com comparação preliminar e 85 ainda sem comparação individual. Todas permanecem provisórias. Pendências de 21 marcadores, 35 ocorrências nervosas e 14 questões sem vínculo direto continuam; detalhes no relatório e registro individual.

### Atualização da rodada 11
Foram comparadas mais 44 questões previamente não examinadas (20 satisfatórias preliminarmente e 24 inconclusivas), sem correções. Acumulado: 251/292 comparadas preliminarmente e 41 sem comparação individual. Todas seguem provisórias; 21 marcadores, 35 ocorrências nervosas e 14 questões sem vínculo direto permanecem pendentes. Detalhes e testes no relatório de auditoria.

### Atualização da rodada 12
As 41 questões restantes foram comparadas preliminarmente: 15 satisfatórias e 26 inconclusivas, sem correções. Acumulado 292/292 comparadas, nenhuma validada; todas seguem provisórias. Permanecem 21 marcadores, 35 ocorrências nervosas e 14 questões sem vínculo direto, categorias que podem se sobrepor. Detalhes e testes no relatório e no registro individual.
