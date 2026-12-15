# Новорічна дівоча фотосесія — backstage reel

Готове відео: `Final Videos/NewYear_Photoshoot_Backstage.mp4` (1080×1920, 30 fps, 20 с, H.264 + AAC, ~-13 LUFS).

## Музика
Власна аранжировка «Щедрика» М. Леонтовича (суспільне надбання), 3/4, 144 BPM → 1 такт = 1,25 с; 16 тактів = 20 с (вступ 2, грув 6, кульмінація 4, фінал 4; для 25 с: `4 8 4 4`).
Інструменти — FluidR3_GM soundfont (MIT). Готовий трек: `assets/audio/shchedryk_reel_20s.m4a`.

```bash
python3 -I music/shchedryk_midi.py music.mid
fluidsynth -ni -g 0.5 -r 48000 -F music.wav /usr/share/sounds/sf2/FluidR3_GM.sf2 music.mid
```

## Монтаж
`scripts/build_reel.py` — список планів `SHOTS` (кліп, початок, швидкість, тривалість, кадрування, група кольору).
Склейки стоять на сітці тактів; slow-mo з 60 fps джерел; кадр IMG_3082 00:08,51 — фінальний план
на весь кадр, разом із фотографом (за побажанням). Усі плани — повний кадр без наближення. Фінального титру немає.

```bash
python3 -I scripts/build_reel.py <папка_з_IMG_*.mov> music.wav <work_dir> out.mp4
```
Щоб поставити свій трек — передайте інший `music.wav` (бажано темп, кратний 1,25 с / такт).
