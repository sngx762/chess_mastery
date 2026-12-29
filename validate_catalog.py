#!/usr/bin/env python3
"""Проверка каталога: python -m pip install python-chess; python validate_catalog.py.
Позиции автоматически пересчитываются из SAN-ходов.
"""
import json
from pathlib import Path
from collections import defaultdict
import chess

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
print(f"OK: {len(items)} записей, {sum(len(x['moves']) for x in items)} полуходов; SAN, позиции и полные дубли проверены.")
