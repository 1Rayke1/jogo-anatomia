#!/usr/bin/env python3
"""Auditoria estrutural reproduzível. Não infere anatomia nem substitui exame da figura."""
import csv
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

root = Path(__file__).resolve().parents[1]
questions = json.loads((root / 'src/data/visual-questions.json').read_text(encoding='utf-8'))
with (root / 'ANATOMIA_MARCADORES.csv').open(encoding='utf-8', newline='') as f:
    markers = list(csv.DictReader(f))
with (root / 'ANATOMIA_REVISAO_VISUAL_LOTE_ATUAL.csv').open(encoding='utf-8', newline='') as f:
    current_review = {r['questao_id']: r for r in csv.DictReader(f)}
links = defaultdict(list)
for m in markers:
    if m['questao_id']:
        links[m['questao_id']].append(m)
ids = Counter(q['id'] for q in questions)
points = Counter((q['imagePath'], json.dumps(q['marker'], sort_keys=True, ensure_ascii=False), q.get('markerEmbedded')) for q in questions)
rows = []
for q in questions:
    page = int(re.search(r'-p(\d+)-', q['id']).group(1))
    cited = [int(p) for p in re.findall(r'página(?: PDF)?\s*(\d+)', q['source'], re.I)]
    refs = links[q['id']]
    same_page = [r for r in refs if int(r['pagina_pdf']) == page]
    cross_page = [r for r in refs if int(r['pagina_pdf']) != page]
    warnings = []
    if ids[q['id']] != 1: warnings.append('id repetido')
    if not (root / 'src/data' / q['imagePath']).is_file(): warnings.append('imagem ausente')
    if page not in cited: warnings.append('página do ID não consta na fonte')
    if len(same_page) > 1: warnings.append('questão ligada a mais de uma linha na mesma página')
    if not same_page: warnings.append('sem vínculo na página da questão')
    if any(r['estado'] != 'representada em outra página' for r in cross_page): warnings.append('vínculo de outra página não identificado como referência cruzada')
    if len(q['options']) != 4 or len({x.strip().casefold() for x in q['options']}) != 4: warnings.append('alternativas inválidas/repetidas')
    if not q['explanation'].strip(): warnings.append('explicação vazia')
    if q['validationStatus'] != 'provisional': warnings.append('estado diferente de provisória')
    point_key = (q['imagePath'], json.dumps(q['marker'], sort_keys=True, ensure_ascii=False), q.get('markerEmbedded'))
    if points[point_key] > 1: warnings.append('mesmo arquivo e marcador')
    reviewed_group = q['id'].startswith('grupo-')
    reviewed_nervous = page in (113, 114, 115)
    if q['id'] == 'rod5-p114-pedunculo-cerebelar': warnings.append('suspeita: marcador junto à margem do pedúnculo; examinar em detalhe')
    if q['id'] == 'rod5-p114-piramide': warnings.append('suspeita: marcador próximo às raízes nervosas; examinar em detalhe')
    rows.append({'questao_id': q['id'], 'pagina_id': page, 'pagina_fonte_texto': ','.join(map(str, cited)),
                 'imagem': q['imagePath'], 'marcador': 'incorporado' if q.get('markerEmbedded') else json.dumps(q['marker'], ensure_ascii=False),
                 'gabarito': q['options'][q['correctOptionIndex']], 'alternativas': ' | '.join(q['options']),
                 'explicacao': q['explanation'], 'indices_registro': ' | '.join(f"{r['pagina_pdf']}:{r['indice_indicacao']}" for r in refs),
                 'resultado_estrutural': '; '.join(warnings) if warnings else 'sem alerta estrutural',
                 'revisao_visual_anatomica': (current_review[q['id']]['resultado'] if q['id'] in current_review else 'comparação preliminar de recorte e marcador com fonte; sem validação especializada' if reviewed_group or reviewed_nervous else 'não concluída'),
                 'observacao': (current_review[q['id']]['observacao'] if q['id'] in current_review else 'Linhas e recortes comparados com p.16–18 ou p.85; categoria e transferência exigem revisão especializada.' if reviewed_group else 'Recorte e ponto comparados com a figura na página; conferir gabarito, alternativas e explicação com especialista.' if reviewed_nervous else 'Conferência automática de metadados; não confirma recorte, ponto, resposta ou explicação na figura.')})
with (root / 'ANATOMIA_AUDITORIA_QUESTOES.csv').open('w', encoding='utf-8', newline='') as f:
    writer = csv.DictWriter(f, fieldnames=list(rows[0])); writer.writeheader(); writer.writerows(rows)
same_page_count = sum(any(int(m['pagina_pdf']) == int(re.search(r'-p(\d+)-', q['id']).group(1)) for m in links[q['id']]) for q in questions)
print(f'{len(rows)} questões; {same_page_count} com vínculo na própria página; {len(rows)-same_page_count} sem vínculo na própria página; {sum(x["resultado_estrutural"] != "sem alerta estrutural" for x in rows)} com alerta; {sum(m["questao_id"] not in ids for m in markers if m["questao_id"])} vínculos inválidos')
for row in rows:
    if row['resultado_estrutural'] != 'sem alerta estrutural': print(row['questao_id'], row['resultado_estrutural'])
