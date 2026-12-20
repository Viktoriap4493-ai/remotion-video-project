"""Build brands/viktoria/reels/blitz-timeline.json for the New-Year blitz reel.

Inputs (scratch files made from the Drive original IMG_8240.MOV):
  --words   faster-whisper large-v3 JSON (segments with word timestamps)
  --energy  10 ms RMS envelope (dB) of the raw voice track, .npy

Each PLAN row is one beat of the edit in source seconds. Inside a row the
pauses are found from the voice energy and cut out; jump cuts are hidden by
alternating the framing. Captions use the corrected text from PLAN, timed by
aligning it to the recognised words.

usage: python3 scripts/viktoria_blitz_edl.py WORDS.json ENERGY.npy OUT.json
"""
import difflib
import json
import re
import sys

import numpy as np

FPS = 30
CHUNK_STARTS = [29, 48, 54, 84, 114, 144, 174, 204, 234, 264, 294, 324, 354]
CHUNK_LEN = {29: 14, 48: 7}  # others are 32 s

# kind: q (question read), a (answer), bts (behind the scenes, B&W),
#       title, tomato, zn, ps
# frame: wide | mid | grey | black
PLAN = [
    # ---- cold open: behind the scenes
    dict(kind="bts", s=30.2, e=34.6, frame="mid", label="готуємось", text="Так, зараз головне не тупанути", em=["тупанути"]),
    dict(kind="bts", s=49.0, e=52.5, frame="wide", text="Груди вперед, плечі розправили", em=["вперед,"], cont=True),
    dict(kind="title", s=52.6, e=54.3, frame="wide", text=None),
    # ---- Q1
    dict(kind="q", n=1, s=71.05, e=73.6, frame="black", qtext="Новий рік у Карпатах чи під пальмами?", chip="Карпати / пальми",
         text="Новий рік у Карпатах чи десь під пальмами?"),
    dict(kind="a", s=73.6, e=74.78, frame="grey", text="У Карпатах.", em=["карпатах."]),
    dict(kind="a", s=74.78, e=82.05, frame="black",
         text="Я обираю три-чотири дні в Карпатах, і Новий рік у Карпатах, а потім після Нового року — десь під пальмами.",
         em=["пальмами."]),
    dict(kind="a", s=82.05, e=83.3, frame="wide", text="Поза правилами!", em=["правилами!"]),
    # ---- Q2
    dict(kind="q", n=2, s=85.55, e=88.6, frame="black", qtext="Подарунки заздалегідь чи 31 грудня?", chip="Подарунки",
         text="Купувати подарунки заздалегідь чи 31 грудня?"),
    dict(kind="a", s=88.9, e=92.85, frame="grey", text="Заздалегідь, але частіше це відбувається 31 грудня.", em=["грудня."]),
    dict(kind="a", s=92.85, e=98.85, frame="black",
         text="Я також люблю купувати заздалегідь і, звичайно, 31 грудня.", em=["заздалегідь"]),
    # ---- Q3
    dict(kind="q", n=3, s=103.35, e=105.55, frame="black", qtext="Свята з родиною чи з друзями?", chip="Родина / друзі",
         text="Свята з родиною чи з друзями?"),
    dict(kind="a", s=105.75, e=110.0, frame="grey", text="З родиною, але друзі для мене — це родина, тому тут комбо.", em=["комбо."]),
    dict(kind="bts", s=116.75, e=120.6, frame="black", label="дубль №2", text="Ну, звичайно…", em=["звичайно…"], tight=False),
    dict(kind="tomato"),
    dict(kind="bts", s=39.45, e=41.5, frame="mid", text="я забула слова", em=["забула"], cont=True, tight=False),
    dict(kind="bts", s=120.9, e=124.1, frame="wide", text="Ні, перший варіант був кращий!", em=["кращий!"], cont=True),
    dict(kind="a", s=126.75, e=133.65, frame="black",
         text="Я обираю зараз свята з родиною. Я вже стала старша, я більше ціную такі родинні моменти.", em=["родиною."]),
    # ---- Q4
    dict(kind="q", n=4, s=141.85, e=144.25, frame="black", qtext="Вірусний рілс чи стабільні продажі?", chip="Рілс / продажі",
         text="Вірусний рілс чи стабільні продажі?"),
    dict(kind="a", s=144.25, e=145.45, frame="grey", text="Стабільні продажі.", em=["стабільні", "продажі."]),
    dict(kind="a", s=145.5, e=153.4, frame="black",
         text="Я також обираю стабільні продажі, тому що вірусний рілс нам не принесе зарплату.", em=["зарплату."]),
    # ---- Q5
    dict(kind="q", n=5, s=167.45, e=168.9, frame="black", qtext="Шопінг чи спа?", chip="Шопінг / спа", text="Шопінг чи спа?"),
    dict(kind="a", s=168.95, e=169.8, frame="grey", text="Шопінг.", em=["шопінг."]),
    dict(kind="a", s=169.85, e=178.2, frame="black", text="Я також обираю шопінг. Я вважаю, що я шопоголік.", em=["шопоголік."]),
    # ---- Q6
    dict(kind="q", n=6, s=186.95, e=190.2, frame="black", qtext="Готувати святковий стіл чи замовити доставку?", chip="Стіл / доставка",
         text="Готувати святковий стіл чи замовляти доставку?"),
    dict(kind="a", s=190.6, e=193.6, frame="grey", text="Доставку, я готувати не люблю.", em=["доставку,"]),
    dict(kind="a", s=199.85, e=202.95, frame="black", text="А я обираю готувати святковий стіл.", em=["готувати"]),
    dict(kind="a", s=208.1, e=213.0, frame="mid", text="Але на свята — тільки готувати, тільки самостійно.", em=["самостійно."]),
    dict(kind="a", s=216.5, e=219.95, frame="black", text="Мамочко, приїжджай, допоможи приготувати святковий стіл!", em=["мамочко,"]),
    # ---- Q7
    dict(kind="q", n=7, s=220.65, e=222.95, frame="black", qtext="Палаючі дедлайни чи творчий ступор?", chip="Дедлайни / ступор",
         text="Палаючі дедлайни чи творчий ступор?"),
    dict(kind="a", s=223.45, e=224.85, frame="grey", text="Палаючі дедлайни.", em=["дедлайни."]),
    dict(kind="a", s=225.3, e=230.45, frame="black", text="Палаючі дедлайни. Творчий ступор — це одразу стоп на роботі.", em=["стоп"]),
    # ---- Q8
    dict(kind="q", n=8, s=240.65, e=242.2, frame="black", qtext="Жива ялинка чи штучна?", chip="Ялинка", text="Жива ялинка чи штучна?"),
    dict(kind="a", s=242.7, e=248.95, frame="grey",
         text="Ой, дуже круто жива ялинка, але обираємо штучну, тому що прибирати за живою — це ще той квест.", em=["квест."]),
    dict(kind="a", s=248.95, e=258.95, frame="black",
         text="Я також обираю штучну ялинку, хоча дуже б хотілося поринути в минуле, коли тато йшов у ліс.", em=["минуле,"]),
    dict(kind="a", s=263.65, e=265.35, frame="mid", text="Така ностальгія.", em=["ностальгія."]),
    # ---- Q9
    dict(kind="q", n=9, s=269.1, e=272.35, frame="black", qtext="Під ялинку: новий MacBook чи оплачена відпустка?", chip="MacBook / відпустка",
         text="Під ялинку — новий MacBook чи оплачена відпустка?"),
    dict(kind="a", s=272.4, e=273.75, frame="grey", text="Оплачена відпустка.", em=["відпустка."]),
    dict(kind="a", s=274.35, e=278.55, frame="black", text="Тут мови немає, я також обираю оплачену відпустку.", em=["відпустку."]),
    # ---- Q10
    dict(kind="q", n=10, s=282.95, e=285.8, frame="black", qtext="Експерти чи товарний бізнес?", chip="Експерти / товарка",
         text="Працювати з експертами чи товарним бізнесом?"),
    dict(kind="a", s=285.8, e=290.4, frame="grey", text="З експертами, тому що я завжди дізнаюся щось нове.", em=["нове."]),
    dict(kind="a", s=290.7, e=296.35, frame="black", text="А я люблю працювати з товарним бізнесом. Прям обожнюю!", em=["обожнюю!"]),
    # ---- Q11
    dict(kind="q", n=11, s=308.05, e=310.8, frame="black", qtext="На новорічний стіл: олів'є чи шуба?", chip="Олів'є / шуба",
         text="На новорічний стіл — олів'є чи шуба?"),
    dict(kind="a", s=310.85, e=311.6, frame="grey", text="Шуба.", em=["шуба."]),
    dict(kind="a", s=312.75, e=319.1, frame="black",
         text="Я обираю і те, і те. Хоча люблю шубу найбільше, але моя донечка любить олів'є.", em=["донечка"]),
    dict(kind="a", s=319.7, e=321.75, frame="grey", text="Але шуба з яблуком!", em=["яблуком!"]),
    dict(kind="a", s=324.6, e=326.95, frame="mid", text="Я також обираю з яблуком.", em=["яблуком."]),
    # ---- Q12
    dict(kind="q", n=12, s=327.1, e=329.5, frame="black", qtext="Органічне просування чи платна реклама?", chip="Органіка / реклама",
         text="Органічне просування чи платна реклама?"),
    dict(kind="a", s=329.55, e=334.2, frame="grey",
         text="Хотілося б органічне просування, але платна реклама краще зайде.", em=["органічне"]),
    dict(kind="a", s=334.2, e=336.1, frame="black", text="Я обираю платну рекламу.", em=["рекламу."]),
    dict(kind="a", s=346.3, e=348.5, frame="mid", text="На жаль, зараз органіка дуже погано працює.", em=["погано"]),
    dict(kind="a", s=355.65, e=359.2, frame="black", text="Тому без платної реклами зараз просто нікуди.", em=["нікуди."]),
    # ---- finale
    dict(kind="bts", s=360.2, e=365.7, frame="wide", label="а як закінчити?", text="Самі нею користуємося. Так, і що? І все.", em=["користуємося."]),
    dict(kind="bts", s=365.9, e=371.3, frame="mid", text="Як ми маємо закінчувати цю штуку? Давай, я пишу.", em=["пишу."], cont=True),
    dict(kind="zn", s=371.3, e=377.2, frame="wide"),
    dict(kind="ps", s=378.85, e=382.7, frame="wide", text="Гроші прийшли! Мені гроші прийшли!", em=["гроші"]),
]


def norm(w):
    return re.sub(r"[^\wʼ'’]", "", w.lower()).replace("’", "'").replace("ʼ", "'")


def load_words(path):
    segs = json.load(open(path))
    out = []
    for s in segs:
        for w in s["words"]:
            out.append((w[0], w[1], w[2].strip()))
    return out


def speech_pieces(db, s, e, thr, gap_max=0.32, pre=0.08, post=0.14, min_piece=0.25):
    i0, i1 = int(s * 100), int(e * 100)
    act = db[i0:i1] > thr
    pieces = []
    start = None
    for k, a in enumerate(act):
        t = s + k / 100
        if a and start is None:
            start = t
        if not a and start is not None:
            pieces.append([start, t])
            start = None
    if start is not None:
        pieces.append([start, e])
    merged = []
    for p in pieces:
        if merged and p[0] - merged[-1][1] <= gap_max:
            merged[-1][1] = p[1]
        else:
            merged.append(p)
    merged = [p for p in merged if p[1] - p[0] >= 0.06]
    out = []
    for p in merged:
        a, b = max(s, p[0] - pre), min(e, p[1] + post)
        if out and a <= out[-1][1] + 0.02:
            out[-1][1] = b
        else:
            out.append([a, b])
    # glue pieces too short to stand alone onto their neighbour
    res = []
    for p in out:
        if res and (p[1] - p[0] < min_piece):
            res[-1][1] = p[1]
        else:
            res.append(p)
    return res or [[s, e]]


def chunk_for(a, b):
    best = None
    for c in CHUNK_STARTS:
        ln = CHUNK_LEN.get(c, 32)
        if c <= a and b <= c + ln - 0.05:
            best = c
    return best


def split_for_chunks(a, b):
    c = chunk_for(a, b)
    if c is not None:
        return [(a, b, c)]
    # find a chunk containing a, then continue
    for cs in reversed(CHUNK_STARTS):
        ln = CHUNK_LEN.get(cs, 32)
        if cs <= a < cs + ln - 0.05:
            mid = cs + ln - 1.0
            return [(a, mid, cs)] + split_for_chunks(mid, b)
    raise ValueError(f"no chunk for {a}-{b}")


def align(text, words_in):
    """Give each corrected word a source time using the recognised words."""
    corr = text.split()
    src = [norm(w[2]) for w in words_in]
    tgt = [norm(w) for w in corr]
    times = [None] * len(corr)
    sm = difflib.SequenceMatcher(a=src, b=tgt, autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            times[blk.b + k] = words_in[blk.a + k][0]
    # fuzzy pass for near-misses
    for j, t in enumerate(times):
        if t is None:
            best, bt = 0.0, None
            for w in words_in:
                r = difflib.SequenceMatcher(a=norm(w[2]), b=tgt[j]).ratio()
                if r > best:
                    best, bt = r, w[0]
            if best >= 0.72:
                times[j] = bt
    # enforce monotonic order and fill the gaps by interpolation
    known = [(j, t) for j, t in enumerate(times) if t is not None]
    clean = []
    last = -1
    for j, t in known:
        if t >= last:
            clean.append((j, t))
            last = t
    if not clean:
        t0 = words_in[0][0] if words_in else 0
        t1 = words_in[-1][1] if words_in else 1
        return corr, list(np.linspace(t0, t1, len(corr), endpoint=False))
    out = [None] * len(corr)
    for j, t in clean:
        out[j] = t
    first_j, first_t = clean[0]
    for j in range(first_j):
        out[j] = first_t - 0.25 * (first_j - j)
    for (j0, t0), (j1, t1) in zip(clean, clean[1:]):
        for j in range(j0 + 1, j1):
            out[j] = t0 + (t1 - t0) * (j - j0) / (j1 - j0)
    lj, lt = clean[-1]
    for j in range(lj + 1, len(corr)):
        out[j] = lt + 0.28 * (j - lj)
    return corr, out


def caption_groups(corr, times, max_words=4, max_chars=24):
    groups, cur = [], []
    for k, (w, t) in enumerate(zip(corr, times)):
        cur.append((w, t))
        chars = sum(len(x[0]) + 1 for x in cur)
        end_punct = w[-1] in ".!?…,—:" if w else False
        nxt_gap = times[k + 1] - t if k + 1 < len(times) else 0
        nxt_len = len(corr[k + 1]) if k + 1 < len(corr) else 0
        if (len(cur) >= max_words or chars + nxt_len >= max_chars + 6 or (end_punct and len(cur) >= 2)
                or (nxt_gap > 0.7 and len(cur) >= 2)):
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    # merge fragments into their neighbour while the line stays short
    merged = []
    for g in groups:
        if merged:
            prev = merged[-1]
            chars = sum(len(w) + 1 for w, _ in prev + g)
            if (len(g) <= 2 or len(prev) <= 1) and chars <= 30 and len(prev) + len(g) <= 5:
                prev.extend(g)
                continue
        merged.append(list(g))
    return merged


def main(words_path, energy_path, out_path):
    words = load_words(words_path)
    db = np.load(energy_path)
    thr = float(np.percentile(db, 30)) + 9.0

    def words_between(s, e):
        return [w for w in words if w[0] >= s - 0.05 and w[0] < e - 0.05]

    # fill rows whose text is taken straight from the transcript
    for row in PLAN:
        if row.get("text", "x") is None and row["kind"] in ("a", "bts"):
            row["text"] = " ".join(w[2] for w in words_between(row["s"], row["e"]))
            row.setdefault("em", [])
            row["auto"] = True

    shots, voice, captions, questions, bts, sfx, duck = [], [], [], [], [], [], []
    tomato = title = zn = ps = None
    cur = 0  # timeline frame
    prev_kind = None
    bts_open = None

    def f(t):
        return int(round(t * FPS))

    for row in PLAN:
        kind = row["kind"]
        if kind != "bts" and kind != "tomato" and bts_open is not None:
            bts.append(bts_open)
            bts_open = None

        if kind == "tomato":
            dur = f(1.81)
            tomato = dict(from_=cur, dur=dur)
            sfx.append(dict(at=cur, name="boop", vol=0.35))
            cur += dur
            prev_kind = kind
            continue

        tight = row.get("tight", True) and kind in ("a", "q", "bts")
        pieces = speech_pieces(db, row["s"], row["e"], thr) if tight else [[row["s"], row["e"]]]
        row_start = cur
        base = row["frame"]
        alt = {"grey": "mid", "black": "mid", "mid": "wide", "wide": "mid"}[base]
        bw = kind in ("bts", "zn")
        # map source time -> timeline frame for caption timing
        mapping = []
        for k, (a, b) in enumerate(pieces):
            framing = base if k % 2 == 0 else alt
            for (pa, pb, c) in split_for_chunks(a, b):
                d = f(pb) - f(pa)
                if d <= 0:
                    continue
                shots.append(dict(**{"from": cur}, dur=d, chunk=f"src_{c}", src=round(pa - c, 3), framing=framing, bw=bw,
                                  punch=(k == 0 and kind in ("q",)) or (k == 0 and prev_kind == "tomato")))
                voice.append(dict(**{"from": cur}, dur=d, src=round(pa, 3)))
                mapping.append((pa, pb, cur))
                cur += d
        row_end = cur

        def to_tl(t):
            for (pa, pb, start) in mapping:
                if t < pb:
                    return start + max(0, f(t) - f(pa))
            return mapping[-1][2] + f(mapping[-1][1]) - f(mapping[-1][0]) - 1

        if kind == "q":
            q = dict(**{"from": row_start}, n=row["n"], text=row["qtext"], chip=row["chip"])
            q["dur"] = min(row_end - row_start + 20, 120)
            questions.append(q)
            sfx.append(dict(at=max(0, row_start - 3), name="whoosh", vol=0.45))
            sfx.append(dict(at=row_start + 2, name="pop", vol=0.4))
            duck.append(dict(**{"from": row_start - 6}, dur=10))
        if kind == "bts":
            if bts_open is None:
                bts_open = dict(**{"from": row_start}, dur=0, label=row.get("label"))
                sfx.append(dict(at=row_start, name="scratch", vol=0.35))
            bts_open["dur"] = row_end - bts_open["from"]
        if kind == "title":
            title = dict(**{"from": max(0, row_start - 12)}, dur=row_end - row_start + 12)
            sfx.append(dict(at=title["from"], name="chime", vol=0.45))
            duck.append(dict(**{"from": title["from"]}, dur=title["dur"]))
            # the B&W cold open hands over to the title
            if bts:
                bts[-1]["dur"] = max(1, title["from"] - bts[-1]["from"])
        if kind == "zn":
            zn = dict(**{"from": row_start}, dur=row_end - row_start + f(1.4), draw=f(1.2), drawDur=f(2.5))
            # hold the last frame under the finished letters
            last = shots[-1]
            hold = f(1.4)
            shots.append(dict(**{"from": cur}, dur=hold, chunk=last["chunk"], src=round(last["src"] + last["dur"] / FPS - 0.04, 3),
                              framing=last["framing"], bw=True, punch=False))
            cur += hold
            sfx.append(dict(at=row_start + f(1.1), name="chime", vol=0.5))
            sfx.append(dict(at=row_start + f(3.7), name="ding", vol=0.45))
            duck.append(dict(**{"from": row_start}, dur=cur - row_start))
        if kind == "ps":
            ps = dict(**{"from": row_start}, dur=row_end - row_start + f(0.8))
            sfx.append(dict(at=row_start + f(0.4), name="kaching", vol=0.5))
            hold = f(0.8)
            last = shots[-1]
            shots.append(dict(**{"from": cur}, dur=hold, chunk=last["chunk"], src=round(last["src"] + last["dur"] / FPS - 0.04, 3),
                              framing=last["framing"], bw=False, punch=False))
            cur += hold

        text = row.get("text") if kind != "q" else None
        if text and mapping:
            wi = words_between(row["s"], row["e"])
            corr, times = align(text.replace(" — ", " —\u00a0"), wi)
            ems = {norm(x) for x in row.get("em", [])}
            for g in caption_groups(corr, times):
                start = to_tl(g[0][1])
                captions.append(dict(**{"from": start}, dur=0, bts=bw or kind == "ps",
                                     words=[dict(text=w, at=max(0, to_tl(t) - start), em=norm(w) in ems) for w, t in g]))
        prev_kind = kind

    if bts_open is not None:
        bts.append(bts_open)

    # caption durations: until the next caption (max 1.2 s after its last word)
    captions.sort(key=lambda c: c["from"])
    for i, c in enumerate(captions):
        last_word = c["from"] + c["words"][-1]["at"]
        nxt = captions[i + 1]["from"] if i + 1 < len(captions) else cur
        c["dur"] = max(12, min(nxt, last_word + 36) - c["from"])
    # no captions while the tomato card or the title is up
    def blocked(c):
        for span in (tomato, title):
            if span and c["from"] < span["from_" if "from_" in span else "from"] + span["dur"] and c["from"] + c["dur"] > span.get("from_", span.get("from")):
                return True
        return False
    captions = [c for c in captions if not blocked(c)]

    for i, q in enumerate(questions):
        q["until"] = questions[i + 1]["from"] - 4 if i + 1 < len(questions) else zn["from"] - 30

    tomato["from"] = tomato.pop("from_")
    out = dict(duration=cur, shots=shots, voice=voice, captions=captions, questions=questions, bts=bts, sfx=sfx,
               tomato=tomato, title=title, zn=zn, ps=ps, musicDuck=duck)
    json.dump(out, open(out_path, "w"), ensure_ascii=False, indent=1)
    print(f"duration {cur} frames = {cur / FPS:.1f} s, shots {len(shots)}, captions {len(captions)}")
    for row in PLAN:
        if row.get("auto"):
            print(f"AUTO {row['s']}: {row['text']}")


if __name__ == "__main__":
    main(*sys.argv[1:4])
