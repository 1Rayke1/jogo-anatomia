# Lote 1 — revisão anatômica dos seis recortes

## Método e limites

Inspeção visual individual dos seis arquivos existentes em `src/data/images/`, comparada com referências anatômicas gerais. O círculo vermelho e a haste foram considerados em conjunto; em algumas imagens a ponta é pequena ou se sobrepõe ao osso. Os rótulos de páginas 10–15 vêm da prévia, não de uma conferência direta do PDF. Nenhum PDF original foi encontrado no repositório ou no ambiente inspecionado. Não é possível confirmar a legenda, a orientação, a codificação por cores ou a intenção do marcador na fonte original.

**Critério:** aprovada significa que a localização óssea indicada é suficientemente reconhecível na imagem para avançar à preparação editorial, não que uma questão tenha sido validada ou publicada. Pendente significa que há plausibilidade, mas não confirmação suficiente. Reprovada significa incompatibilidade suficientemente demonstrada ou imagem inadequada; não é sinônimo de mera dúvida. As confianças são julgamentos visuais, não medições.

| Imagem | Estrutura aparentemente indicada | Marcador correto? | Confiança | Classificação e observações |
|---|---|---|---|---|
| `cranio_zigomaticos.jpg` | Região lateral da órbita e da proeminência zigomática, aparentemente osso zigomático. | Plausível, não confirmado com segurança. | Moderada | **Pendente.** A haste é pequena e está próxima de limites entre ossos/suturas; a posição exata do alvo e a identificação não são inequívocas nesta resolução. A questão só deve avançar após conferência em imagem original mais nítida. |
| `cranio_maxilares.jpg` | Maxila, na região anterior abaixo da órbita. | Sim, aparentemente sobre a maxila. | Alta | **Aprovada** para preparação editorial: a haste termina na região da maxila acima dos dentes superiores. A correspondência é visível; a qualidade da futura questão ainda depende de revisão. |
| `cranio_vomer.jpg` | Região do septo nasal inferior, possivelmente vômer. | Possível, não confirmado. | Baixa | **Pendente.** A visão anterior, a haste sobreposta e a baixa resolução não permitem separar com segurança o vômer das estruturas adjacentes. Precisa de imagem original ou vista posterior/inferior e conferência especializada. |
| `cranio_conchas_nasais_inferiores.jpg` | Parede lateral da cavidade nasal, possivelmente concha nasal inferior. | Possível, não confirmado. | Baixa | **Pendente.** A pequena haste e a visão frontal não permitem distinguir com segurança a concha inferior das estruturas vizinhas. Conferir a imagem e a legenda originais antes de formular a questão. |
| `cranio_mandibula.jpg` | Corpo anterior da mandíbula. | Sim, aparentemente sobre a mandíbula. | Alta | **Aprovada** para preparação editorial: a haste termina no osso da arcada inferior. A correspondência com a mandíbula é clara nesta vista lateral. |
| `cranio_palatinos.jpg` | Região do palato duro, pretendida como osso palatino. | Não confirmado; pode haver confusão com a porção maxilar do palato. | Baixa | **Pendente.** O alvo está próximo à linha média do palato, e as suturas necessárias para separar a parte posterior palatina da parte anterior maxilar não são suficientemente claras. A borda inferior da imagem já estava incompleta na prévia original: ela reduz o contexto posterior, embora o marcador permaneça visível. Não há base para concluir que o corte, isoladamente, invalida a identificação; a combinação de corte e detalhe insuficiente impede confirmá-la. Conferir fonte original e sutura palatina transversa. |

## Resultado

- **Aprovadas para preparação editorial:** maxilares e mandíbula.
- **Pendentes de conferência adicional:** zigomáticos, vômer, conchas nasais inferiores e palatinos.
- **Reprovadas:** nenhuma, pois a evidência disponível não demonstra incompatibilidade de forma inequívoca. Pendentes não devem ser utilizadas como questões até serem esclarecidas.

Todos os arquivos mantêm seu registro administrativo `needs_target_review` em `lote1_status.json`; este relatório não altera o importador nem o banco. Os marcadores vermelhos já fazem parte das imagens: numa integração futura, conferir se a marcação do quiz não produzirá um segundo marcador.

## Referências consultadas

1. [Kenhub — Anterior and lateral views of the skull](https://www.kenhub.com/en/library/anatomy/anterior-and-lateral-views-of-the-skull): limites gerais da órbita, zigomático e maxila.
2. [OpenStax/LibreTexts — The Skull](https://med.libretexts.org/Bookshelves/Anatomy_and_Physiology/Anatomy_and_Physiology_1e_(OpenStax)/Unit_2%3A_Support_and_Movement/07%3A_Axial_Skeleton/7.02%3A_The_Skull): septo nasal, vômer e conchas nasais.
3. [Open Oregon State — The Skull](https://open.oregonstate.education/anatomy2e/chapter/skull/): maxila, mandíbula e contribuição posterior dos palatinos ao palato duro.

Essas referências descrevem anatomia geral; não são a fonte dos recortes e não comprovam o significado pretendido dos marcadores.
