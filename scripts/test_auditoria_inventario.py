"""Invariantes de rastreabilidade, sem validar anatomia."""
import csv
import json
import unittest
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class AuditInventoryTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.questions = json.loads((ROOT / 'src/data/visual-questions.json').read_text(encoding='utf-8'))
        with (ROOT / 'ANATOMIA_MARCADORES.csv').open(encoding='utf-8', newline='') as f:
            cls.markers = list(csv.DictReader(f))

    def test_references_exist_and_keys_unique(self):
        ids = [q['id'] for q in self.questions]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual(len({(m['pagina_pdf'], m['indice_indicacao']) for m in self.markers}), len(self.markers))
        for m in self.markers:
            if m['questao_id']:
                self.assertIn(m['questao_id'], ids)
            if m['estado'] == 'pendente':
                self.assertFalse(m['questao_id'])

    def test_no_duplicate_direct_reference_and_ten_group_questions(self):
        direct = [m['questao_id'] for m in self.markers if m['estado'] == 'questão provisória']
        self.assertEqual(len(direct), len(set(direct)))
        groups = [q['id'] for q in self.questions if q['id'].startswith('grupo-')]
        self.assertEqual(len(groups), 10)
        for identifier in groups:
            self.assertEqual(Counter(direct)[identifier], 1)
        for q in self.questions:
            self.assertEqual(q['validationStatus'], 'provisional')

if __name__ == '__main__':
    unittest.main()
