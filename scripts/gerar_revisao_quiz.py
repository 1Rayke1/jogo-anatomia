"""Exporta metadados do inventário para o aplicativo, sem mudar as questões."""
import csv
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
with (root / 'ANATOMIA_AUDITORIA_QUESTOES.csv').open(encoding='utf8', newline='') as stream:
    rows = list(csv.DictReader(stream))
review = {}
for row in rows:
    result = row['revisao_visual_anatomica']
    if result.startswith('correspondência visual preliminar satisfatória'):
        visual = 'satisfatoria'
    elif result.startswith('inconclusiv'):
        visual = 'inconclusiva'
    else:
        visual = 'comparada_sem_conclusao'
    if row['questao_id'] in review:
        raise ValueError(f"ID duplicado: {row['questao_id']}")
    review[row['questao_id']] = {
        'page': int(row['pagina_id']), 'visual': visual,
        'semVinculoDireto': row['resultado_estrutural'] == 'sem vínculo na página da questão',
        'resultadoOriginal': result, 'observacao': row['observacao'],
        'validacaoEspecializada': 'pendente',
    }
if len(review) != 292:
    raise ValueError(f'Esperadas 292 questões, encontradas {len(review)}')
(root / 'src/data/visual-review.json').write_text(json.dumps(review, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
print(f'{len(review)} registros de revisão exportados')
