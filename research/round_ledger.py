"""Local, simulation-only store for chronological per-round audit results."""
from contextlib import contextmanager
import json
import sqlite3

# Bump this protocol version if canonical labels, models or phase definitions change.
VERSION = 1


class Ledger:
    def __init__(self, db, offset, fresh_boundary):
        self.db, self.offset, self.fresh_boundary = db, offset, fresh_boundary

    def add(self, index, issue, digit, previous_issue, phase, picks):
        self.db.execute("INSERT INTO rounds VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                        (index, issue, index, previous_issue, digit, phase,
                         "fresh" if index >= self.fresh_boundary else "initial",
                         json.dumps(picks, sort_keys=True, separators=(",", ":"), allow_nan=False)))


@contextmanager
def open_ledger(path, rows, prior_boundary=None):
    """Commit a whole append or none; never mutate an already stored round."""
    path.parent.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect(path)
    try:
        with db:
            db.execute("BEGIN IMMEDIATE")
            (version,) = db.execute("PRAGMA user_version").fetchone()
            if version == 0 and not db.execute("SELECT 1 FROM sqlite_master LIMIT 1").fetchone():
                db.execute("""CREATE TABLE rounds (
                    position INTEGER PRIMARY KEY, issue TEXT UNIQUE NOT NULL,
                    prior_count INTEGER NOT NULL, previous_issue TEXT,
                    actual_digit INTEGER NOT NULL CHECK(actual_digit BETWEEN 0 AND 9),
                    phase TEXT NOT NULL, batch TEXT NOT NULL, predictions_json TEXT NOT NULL
                )""")
                db.execute(f"PRAGMA user_version={VERSION}")
            elif version != VERSION:
                raise ValueError("unsupported round ledger schema")
            stored = list(db.execute("SELECT position, issue, actual_digit FROM rounds ORDER BY position"))
            n = len(stored)
            if n > len(rows) or any(saved != (i, *rows[i]) for i, saved in enumerate(stored)):
                raise ValueError("stored round history changed; ledger only accepts chronological appends")
            if n and prior_boundary is not None and n != prior_boundary:
                raise ValueError("prior report does not match ledger length")
            boundary = prior_boundary if prior_boundary is not None else n or len(rows)
            yield Ledger(db, n, boundary)
    finally:
        db.close()
