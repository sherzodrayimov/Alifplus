#!/usr/bin/env python3
"""
Alif+ Telegram Inline Bot (Zero external dependencies - Python 3 stdlib only).
Ishga tushirish:
  export TELEGRAM_BOT_TOKEN="123456:ABC-DEF..."
  python3 bot/inline_bot.py

BotFather sozlamasi:
  /setinline -> @bot_username -> Matn kiriting (masalan: O'zbekiston chiroyli)...
"""

import json
import os
import time
import urllib.parse
import urllib.request

TOKEN = os.environ.get("TELEGRAM_BOT_TOKEN", "").strip()
API_BASE = f"https://api.telegram.org/bot{TOKEN}"

CYR_TO_NEW = {
    "Ў": "Ö", "ў": "ö", "Ғ": "Ğ", "ғ": "ğ", "Ш": "Ş", "ш": "ş", "Ч": "Ç", "ч": "ç",
    "А": "A", "а": "a", "Б": "B", "б": "b", "Д": "D", "д": "d", "Э": "E", "э": "e",
    "Ф": "F", "ф": "f", "Г": "G", "г": "g", "Ҳ": "H", "ҳ": "h", "И": "I", "и": "i",
    "Ж": "J", "ж": "j", "К": "K", "к": "k", "Л": "L", "л": "l", "М": "M", "м": "m",
    "Н": "N", "н": "n", "О": "O", "о": "o", "П": "P", "п": "p", "Қ": "Q", "қ": "q",
    "Р": "R", "р": "r", "С": "S", "с": "s", "Т": "T", "т": "t", "У": "U", "у": "u",
    "В": "V", "в": "v", "Х": "X", "х": "x", "Й": "Y", "й": "y", "З": "Z", "з": "z",
    "Ё": "Yo", "ё": "yo", "Ю": "Yu", "ю": "yu", "Я": "Ya", "я": "ya", "Ц": "Ts", "ц": "ts",
    "Ъ": "'", "ъ": "'", "Ь": "", "ь": ""
}

PRESERVE_WORDS = {"chat", "channel", "change", "chart", "youtube", "windows", "telegram", "macos", "github"}


def to_new_latin(text: str) -> str:
    if any("А" <= ch <= "я" or ch in "ЎўҒғҚқҲҳЁё" for ch in text):
        out = []
        for idx, ch in enumerate(text):
            if ch in ("Е", "е"):
                prev = text[idx - 1] if idx > 0 else ""
                is_start = not prev or not prev.isalpha()
                out.append(("E" if ch == "Е" else "e") if is_start else ("Ye" if ch == "Е" else "ye"))
            else:
                out.append(CYR_TO_NEW.get(ch, ch))
        return "".join(out)

    s = text.replace("ʻ", "'").replace("’", "'").replace("‘", "'").replace("ʼ", "'")
    tokens = s.split(" ")
    res_tokens = []
    for tok in tokens:
        if tok.lower().strip(".,!?;:()"'") in PRESERVE_WORDS:
            res_tokens.append(tok)
            continue
        out = []
        i = 0
        while i < len(tok):
            pair = tok[i:i+2].lower()
            if pair == "o'":
                out.append("Ö" if tok[i] == "O" else "ö")
                i += 2
            elif pair == "g'":
                out.append("Ğ" if tok[i] == "G" else "ğ")
                i += 2
            elif pair == "sh":
                out.append("Ş" if tok[i] == "S" else "ş")
                i += 2
            elif pair == "ch":
                out.append("Ç" if tok[i] == "C" else "ç")
                i += 2
            else:
                out.append(tok[i])
                i += 1
        res_tokens.append("".join(out))
    return " ".join(res_tokens)


def tg_call(method: str, payload: dict) -> dict:
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        f"{API_BASE}/{method}",
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=35) as resp:
        return json.loads(resp.read().decode("utf-8"))


def handle_inline_query(iq: dict) -> None:
    query_id = iq["id"]
    raw_text = (iq.get("query") or "").strip()
    if not raw_text:
        results = [
            {
                "type": "article",
                "id": "help-1",
                "title": "Yangi o'zbek alifbosiga o'girish (Alif+)",
                "description": "Istalgan matn yozing — darhol Ö, Ğ, Ş, Ç harflariga o'giriladi",
                "input_message_content": {
                    "message_text": "Alif+ — Yangi o‘zbek alifbosi platformasi: https://alifplus.uz"
                },
            }
        ]
    else:
        converted = to_new_latin(raw_text)
        results = [
            {
                "type": "article",
                "id": "conv-1",
                "title": f"Yangi alifbo: {converted[:60]}",
                "description": "Bosib chatga yuboring · alifplus.uz",
                "input_message_content": {"message_text": converted},
            }
        ]
    tg_call("answerInlineQuery", {"inline_query_id": query_id, "results": results, "cache_time": 1})


def main() -> None:
    if not TOKEN:
        raise SystemExit("XATO: TELEGRAM_BOT_TOKEN muhit o'zgaruvchisini kiriting!")
    print("Alif+ Inline Bot ishga tushdi...")
    offset = 0
    while True:
        try:
            updates = tg_call("getUpdates", {"offset": offset, "timeout": 25, "allowed_updates": ["inline_query", "message"]})
            for upd in updates.get("result", []):
                offset = upd["update_id"] + 1
                if "inline_query" in upd:
                    handle_inline_query(upd["inline_query"])
                elif "message" in upd and upd["message"].get("text"):
                    chat_id = upd["message"]["chat"]["id"]
                    txt = upd["message"]["text"]
                    if txt.startswith("/start"):
                        reply = (
                            "Assalomu alaykum! Men Alif+ botman.\n\n"
                            "1) Menga istalgan matn yuboring — darhol yangi alifboga o'giraman.\n"
                            "2) Istalgan chatda @username matn yozib inline rejimda ham foydalaning.\n"
                            "Sayt: https://alifplus.uz"
                        )
                    else:
                        reply = to_new_latin(txt)
                    tg_call("sendMessage", {"chat_id": chat_id, "text": reply})
        except Exception as exc:
            print("Xatolik:", exc)
            time.sleep(2)


if __name__ == "__main__":
    main()
