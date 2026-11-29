"""Render the isolated CSV outputs as a self-contained Spanish review."""
import csv
import json
import sys
from pathlib import Path

directory, target = map(Path, sys.argv[1:])
def packed(name):
    with (directory / (name + '.csv')).open() as source:
        reader = csv.reader(source)
        return list(reader)
def embed(rows):
    return json.dumps(rows, separators=(',', ':'), ensure_ascii=False).replace('<', r'\u003c')
template = (Path(__file__).parent / 'report.html.in').read_text()
target.write_text(template.replace('/*RANKS*/null', embed(packed('clasificaciones'))).replace('/*SUMMARY*/null', embed(packed('resumen'))))
