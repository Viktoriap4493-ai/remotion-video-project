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
