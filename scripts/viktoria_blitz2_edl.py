"""Build the two episode timelines of the Viktoria New-Year blitz (v2).

Source: IMG_3687.MOV (client-trimmed, 1080x1920, 30 fps). Same approach as
viktoria_blitz_edl.py: each PLAN row is a beat in source seconds, pauses are
cut from the voice energy, captions are the corrected text timed to the
recognised words.

usage: python3 scripts/viktoria_blitz2_edl.py WORDS.json ENERGY.npy OUT_DIR
Writes OUT_DIR/blitz2-part1.json and OUT_DIR/blitz2-part2.json.
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from viktoria_blitz_edl import align, caption_groups, load_words, norm, speech_pieces  # noqa: E402

FPS = 30
CHUNKS = [(s, 32 if s < 330 else 9.0) for s in range(0, 331, 30)]
TOTAL_Q = 12

# kind: q | a | bts | title | tomato | ps | finale_continue | finale_end | kisses
# frame: wide | mid | grey | black. "tight": cut pauses (default for q/a/bts).
PART1 = [
    dict(kind="bts", s=31.22, e=34.05, frame="mid", label="готуємось", text="Зараз головне не тупанути!", em=["тупанути!"], tight=False),
    dict(kind="bts", s=48.9, e=51.9, frame="wide", text="Грудь вперед, плечі розрівняли!", em=["вперед,"], tight=False),
    dict(kind="title", s=52.6, e=54.3, frame="wide"),
    # Q1
    dict(kind="q", n=1, s=55.95, e=58.55, frame="black", qtext="Новий рік у Карпатах чи під пальмами?", chip="Карпати / пальми",
         text="Новий рік у Карпатах чи десь під пальмами?"),
    dict(kind="a", s=58.55, e=59.85, frame="grey", text="У Карпатах.", em=["карпатах."]),
    dict(kind="a", s=59.85, e=67.15, frame="black",
         text="Я обираю три-чотири дні в Карпатах, і Новий рік у Карпатах, а потім після Нового року — десь під пальмами.", em=["пальмами."]),
    dict(kind="a", s=67.15, e=68.5, frame="wide", text="Поза правилами!", em=["правилами!"]),
    # Q2
    dict(kind="q", n=2, s=70.6, e=73.9, frame="black", qtext="Подарунки заздалегідь чи 31 грудня?", chip="Подарунки",
         text="Купувати подарунки заздалегідь чи 31 грудня?"),
    dict(kind="a", s=73.95, e=77.9, frame="grey", text="Заздалегідь, але частіше це відбувається 31 грудня.", em=["грудня."]),
    dict(kind="a", s=78.1, e=81.0, frame="black", text="Я також люблю купувати заздалегідь.", em=["заздалегідь."]),
    dict(kind="a", s=83.35, e=87.6, frame="black", text="І, звичайно, 31 грудня, щоб усе було готове і всі були раді й задоволені.",
         em=["задоволені."]),
    # Q3
    dict(kind="q", n=3, s=88.45, e=90.6, frame="black", qtext="Свята з родиною чи з друзями?", chip="Родина / друзі",
         text="Свята з родиною чи з друзями?"),
    dict(kind="a", s=90.85, e=95.3, frame="grey", text="З родиною, але друзі для мене — це родина, тому тут комбо.", em=["комбо."]),
    dict(kind="bts", s=95.8, e=98.05, frame="wide", label="дубль №2", text=None, tight=False),
    dict(kind="tomato"),
    dict(kind="bts", s=39.3, e=40.55, frame="mid", text="я забула слова", em=["забула"], tight=False),
    dict(kind="bts", s=25.25, e=27.55, frame="wide", text="Коротше, десь вставити його треба мені.", em=["вставити"], tight=False),
    dict(kind="a", s=99.7, e=109.15, frame="black",
         text="Я обираю зараз свята з родиною. Я вже стала старша, я більше ціную такі родинні моменти. Але й про друзів не забуваю, звичайно. Хоча",
         em=["родиною."]),
    dict(kind="a", s=109.93, e=113.9, frame="mid", text="після двадцяти це було більше святкування з друзями.", em=["друзями."]),
    # Q4
    dict(kind="q", n=4, s=114.4, e=116.85, frame="black", qtext="Вірусний рілс чи стабільні продажі?", chip="Рілс / продажі",
         text="Вірусний рілс чи стабільні продажі?"),
    dict(kind="a", s=116.85, e=118.05, frame="grey", text="Стабільні продажі.", em=["стабільні", "продажі."]),
    dict(kind="a", s=118.1, e=126.5, frame="black",
         text="Я також обираю стабільні продажі, тому що вірусний рілс нам не принесе зарплату, а нам важливо — стабільні продажі.",
         em=["зарплату,"]),
    dict(kind="a", s=126.5, e=136.25, frame="mid",
         text="Тому важливо не ганятися за великими переглядами, а головне — стабільні продажі. Ні, охоплення — це дуже добре, але все-таки ми акцентуємо на продажах.",
         em=["переглядами,", "охоплення"]),
    dict(kind="a", s=136.25, e=137.4, frame="wide", text="Так, погоджуюсь.", em=[]),
    # Q5
    dict(kind="q", n=5, s=137.5, e=139.05, frame="black", qtext="Шопінг чи спа?", chip="Шопінг / спа", text="Шопінг чи спа?"),
    dict(kind="a", s=139.1, e=139.75, frame="grey", text="Шопінг.", em=["шопінг."]),
    dict(kind="a", s=139.75, e=151.3, frame="black",
         text="Я також обираю шопінг, я ще той шопоголік. Все треба скупити, прикупити всім: і собі, і родині, і подаруночки друзям, особливо на свята. Тому — шопінг.",
         em=["шопоголік.", "шопінг."]),
    # Q6
    dict(kind="q", n=6, s=151.6, e=154.9, frame="black", qtext="Готувати святковий стіл чи замовити доставку?", chip="Стіл / доставка",
         text="Готувати святковий стіл чи замовляти доставку?"),
    dict(kind="a", s=155.3, e=164.8, frame="grey",
         text="Доставку, я готувати не люблю. Але, в принципі, якщо вся родина стає готувати, то виберу більше готування з сім'єю.",
         em=["доставку,", "сім'єю."]),
    dict(kind="a", s=164.8, e=184.3, frame="black",
         text="А я обираю готувати святковий стіл. Я дуже люблю готувати, але через великий обсяг роботи я зараз дуже рідко готую. Але на свята — тільки готувати, тільки самостійно. І, звичайно, якби була ще допомога з боку, було б супер. Мамочко, приїжджай, допоможи приготувати святковий стіл!",
         em=["самостійно.", "мамочко,"]),
    # cliffhanger
    dict(kind="bts", s=10.5, e=13.35, frame="mid", label="за 5 хв до зйомки", text="Я дуже перепрошую… за матюки!", em=["матюки!"], tight=False),
    dict(kind="ps", s=331.95, e=338.6, frame="wide", text="Гроші прийшли! Мені гроші прийшли! Боже, я сподіваюся…", em=["гроші"]),
    dict(kind="finale_continue"),
]

PART2 = [
    dict(kind="bts", s=1.0, e=7.35, frame="wide", label="перший дубль", text="Я включила! Я включила! Так, тепер мені сісти. Нормально.", em=["включила!"]),
    dict(kind="bts", s=27.25, e=30.6, frame="mid", text="Щоб мені гарно виглядати з першого… Вирізати!", em=["вирізати!"]),
    dict(kind="title", s=52.6, e=54.3, frame="wide"),
    # Q7
    dict(kind="q", n=7, s=185.36, e=187.6, frame="black", qtext="Палаючі дедлайни чи творчий ступор?", chip="Дедлайни / ступор",
         text="Палаючі дедлайни чи творчий ступор?"),
    dict(kind="a", s=187.85, e=189.6, frame="grey", text="Палаючі дедлайни.", em=["дедлайни."]),
    dict(kind="a", s=189.7, e=196.9, frame="black", text="Палаючі дедлайни. Творчий ступор — це одразу стоп на роботі.", em=["стоп"]),
    dict(kind="a", s=197.0, e=204.6, frame="mid", text="На жаль, творчий ступор буває. Частіше, ніж хотілося б. Взагалі не хочеться!",
         em=["частіше,"]),
    # Q8
    dict(kind="q", n=8, s=204.75, e=206.9, frame="black", qtext="Жива ялинка чи штучна?", chip="Ялинка", text="Жива ялинка чи штучна?"),
    dict(kind="a", s=207.1, e=213.4, frame="grey",
         text="Дуже круто жива ялинка, але обираємо штучну, тому що прибирати за живою — це ще той квест.", em=["квест."]),
    dict(kind="a", s=213.4, e=232.4, frame="black",
         text="Я також обираю штучну ялинку. Хоча дуже б хотілося поринути в минуле, коли тато йшов у ліс, приносив цю ялинку, було багато снігу. Така ностальгія. Одразу згадується наше дитинство.",
         em=["ностальгія.", "дитинство."]),
    # Q9
    dict(kind="q", n=9, s=233.8, e=236.8, frame="black", qtext="Під ялинку: новий MacBook чи оплачена відпустка?", chip="MacBook / відпустка",
         text="Під ялинку — новий MacBook чи оплачена відпустка?"),
    dict(kind="a", s=236.8, e=238.3, frame="grey", text="Оплачена відпустка.", em=["відпустка."]),
    dict(kind="a", s=238.7, e=243.0, frame="black", text="Тут мови немає, я також обираю оплачену відпустку.", em=["відпустку."]),
    dict(kind="a", s=243.0, e=245.3, frame="wide", text="Відпустка вже звучить добре!", em=["добре!"]),
    # Q10
    dict(kind="q", n=10, s=247.38, e=250.3, frame="black", qtext="Експерти чи товарний бізнес?", chip="Експерти / товарка",
         text="Працювати з експертами чи товарним бізнесом?"),
    dict(kind="a", s=250.3, e=254.9, frame="grey", text="З експертами, тому що я завжди дізнаюся щось нове.", em=["нове."]),
    dict(kind="a", s=254.95, e=260.75, frame="black", text="А я люблю працювати з товарним бізнесом. Прям обожнюю!", em=["обожнюю!"]),
    # Q11
    dict(kind="q", n=11, s=260.98, e=263.7, frame="black", qtext="На новорічний стіл: олів'є чи шуба?", chip="Олів'є / шуба",
         text="На новорічний стіл — олів'є чи шуба?"),
    dict(kind="a", s=263.7, e=264.6, frame="grey", text="Шуба.", em=["шуба."]),
    dict(kind="a", s=265.3, e=272.6, frame="black",
         text="Я обираю і те, і те. Хоча люблю шубу найбільше, але моя донечка любить олів'є.", em=["донечка"]),
    dict(kind="a", s=272.6, e=274.5, frame="grey", text="Але шуба з яблуком!", em=["яблуком!"]),
    dict(kind="a", s=274.5, e=279.6, frame="mid", text="Так, точно! Я також обираю з яблуком.", em=["яблуком."]),
    # Q12
    dict(kind="q", n=12, s=279.95, e=282.6, frame="black", qtext="Органічне просування чи платна реклама?", chip="Органіка / реклама",
         text="Органічне просування чи платна реклама?"),
    dict(kind="a", s=282.75, e=286.95, frame="grey",
         text="Хотілося б органічне просування, але платна реклама краще заходить.", em=["органічне"]),
    dict(kind="a", s=286.95, e=289.95, frame="black", text="Я обираю платну рекламу. Чому?", em=["рекламу."]),
    dict(kind="a", s=290.9, e=294.72, frame="black", text="Тому що я вважаю: ваш красивий профіль, який ви", em=["красивий"]),
    # "його" (294.72-294.93) cut out
    dict(kind="a", s=294.93, e=301.1, frame="wide",
         text="ведете, ніхто не побачить без платної реклами. На жаль, зараз органіка дуже погано працює.",
         em=["погано"]),
    dict(kind="a", s=301.3, e=311.9, frame="mid",
         text="Треба вірусний контент знімати, щоб виходити в рекомендації. Треба кожен день щось знімати. Тому без платної реклами зараз просто нікуди.",
         em=["нікуди."]),
    # ending
    dict(kind="bts", s=313.15, e=318.75, frame="wide", label="а як закінчити?", text="Самі нею користуємося. Так. І що? І все?", em=["користуємося."]),
    dict(kind="bts", s=318.85, e=322.62, frame="mid", text="Як ми маємо закінчувати цю штуку? Зе енд?", em=["енд?"]),
    dict(kind="finale_end", s=325.3, e=328.55, frame="wide", draw=0.4, drawDur=2.4),
    dict(kind="kisses", s=328.55, e=331.7, frame="wide"),
]


def chunk_for(a, b):
    best = None
    for c, ln in CHUNKS:
        if c <= a and b <= c + ln - 0.05:
            best = c
    return best


def split_for_chunks(a, b):
    c = chunk_for(a, b)
    if c is not None:
        return [(a, b, c)]
    for cs, ln in reversed(CHUNKS):
        if cs <= a < cs + ln - 0.05:
            mid = cs + ln - 1.0
            return [(a, mid, cs)] + split_for_chunks(mid, b)
    raise ValueError(f"no chunk for {a}-{b}")


def f(t):
    return int(round(t * FPS))


def build(plan, part, words, db, thr):
    def words_between(s, e):
        return [w for w in words if w[0] >= s - 0.05 and w[0] < e - 0.05]

    shots, voice, captions, questions, bts, sfx, duck = [], [], [], [], [], [], []
    tomato = title = ps = finale = kisses = None
    cur = 0
    bts_open = None
    prev_kind = None

    for row in plan:
        kind = row["kind"]
        if kind not in ("bts", "tomato") and bts_open is not None:
            bts.append(bts_open)
            bts_open = None

        if kind == "tomato":
            dur = f(1.81)
            tomato = {"from": cur, "dur": dur}
            sfx.append(dict(at=cur, name="boop", vol=0.3))
            cur += dur
            prev_kind = kind
            continue

        if kind == "finale_continue":
            # hold the last frame in B&W under the titles
            last = shots[-1]
            hold = f(3.4)
            shots.append({"from": cur, "dur": hold, "chunk": last["chunk"], "src": round(last["src"] + last["dur"] / FPS - 0.05, 3),
                          "framing": last["framing"], "bw": True, "punch": False, "zoomTo": 0.02})
            # the finale begins over the last second of the P.S.
            start = cur
            finale = {"from": start, "dur": cur + hold - start, "kind": "continue"}
            sfx.append(dict(at=start + 4, name="whoosh", vol=0.35))
            sfx.append(dict(at=start + 16, name="chime", vol=0.45))
            duck.append({"from": start, "dur": cur + hold - start})
            cur += hold
            continue

        tight = row.get("tight", True) and kind in ("a", "q", "bts", "ps")
        pieces = speech_pieces(db, row["s"], row["e"], thr) if tight else [[row["s"], row["e"]]]
        row_start = cur
        base = row["frame"]
        alt = {"grey": "mid", "black": "mid", "mid": "wide", "wide": "mid"}[base]
        bw = kind in ("bts", "finale_end", "ps")
        mapping = []
        for k, (a, b) in enumerate(pieces):
            framing = base if k % 2 == 0 else alt
            for (pa, pb, c) in split_for_chunks(a, b):
                d = f(pb) - f(pa)
                if d <= 0:
                    continue
                shots.append({"from": cur, "dur": d, "chunk": f"p_{c}", "src": round(pa - c, 3), "framing": framing, "bw": bw,
                              "punch": (k == 0 and kind == "q") or (k == 0 and prev_kind == "tomato")})
                voice.append({"from": cur, "dur": d, "src": round(pa, 3)})
                mapping.append((pa, pb, cur))
                cur += d
        row_end = cur

        def to_tl(t, mapping=mapping):
            for (pa, pb, start) in mapping:
                if t < pb:
                    return start + max(0, f(t) - f(pa))
            return mapping[-1][2] + f(mapping[-1][1]) - f(mapping[-1][0]) - 1

        if kind == "q":
            q = {"from": row_start, "n": row["n"], "text": row["qtext"], "chip": row["chip"], "dur": min(row_end - row_start + 20, 120)}
            questions.append(q)
            sfx.append(dict(at=max(0, row_start - 3), name="whoosh", vol=0.35))
            sfx.append(dict(at=row_start + 2, name="pop", vol=0.3))
            duck.append({"from": row_start - 6, "dur": 10})
        if kind == "bts":
            if bts_open is None:
                bts_open = {"from": row_start, "dur": 0, "label": row.get("label")}
                sfx.append(dict(at=row_start, name="scratch", vol=0.28))
            bts_open["dur"] = row_end - bts_open["from"]
        if kind == "title":
            title = {"from": row_start, "dur": row_end - row_start}
            sfx.append(dict(at=title["from"], name="chime", vol=0.4))
            duck.append({"from": title["from"], "dur": title["dur"]})
            if bts:
                bts[-1]["dur"] = max(1, title["from"] - bts[-1]["from"])
        if kind == "ps":
            ps = {"from": row_start, "dur": row_end - row_start}
            sfx.append(dict(at=row_start + f(0.3), name="kaching", vol=0.45))
        if kind == "finale_end":
            finale = {"from": row_start, "dur": row_end - row_start, "kind": "end", "draw": f(row["draw"]), "drawDur": f(row["drawDur"])}
            sfx.append(dict(at=row_start + f(row["draw"]), name="chime", vol=0.45))
            sfx.append(dict(at=row_start + f(row["draw"] + row["drawDur"]), name="ding", vol=0.4))
            duck.append({"from": row_start, "dur": row_end - row_start})
        if kind == "kisses":
            hold = f(1.2)
            last = shots[-1]
            shots.append({"from": cur, "dur": hold, "chunk": last["chunk"], "src": round(last["src"] + last["dur"] / FPS - 0.05, 3),
                          "framing": last["framing"], "bw": False, "punch": False})
            cur += hold
            kisses = {"from": row_start, "dur": cur - row_start}
            duck.append({"from": row_start, "dur": cur - row_start})

        text = row.get("text") if kind not in ("q",) else None
        if text and mapping:
            wi = words_between(row["s"], row["e"])
            corr, times = align(text.replace(" — ", " —\u00a0"), wi)
            ems = {norm(x) for x in row.get("em", [])}
            for g in caption_groups(corr, times):
                start = to_tl(g[0][1])
                captions.append({"from": start, "dur": 0, "bts": bw,
                                 "words": [dict(text=w, at=max(0, to_tl(t) - start), em=norm(w) in ems) for w, t in g]})
        prev_kind = kind

    if bts_open is not None:
        bts.append(bts_open)

    captions.sort(key=lambda c: c["from"])
    for i, c in enumerate(captions):
        last_word = c["from"] + c["words"][-1]["at"]
        nxt = captions[i + 1]["from"] if i + 1 < len(captions) else cur
        c["dur"] = max(12, min(nxt, last_word + 36) - c["from"])

    def overlaps(c, span):
        return span and c["from"] < span["from"] + span["dur"] and c["from"] + c["dur"] > span["from"]

    blockers = [tomato, title]
    if finale:
        blockers.append({"from": finale["from"], "dur": finale["dur"]})
    # a caption that starts before a blocker is trimmed to end there; one that starts inside it is dropped
    for c in captions:
        for s in blockers:
            if s and c["from"] < s["from"] < c["from"] + c["dur"]:
                c["dur"] = s["from"] - c["from"]
    captions = [c for c in captions if c["dur"] >= 10 and not any(overlaps(c, s) for s in blockers)]

    for i, q in enumerate(questions):
        if i + 1 < len(questions):
            q["until"] = questions[i + 1]["from"] - 4
        else:
            nxt = [b["from"] for b in bts if b["from"] > q["from"]] + ([ps["from"]] if ps else []) + [finale["from"]]
            q["until"] = min(nxt) - 2

    return dict(part=part, duration=cur, totalQuestions=TOTAL_Q, shots=shots, voice=voice, captions=captions, questions=questions,
                bts=bts, sfx=sfx, tomato=tomato, title=title, ps=ps, finale=finale, kisses=kisses, musicDuck=duck)


def main(words_path, energy_path, out_dir):
    words = load_words(words_path)
    db = np.load(energy_path)
    thr = float(np.percentile(db, 30)) + 9.0
    for part, plan in ((1, PART1), (2, PART2)):
        tl = build(plan, part, words, db, thr)
        path = os.path.join(out_dir, f"blitz2-part{part}.json")
        json.dump(tl, open(path, "w"), ensure_ascii=False, indent=1)
        print(f"part {part}: {tl['duration']} frames = {tl['duration'] / FPS:.1f} s, shots {len(tl['shots'])}, captions {len(tl['captions'])}")


if __name__ == "__main__":
    main(*sys.argv[1:4])
