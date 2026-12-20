// Every MENZILIAN file is imported from ../assets so the bundler serves it.
import music from "../assets/audio/music.m4a";
import kiwi1 from "../assets/video/kiwi-1.mp4";
import kiwi2 from "../assets/video/kiwi-2.mp4";
import nastyaTurn from "../assets/video/nastya-turn.mp4";
import nastyaGloves from "../assets/video/nastya-gloves.mp4";
import nastyaSpatulaFace from "../assets/video/nastya-spatula-face.mp4";
import nastyaLook from "../assets/video/nastya-look.mp4";
import nastyaRaiseSpatula from "../assets/video/nastya-raise-spatula.mp4";
import nastyaCrossedArms from "../assets/video/nastya-crossed-arms.mp4";
import nastyaSpatulaSeated from "../assets/video/nastya-spatula-seated.mp4";

// Client stickers, used exactly as supplied (only the empty transparent margin trimmed).
import stickerTitle from "../assets/stickers/professional-manzilian-waxing-for-men.png";
import stickerPin from "../assets/stickers/location-pin.png";
import stickerCheck from "../assets/stickers/check.png";
import stickerPrice from "../assets/stickers/price-80-40min.png";
import stickerReady from "../assets/stickers/ready-to-book.png";
import stickerDm from "../assets/stickers/send-us-a-dm.png";

export const STICKERS = {
  title: stickerTitle,
  pin: stickerPin,
  check: stickerCheck,
  price: stickerPrice,
  ready: stickerReady,
  dm: stickerDm,
};

export const ASSETS = {
  music,
  video: {
    kiwi1,
    kiwi2,
    nastyaTurn,
    nastyaGloves,
    nastyaSpatulaFace,
    nastyaLook,
    nastyaRaiseSpatula,
    nastyaCrossedArms,
    nastyaSpatulaSeated,
  },
};
