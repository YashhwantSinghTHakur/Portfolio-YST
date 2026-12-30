import json
import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from uuid import uuid4

from dotenv import load_dotenv
from fastapi import HTTPException

load_dotenv()

@contextmanager
def database():
    url = os.getenv("DATABASE_URL", "careerlens.db")
    pg = url.startswith("postgres")
    if pg:
        import psycopg
        from psycopg.rows import dict_row
        conn = psycopg.connect(url, row_factory=dict_row)
    else:
        conn = sqlite3.connect(url, timeout=10)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys=ON")
    try:
        yield lambda sql, args=(): conn.execute(sql.replace("?", "%s") if pg else sql, args)
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

def init():
    with database() as q:
        q("CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,password_hash TEXT NOT NULL,name TEXT,role TEXT)")
        q("CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY,owner TEXT REFERENCES users(id) ON DELETE CASCADE,kind TEXT,payload TEXT,created TEXT)")
        q("CREATE INDEX IF NOT EXISTS by_owner ON records(owner,kind,created)")

def unpack(row):
    return dict(json.loads(row["payload"]), id=row["id"], created=row["created"])

def history(owner, kind):
    with database() as q:
        return [unpack(r) for r in q("SELECT * FROM records WHERE owner=? AND kind=? ORDER BY created DESC", (owner,kind))]

def get(owner, kind, key):
    with database() as q:
        row = q("SELECT * FROM records WHERE owner=? AND kind=? AND id=?", (owner,kind,key)).fetchone()
        if not row:
            raise HTTPException(404, "Record unavailable")
        return unpack(row)

def save(owner, kind, data):
    key = uuid4().hex
    now = datetime.now(timezone.utc).isoformat()
    with database() as q:
        q("INSERT INTO records VALUES(?,?,?,?,?)", (key, owner, kind, json.dumps(data), now))
    return dict(data, id=key, created=now)

