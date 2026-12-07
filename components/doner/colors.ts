// Döner tipine göre renk paleti — sahne ve ikonlar ortak kullanır.
export type MeatType = "tavuk" | "et"
export type WrapType = "lavas" | "ekmek"

export const MEAT_COLORS: Record<
  MeatType,
  {
    light: string
    mid: string
    dark: string
    char: string
    slice: string
    sliceDark: string
  }
> = {
  tavuk: {
    light: "#f7c97f",
    mid: "#e39d4b",
    dark: "#a85a22",
    char: "#7a3d14",
    slice: "#e8a656",
    sliceDark: "#b4672a",
  },
  et: {
    light: "#bf7a52",
    mid: "#985233",
    dark: "#5a2a16",
    char: "#34140a",
    slice: "#a45d3a",
    sliceDark: "#6a3219",
  },
}
