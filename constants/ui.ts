import { pharmacy } from "@/constants/pharmacyTheme";
import { palette } from "@/constants/theme";

/** Shared layout + typography tokens for screens and components. */
export const ui = {
  maxContent: 1040,
  pagePadX: 20,
  pagePadTop: 20,
  pagePadBottom: 40,
  sectionGap: 32,
  cardRadius: 16,
  btnRadius: 12,
  colors: {
    ...palette,
    forest: pharmacy.forest,
    mint: pharmacy.mint,
    white: pharmacy.white,
    pageBg: pharmacy.pageBg,
  },
};
