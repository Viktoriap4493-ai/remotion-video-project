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
