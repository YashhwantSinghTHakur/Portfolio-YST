"""Initialize local secrets once without printing them."""
from pathlib import Path
import secrets

if __name__ == "__main__":
    text=Path(".env.example").read_text(encoding="utf-8")
    for name in ("JWT_SECRET","POSTGRES_PASSWORD"):
        text=text.replace(name+"=\n",name+"="+secrets.token_hex(32)+"\n")
    target=Path(".env")
    if target.exists():
        raise SystemExit("Keeping existing .env. Check settings against .env.example.")
    with target.open("x",encoding="utf-8") as out:
        out.write(text)
    target.chmod(0o600)

