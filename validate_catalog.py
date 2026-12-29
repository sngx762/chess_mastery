#!/usr/bin/env python3
"""Проверка каталога: python -m pip install python-chess; python validate_catalog.py.
Позиции автоматически пересчитываются из SAN-ходов.
Отдельно проверяется английская версия текстов (openings.en.json).
"""
import json
import re
from pathlib import Path
from collections import defaultdict
import chess

CYRILLIC = re.compile('[а-яёА-ЯЁ]')

path = Path(__file__).with_name('openings.json')
items = json.loads(path.read_text(encoding='utf-8'))
assert len(items) >= 100
ids = set()
lines = defaultdict(list)
for item in items:
    assert item['id'] not in ids, f"Повторный id {item['id']}"
    ids.add(item['id'])
    board = chess.Board()
    positions = [board.board_fen()]
    for ply, san in enumerate(item['moves'], 1):
        try:
            move = board.parse_san(san)
            canonical = board.san(move)
            if san != canonical:
                raise ValueError(f'Неканоническая SAN: {san!r}; правильная: {canonical!r}')
            board.push(move)
        except Exception as e:
            raise ValueError(f"id {item['id']}, {item['ru']}, полуход {ply}: {san}: {e}") from e
        positions.append(board.board_fen())
    if item.get('positions') != positions:
        raise ValueError(f"id {item['id']}: позиции не совпадают с ходами")
    lines[tuple(item['moves'])].append(item['id'])
    if 'refutation' in item.get('extra', {}):
        board = chess.Board()
        for san in item['extra']['refutation']:
            board.push_san(san)
for line, duplicate_ids in lines.items():
    if len(duplicate_ids) > 1:
        raise ValueError(f'Повтор последовательности: {duplicate_ids}')

translations_path = Path(__file__).with_name('openings.en.json')
translations = json.loads(translations_path.read_text(encoding='utf-8'))
expected_ids = {str(item['id']) for item in items}
if set(translations) != expected_ids:
    missing = sorted(expected_ids - set(translations), key=int)
    extra = sorted(set(translations) - expected_ids, key=int)
    raise ValueError(f'openings.en.json: не совпадает набор id; нет: {missing}; лишнее: {extra}')
for item in items:
    key = str(item['id'])
    row = translations[key]
    label = f"id {key} ({item['ru']})"
    if not str(row.get('desc', '')).strip():
        raise ValueError(f'{label}: пустой desc в openings.en.json')
    if CYRILLIC.search(row['desc']):
        raise ValueError(f'{label}: в английском desc остались кириллические символы')
    ideas = row.get('ideas')
    if not isinstance(ideas, list) or len(ideas) != len(item['ideas']):
        raise ValueError(f'{label}: ideas должны быть списком той же длины, что и в openings.json')
    for idea in ideas:
        if not str(idea).strip() or CYRILLIC.search(str(idea)):
            raise ValueError(f'{label}: некорректная английская идея: {idea!r}')
    if item.get('spotlight') and not str(row.get('spotlight', '')).strip():
        raise ValueError(f'{label}: нет английского текста spotlight')
    if item.get('note'):
        if not str(row.get('noteTitle', '')).strip() or not str(row.get('noteText', '')).strip():
            raise ValueError(f'{label}: заметка не переведена')
    if not str(item.get('en', '')).strip():
        raise ValueError(f'{label}: нет английского названия')

print(f"OK: {len(items)} записей, {sum(len(x['moves']) for x in items)} полуходов; SAN, позиции и полные дубли проверены.")
print(f"OK: английская версия — {len(translations)} записей в openings.en.json (desc, ideas, spotlight, note).")
