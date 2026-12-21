# necix's Baby & Kids — відео

## Christmas Reel (`Final Videos/NECIXS_Christmas_Reel.mp4`)

- 1080×1920 (9:16), 30 fps, H.264 High CRF 14, AAC 256k, 19,3 с — під Instagram Reels.
- Музика: оригінальний Christmas-трек з `assets/video/christmas_music_edit.mov` (136 BPM), без змін.
- Кадри: `assets/video/christmas_raw.mp4`; там, де ті самі кадри є в 1080p-версії, береться різкіший 1080p-кадр.
- Без текстів, логотипів, вотермарків і кольорокорекції — кольори одягу як у зйомці.
- Монтаж під біти: zoom-in/zoom-out, speed ramp з оптичним потоком (slow-mo на принтах),
  whip-переходи з motion blur, zoom-blur, теплі світлові спалахи, ритмічна нарізка по одному біту в кінці.

Рендер: `python3 brands/necixs/christmas_reel.py` (потрібні ffmpeg, numpy, opencv-python-headless).
Таймлайн — список `SHOTS` у скрипті.

## Christmas Ad (`Final Videos/NECIXS_Christmas_Ad.mp4`)

Той самий Christmas Reel без змін монтажу та музики, з рекламним шаром поверх.

- Композиція `NecixsChristmasAd` → `brands/necixs/reels/ChristmasAd.tsx`, декор `components/Decor.tsx`, кольори/шрифт `components/tokens.ts`.
- Шрифт Nunito (900/800/700), локально у `public/necixs/fonts/`.
- Кольори: червоний `#C8102E`, ялиновий зелений `#1E6B45`, кремовий `#FFF9F1`, золото `#D4A24C`.
- Таймінг під біти: заголовок 0,2 с → весь ролик; інфоблок 2,67–9,4 с; цінник 299 грн з 9,71 с; CTA з 15,16 с.
- Текст у безпечній зоні Reels/Ads: y 205–1550.
- Збірка: рендер шару без відео (ProRes 4444 з альфою) і накладання ffmpeg на готовий ролик:
  `npx remotion render NecixsChristmasAd overlay.mov --codec=prores --prores-profile=4444 --pixel-format=yuva444p10le --image-format=png --muted --props='{"showVideo":false}'`
  `ffmpeg -i "Final Videos/NECIXS_Christmas_Reel.mp4" -i overlay.mov -filter_complex "[0:v][1:v]overlay=format=auto,format=yuv420p" -map 0:a -c:v libx264 -preset slow -crf 14 -c:a copy "Final Videos/NECIXS_Christmas_Ad.mp4"`

## Reindeer Reel (`Final Videos/NECIXS_Reindeer_Reel.mp4`)

Ніжний ролик без тексту для комплекту «Happy» з оленем (боді + фатинова спідничка).

- 1080×1920, 30 fps, 19,6 с, H.264 CRF 14, AAC 256k.
- Музика: «Christmas Is Coming» із запису екрана `assets/video/christmas_is_coming_music.mp4`, з 1,63 с (до цього грає інше відео), 10 тактів до кінця фрази, м'яке затухання 1,3 с.
- Кадри: `reindeer_bodysuit.mp4`, `reindeer_tutu_skirt.mp4` (60 fps → сповільнення 0,5x без втрат) і фото `assets/images/reindeer_set.jpg` для крупних планів (Ken Burns).
- Склейки на тактах і пів-тактах, плавні розчинення 0,3–0,5 с, легкі zoom-in/zoom-out; на вступі ритму — м'яке світлове розчинення.
- Сніг: ~34 дрібні напівпрозорі сніжинки, повільно падають, щільніші по краях кадру, над одягом — прозоріші.
- Без тексту, логотипів і кольорокорекції.

Рендер: `python3 brands/necixs/reindeer_reel.py`; таймлайн — `SHOTS` у скрипті.

## HO HO Reel (`Final Videos/NECIXS_HoHo_Reel.mp4`)

Ніжний ролик без тексту для комплекту «HO HO» (боді з Сантою, шапочка з помпоном, картаті штанці).

- 1080×1920, 30 fps, 19,97 с, H.264 CRF 14, AAC 256k.
- Музика: власна дитяча аранжування «Jingle Bells» (Пірпонт, 1857 — суспільне надбання), тож без ризику блокування за авторські права.
  Челеста + дзвіночки, піцикато-бас, м'які струнні, бубонці саней; 116 BPM. Генератор — `music/jingle_bells_kids.py` (mido + FluidSynth, FluidR3_GM), результат — `music/jingle_bells_kids.wav`.
- Кадри: `assets/video/hoho_bodysuit_hat.mp4`, `assets/video/hoho_plaid_pants.mp4` (60 fps → сповільнення 0,5x).
- Склейки на тактах/пів-тактах; між планами одного відео — короткі м'які склейки, між різними — розчинення ~0,27 с.
- Той самий легкий сніг, що й у Reindeer Reel.

Рендер: `python3 brands/necixs/hoho_reel.py`.

## Deer Romper Reel (`Final Videos/NECIXS_Deer_Romper_Reel.mp4`)

Ніжний ролик без тексту для червоного чоловічка з оленятком «Merry Christmas».

- 1080×1920, 30 fps, 19,97 с, H.264 CRF 14, AAC 256k.
- Музика: власна дитяча вальсова аранжування «We Wish You a Merry Christmas» (традиційна, суспільне надбання), 3/4, 160 BPM:
  музична скринька + челеста, дзвіночки, піцикато «умпапа», струнні, бубонці. Генератор — `music/we_wish_kids.py`.
- Кадри: `assets/video/deer_romper.mp4` (60 fps → 0,5x). Склейки по тактах (1,125 с) і по два такти; на «Good tidings» і фінальному «year!» — м'які світлові розчинення.
- Рушій той самий, що в `hoho_reel.py` (сніг, зум, розчинення).

Рендер: `python3 brands/necixs/deer_romper_reel.py`.

## Tuxedo Reel (`Final Videos/NECIXS_Tuxedo_Reel.mp4`)

Динамічний дитячий ролик без тексту і без снігу для смокінга-чоловічка («маленький джентльмен»).

- 1080×1920, 30 fps, 21,8 с, H.264 CRF 14, AAC 256k.
- Музика: власна грайлива аранжування «Deck the Halls» (традиційна, суспільне надбання), 150 BPM:
  ксилофон + челеста, піцикато-бас, фортепіано на слабкі долі, плескання, бочка, шейкер, бубонці, брейки томами,
  фінальне «та-да!». Генератор — `music/deck_the_halls_kids.py`.
- Кадри: `assets/video/tuxedo_romper.mp4` (30 fps; сповільнення — через оптичний потік).
- Монтаж на біти: punch-in на склейках, whip-переходи, zoom-blur, світлові спалахи на початках частин пісні.

Рендер: `python3 brands/necixs/tuxedo_reel.py`.

## Santa Reel (red "HO HO HO" bodysuit + snowflake pants)

- Script: `santa_reel.py` (reuses the `hoho_reel.py` engine). Source: `assets/video/santa_bodysuit.mp4` (60 fps, slowed to 0.5x).
- Music: `music/joy_to_the_world_kids.py` → `.wav`. Our own kids' arrangement of "Joy to the World" (public domain): 126 BPM, celesta, music box, glockenspiel, harp, sleigh bells. 16.5 s long.
- Cuts land on bars and half-bars (1.905 / 0.952 s). Same-clip dissolves 0.14 s; glow dissolves on bar 4 and on the finale; the ending fades to light.
- Snow: light snowfall. No text, logos or colour grading.
- Avoid in this source: 17.5–19.3 s (hand and motion), 8.5–9.2 s (hand), 12.5–17.5 s (pink background).
- Output: `Final Videos/NECIXS_Santa_Reel.mp4` (1080×1920, 30 fps, 16.5 s).

## Bow Romper Reel (red romper with heart-print top, ruffles, bow and bow headband)

- Script: `bow_romper_reel.py` (reuses the `hoho_reel.py` engine). Source: `assets/video/bow_romper.mp4` (60 fps, slowed to 0.5x).
- Music: `music/good_king_kids.py` → `.wav`. Our own kids' arrangement of "Good King Wenceslas" (public domain): 138 BPM, xylophone and music-box melody, harp, pizzicato bass, sleigh bells. 16.8 s long.
- Cuts land on bars and half-bars (1.739 / 0.870 s). Glow dissolve on "Brightly shone the moon" and on the finale; the ending fades to light. Light snowfall.
- Avoid in this source: 9.5–12.3 s (hands).
- Output: `Final Videos/NECIXS_Bow_Romper_Reel.mp4` (1080×1920, 30 fps, 16.8 s).

## Heart Bag Reel (red bodysuit-dress with heart-print sleeves and heart bag)

- Script: `heart_bag_reel.py` (reuses the `hoho_reel.py` engine). Source: `assets/video/heart_bag_bodysuit.mp4` (60 fps, slowed to 0.5x).
- Music: `music/snowy_sleigh_kids.py` → `.wav`. "Snowy Sleigh", our own ORIGINAL kids' tune, so there are no third-party rights: 140 BPM, xylophone, music box, harp, pizzicato, sleigh bells. 17.5 s long.
- Cuts land on bars and half-bars (1.714 / 0.857 s). Glow dissolve at the second half of the tune and on the finale. Light snowfall.
- Avoid in this source: 10.5–12.5 s (sleeve pulled by hand).
- Output: `Final Videos/NECIXS_Heart_Bag_Reel.mp4` (1080×1920, 30 fps, 17.5 s).
