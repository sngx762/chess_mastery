# -*- coding: utf-8 -*-
"""Build openings.en.json: English renderings of the catalog text fields.

Hand-written passages live in i18n_batch_{a,b,c,d}.py (ids 1-160); the remaining
ids are auto-generated encyclopedia stubs, translated with explicit templates.
Run from the repository root:  python3 tools/build_i18n.py
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from i18n_batch_a import BATCH as A  # noqa: E402
from i18n_batch_b import BATCH as B  # noqa: E402
from i18n_batch_c import BATCH as C  # noqa: E402
from i18n_batch_d import BATCH as D  # noqa: E402

HAND = {}
for batch in (A, B, C, D):
    for key, value in batch.items():
        HAND[key] = value

PREFIX_EN = {
    "Открытая партия: стороны борются за центр после 1.e4 e5.":
        "An open game: both sides fight for the centre after 1.e4 e5.",
    "Полуоткрытое начало: чёрные отвечают на 1.e4 без симметричного ...e5.":
        "A semi-open defence: Black answers 1.e4 without the symmetrical ...e5.",
    "Вариант ферзевого гамбита или славянской защиты: стороны оспаривают центр на ферзевом фланге.":
        "A Queen's Gambit or Slav line: the sides contest the centre on the queenside.",
    "Индийская или родственная система: важны контроль центра и своевременные контрудары.":
        "An Indian or related system: control of the centre and timely counter-strokes matter.",
    "Фланговое начало: развитие и давление на центр сочетаются с гибким порядком ходов.":
        "A flank opening: development and pressure on the centre combine with a flexible move order.",
}

GAMBIT_RU = (
    "В гамбитных линиях материал может предлагаться ради инициативы; "
    "конкретная компенсация зависит от продолжения."
)
GAMBIT_EN = (
    "In gambit lines material can be offered for the initiative; the exact "
    "compensation depends on the continuation."
)

SIDE_EN = {"белых": "White", "чёрных": "Black"}

IDEAS_EN = {
    "Активное развитие в гамбитных вариантах": "Active development in gambit lines",
    "Асимметричная игра и контратака": "Asymmetric play and counterattack",
    "Асимметричная пешечная структура": "An asymmetric pawn structure",
    "Атака на f7": "Attack on f7",
    "Белые строят сильный центр": "White builds a strong centre",
    "Борьба за поле d4 и полуоткрытую линию c":
        "The fight for d4 and the half-open c-file",
    "Борьба за центр": "A fight for the centre",
    "Борьба за центр после ...d5": "Fighting for the centre after ...d5",
    "Борьба за центральные поля": "A fight for the central squares",
    "Быстрое развитие и атака": "Quick development and attack",
    "Выбор другого порядка ходов": "Choosing a different move order",
    "Гибкое развитие": "Flexible development",
    "Гибкое развитие и порядок ходов": "Flexible development and move order",
    "Давление на королевском фланге": "Pressure on the kingside",
    "Давление на ферзевый фланг": "Pressure on the queenside",
    "Давление на центр белых": "Pressure on White's centre",
    "Давление на центр и пешку e5": "Pressure on the centre and the e5 pawn",
    "Давление по линии h": "Pressure along the h-file",
    "Жертва и быстрые темпы развития": "A sacrifice and fast development",
    "Жертва коня": "A knight sacrifice",
    "Жертва коня на e6": "The knight sacrifice on e6",
    "Жертва пешки b4": "The b4 pawn sacrifice",
    "Жертва пешки за инициативу": "A pawn sacrifice for the initiative",
    "Затруднить развитие чёрных": "Hindering Black's development",
    "Игра за инициативу": "Playing for the initiative",
    "Игра против пешечной структуры чёрных": "Play against Black's pawn structure",
    "Контратака ...b5": "The ...b5 counterattack",
    "Контригра чёрных на ферзевом фланге": "Black's queenside counterplay",
    "Контроль поля d5 с фланга": "Flank control of d5",
    "Контроль поля e4": "Control of e4",
    "Контроль светлых полей": "Control of the light squares",
    "Контроль центра": "Control of the centre",
    "Контроль центральных полей": "Control of the central squares",
    "Контрудар по цепи пешек": "A counter-strike against the pawn chain",
    "Контрудар чёрных в центре": "Black's central counter-strike",
    "Манёвр слона d6–c7–a5": "The bishop manoeuvre d6-c7-a5",
    "Не путать ...Bf5 с ошибочным ...Bg4":
        "Do not confuse ...Bf5 with the mistaken ...Bg4",
    "Пешечная жертва": "A pawn sacrifice",
    "Пешечная структура в центре": "The central pawn structure",
    "Пешечный центр белых против фианкетто":
        "White's pawn centre versus the fianchetto",
    "Подготовка d4": "Preparing d4",
    "Подготовка развития и атаки": "Preparing development and attack",
    "Поддержка пешки d5 ходом ...c6": "Supporting the d5 pawn with ...c6",
    "Поддержка пешки e4": "Supporting the e4 pawn",
    "После ...fxe6 конь идёт на e5": "After ...fxe6 the knight heads to e5",
    "Развитие слона c8 и фигур": "Developing the c8 bishop and the pieces",
    "Развитие ферзевого слона": "Developing the queenside bishop",
    "Развитие фигур": "Piece development",
    "Развитие фигур и безопасность короля": "Piece development and king safety",
    "Развитие фигур и борьба на флангах":
        "Piece development and play on the wings",
    "Размен ферзей": "Trading the queens",
    "Связка коня c3": "Pinning the c3 knight",
    "Слон белых на длинной диагонали": "White's bishop on the long diagonal",
    "Согласованное развитие фигур": "Harmonious piece development",
    "Тактическая борьба за d5": "A tactical fight for d5",
    "Удар по центру": "A strike in the centre",
    "Фианкетто ферзевого слона чёрных": "Black's queenside bishop fianchetto",
    "Чёрные атакуют центр фигурами и пешками":
        "Black attacks the centre with pieces and pawns",
}

NOTES_EN = {
    161: ("Black's defence",
          "After 7...Bf5 and 8.Ne5+ Black can step away with the king to g8. "
          "With accurate play Black keeps the advantage."),
    162: ("How to avoid the gambit",
          "The move 5...c5 instead of 5...h6 stops White's usual sacrifice on f7."),
    163: ("The Martian Gambit",
          "White sacrifices the knight after 4...Bf5. The gambit is dangerous "
          "in practice, but with accurate defence Black is better."),
    164: ("Black's defence",
          "After 8...Bf5 Black keeps the extra piece. White has to look for "
          "the initiative."),
}

SPECIAL_DESC = {
    161: "Black develops the bishop and, after the check, steps aside with the king. "
         "White's attack continues, but with careful defence the extra piece gives Black "
         "an advantage.",
    162: "Black plays ...c5 instead of ...h6, so the typical sacrifice on f7 no longer "
         "works the same way.",
    163: "Witty_Alien's Martian Gambit — the answer to 4...Bf5, when Black avoids the "
         "usual Alien Gambit. White sacrifices the knight on e6 to disrupt Black's "
         "development. The gambit is risky: with accurate defence Black is better.",
    164: "After the sacrifice 7.Ne6 Black accepts the piece and then retreats the bishop "
         "to f5. White keeps attacking chances, but Black is better with accurate play.",
    165: "Black offers a pawn with ...d5 for piece activity and an attack on the king.",
    171: "The Berlin endgame: after the queens are traded Black loses the right to castle, "
         "but keeps the bishop pair.",
    178: "In the Ulvestad Variation Black offers the ...b5 pawn to deflect the c4 bishop "
         "from defending d5.",
    185: "White sacrifices the knight on f7 to drag the black king out of its shelter. "
         "A risky gambit.",
    186: "The Vienna version of the Algaier Gambit: White allows a threat to the knight in "
         "order to attack f7.",
    205: "White offers the b4 pawn to deflect the c5 pawn and to occupy the centre.",
    209: "White plays h4, giving up a pawn to open the h-file and attack the king.",
    214: "White supports the e4 pawn with f3, keeping a strong centre and allowing sharp "
         "lines.",
    230: "White plays e4 against Black's triangle structure, opening a sharp fight in the "
         "centre.",
    253: "Black develops the bishop to d6 and can continue with the ...Bc7-a5 manoeuvre, "
         "pressuring White's position.",
}

SPECIAL_SPOT = {
    163: "The knight sacrifice on e6 against 4...Bf5 in the Caro-Kann.",
}

LAST_MOVE_RE = re.compile(
    r"^(?P<prefix>.+?) (?P<gambit>В гамбитных линиях.*?продолжения\. )?"
    r"В показанной позиции последний ход (?P<side>белых|чёрных) — (?P<san>\S+)\.$"
)


def translate(opening):
    oid = opening["id"]
    if oid in HAND:
        row = HAND[oid]
        desc = row[0]
        ideas = row[1]
        if not isinstance(ideas, list):
            raise SystemExit(f"id {oid}: ideas must be a list of strings")
        spotlight = row[2] if len(row) > 2 else ""
        note_title = row[3] if len(row) > 3 else ""
        note_text = row[4] if len(row) > 4 else ""
        if oid in NOTES_EN and not note_title:
            note_title, note_text = NOTES_EN[oid]
        return {
            "desc": desc,
            "ideas": ideas,
            "spotlight": spotlight,
            "noteTitle": note_title,
            "noteText": note_text,
        }

    desc = opening["desc"]
    match = LAST_MOVE_RE.match(desc)
    if not match:
        if oid not in SPECIAL_DESC:
            raise SystemExit(f"id {oid}: no template and no manual translation")
        translated_desc = SPECIAL_DESC[oid]
    else:
        parts = [PREFIX_EN[match.group("prefix")]]
        if match.group("gambit"):
            parts.append(GAMBIT_EN)
        parts.append(
            "In the position shown, the last move by %(side)s is %(san)s."
            % {"side": SIDE_EN[match.group("side")], "san": match.group("san")}
        )
        translated_desc = " ".join(parts)

    ideas = []
    for idea in opening["ideas"]:
        if idea not in IDEAS_EN:
            raise SystemExit(f"id {oid}: unmapped idea {idea!r}")
        ideas.append(IDEAS_EN[idea])

    return {
        "desc": translated_desc,
        "ideas": ideas,
        "spotlight": SPECIAL_SPOT.get(oid, ""),
        "noteTitle": NOTES_EN[oid][0] if oid in NOTES_EN else "",
        "noteText": NOTES_EN[oid][1] if oid in NOTES_EN else "",
    }


def main():
    catalog = json.load(open(os.path.join(ROOT, "openings.json"), encoding="utf-8"))
    out = {}
    problems = []
    for opening in catalog:
        row = translate(opening)
        for field, source in (("desc", opening["desc"]), ("ideas", opening["ideas"])):
            got, want = row[field], source
            if isinstance(want, list) and len(got) != len(want):
                problems.append(f"id {opening['id']}: {field} count mismatch")
            if isinstance(want, str) and not got.strip():
                problems.append(f"id {opening['id']}: empty {field}")
        if opening.get("note") and not row["noteTitle"]:
            problems.append(f"id {opening['id']}: note text untranslated")
        if opening.get("spotlight") and not row["spotlight"]:
            problems.append(f"id {opening['id']}: spotlight untranslated")
        out[str(opening["id"])] = row

    if problems:
        raise SystemExit("\n".join(problems))

    target = os.path.join(ROOT, "openings.en.json")
    with open(target, "w", encoding="utf-8") as handle:
        json.dump(out, handle, ensure_ascii=False, indent=1, sort_keys=True)
        handle.write("\n")
    chars = sum(len(v["desc"]) + sum(map(len, v["ideas"])) for v in out.values())
    print(f"OK: {len(out)} записей переведено, {chars} символов текста -> openings.en.json")


if __name__ == "__main__":
    main()
