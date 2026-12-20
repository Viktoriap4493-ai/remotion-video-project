import { loadFont } from "@remotion/fonts";
import regular from "../assets/fonts/Inter-Regular.otf";
import italic from "../assets/fonts/Inter-Italic.otf";
import semiBold from "../assets/fonts/Inter-SemiBold.otf";
import bold from "../assets/fonts/Inter-Bold.otf";
import boldItalic from "../assets/fonts/Inter-BoldItalic.otf";
import black from "../assets/fonts/Inter-Black.otf";
import blackItalic from "../assets/fonts/Inter-BlackItalic.otf";

// Inter only: Alistair Signature was not available, and the brand rules say
// to fall back to Inter Italic rather than substitute another script face.
export const INTER = "Inter Viktoria";

export const fontsLoaded = Promise.all([
  loadFont({ family: INTER, url: regular, weight: "400" }),
  loadFont({ family: INTER, url: italic, weight: "400", style: "italic" }),
  loadFont({ family: INTER, url: semiBold, weight: "600" }),
  loadFont({ family: INTER, url: bold, weight: "700" }),
  loadFont({ family: INTER, url: boldItalic, weight: "700", style: "italic" }),
  loadFont({ family: INTER, url: black, weight: "900" }),
  loadFont({ family: INTER, url: blackItalic, weight: "900", style: "italic" }),
]);
