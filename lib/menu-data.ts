/**
 * Menü ve işletme bilgileri — sitedeki tüm ürünler buradan gelir.
 *
 * Ürünler ve fiyatlar Yemeksepeti sayfasından alındı (Aralık 2026):
 * https://www.yemeksepeti.com/restaurant/c7hj/bana-bi-doner-c7hj
 * Fiyat değiştiğinde yalnızca bu dosyayı güncellemek yeterli.
 */
import type { MeatType, WrapType } from "@/components/doner/colors"

export const SITE = {
  brandName: "Bana Bi Döner",
  branch: "Düzce",
  orderUrl: "https://www.yemeksepeti.com/restaurant/c7hj/bana-bi-doner-c7hj",
  instagram: "https://www.instagram.com/banabidoner_duzce/",
  instagramHandle: "@banabidoner_duzce",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Bana+Bi+D%C3%B6ner+D%C3%BCzce",
  address: "Orhangazi Mah., Necmi Hoşver Cad. No:36/C, Merkez / Düzce",
  phones: ["0380 544 31 81", "0380 531 31 81"],
  hours: "Her gün 11:00 – 01:00",
}

export type MenuIconKind =
  | "durum"
  | "ekmek"
  | "tabak"
  | "iskender"
  | "patates"
  | "icecek"
  | "ayran"

export type MenuItem = {
  id: string
  name: string
  description: string
  /** TL cinsinden fiyat. */
  price: number
  icon: MenuIconKind
  meat?: MeatType
  /** Hero animasyonunda gösterilecekse lavaş mı ekmek mi olduğu. */
  hero?: WrapType
  badge?: string
}

export type MenuCategory = {
  id: string
  title: string
  subtitle: string
  items: MenuItem[]
}

const doners = (meat: MeatType, label: string, prices: [number, number, number, number, number]): MenuItem[] => [
  {
    id: `${meat}-durum`,
    name: `${label} Döner Dürüm`,
    description: `100 gr. ${label.toLowerCase()} döner, lavaşta`,
    price: prices[0],
    icon: "durum",
    meat,
    hero: "lavas",
  },
  {
    id: `${meat}-durum-15`,
    name: `${label} Döner Dürüm (1,5)`,
    description: `150 gr. ${label.toLowerCase()} döner, lavaşta`,
    price: prices[1],
    icon: "durum",
    meat,
  },
  {
    id: `mega-${meat}-durum`,
    name: `Mega ${label} Döner Dürüm`,
    description: `150 gr. ${label.toLowerCase()} döner`,
    price: prices[2],
    icon: "durum",
    meat,
  },
  {
    id: `${meat}-ekmek`,
    name: `Ekmek Arası ${label} Döner`,
    description: `100 gr. ${label.toLowerCase()} döner, sandviç ekmeğinde`,
    price: prices[3],
    icon: "ekmek",
    meat,
    hero: "ekmek",
  },
  {
    id: `${meat}-porsiyon`,
    name: `${label} Döner (1 Kişilik)`,
    description: `180 gr. ${label.toLowerCase()} döner`,
    price: prices[4],
    icon: "tabak",
    meat,
  },
]

const menu = (n: number, meat: MeatType, durum: string, drink: "ayran" | "pepsi", price: number): MenuItem => ({
  id: `menu-${n}`,
  name: `Menü ${n}`,
  description: `${durum} + Patates Kızartması + ${drink === "ayran" ? "Ayran (27 cl.)" : "Pepsi (33 cl.)"}`,
  price,
  icon: "durum",
  meat,
})

export const MENU: MenuCategory[] = [
  {
    id: "tavuk",
    title: "Tavuk Döner",
    subtitle: "Ocaktan taze kesim, lavaşta ya da ekmek arasında",
    items: doners("tavuk", "Tavuk", [330, 370, 370, 330, 470]),
  },
  {
    id: "et",
    title: "Et Döner",
    subtitle: "Yaprak yaprak kesilen et döner",
    items: doners("et", "Et", [420, 480, 480, 420, 550]),
  },
  {
    id: "menuler",
    title: "Menüler",
    subtitle: "Dürüm, patates kızartması ve içecek bir arada",
    items: [
      menu(1, "tavuk", "Tavuk Döner Dürüm (100 gr.)", "ayran", 440),
      menu(2, "tavuk", "Tavuk Döner Dürüm (100 gr.)", "pepsi", 460),
      menu(3, "et", "Et Döner Dürüm (100 gr.)", "ayran", 540),
      menu(4, "et", "Et Döner Dürüm (100 gr.)", "pepsi", 560),
      menu(5, "tavuk", "Tavuk Döner Dürüm (150 gr.)", "ayran", 510),
      menu(6, "tavuk", "1,5 Tavuk Dürüm (150 gr.)", "pepsi", 530),
      menu(7, "tavuk", "Mega Tavuk Dürüm (150 gr.)", "ayran", 510),
      menu(8, "tavuk", "Mega Tavuk Dürüm (150 gr.)", "pepsi", 530),
      menu(9, "et", "Mega Et Dürüm (150 gr.)", "ayran", 580),
      menu(10, "et", "Mega Et Dürüm (150 gr.)", "pepsi", 600),
    ],
  },
  {
    id: "yan",
    title: "Patates",
    subtitle: "Dönerin yanına çıtır patates",
    items: [
      {
        id: "patates-kucuk",
        name: "Patates Kızartması (Küçük Boy)",
        description: "Ketçap, mayonez ile",
        price: 120,
        icon: "patates",
      },
      {
        id: "patates-buyuk",
        name: "Patates Kızartması (Büyük Boy)",
        description: "Ketçap, mayonez ile",
        price: 145,
        icon: "patates",
      },
    ],
  },
  {
    id: "icecek",
    title: "İçecekler",
    subtitle: "Soğuk soğuk",
    items: [
      { id: "ayran", name: "Ayran (27 cl.)", description: "Büyük boy", price: 55, icon: "ayran" },
      { id: "salgam", name: "Acılı Şalgam Suyu (30 cl.)", description: "Pet şişe", price: 60, icon: "icecek" },
      { id: "kutu", name: "Kutu İçecek (33 cl.)", description: "Pepsi, Pepsi Max, Fanta, Sprite", price: 95, icon: "icecek" },
      { id: "fuse", name: "Fuse Tea (33 cl.)", description: "Limon, şeftali, karpuz, mango & ananas", price: 95, icon: "icecek" },
      { id: "soda", name: "Soda (20 cl.)", description: "Cam şişe", price: 50, icon: "icecek" },
      { id: "su", name: "Su (50 cl.)", description: "Pet şişe", price: 30, icon: "icecek" },
    ],
  },
]

export const formatPrice = (price: number) =>
  `${new Intl.NumberFormat("tr-TR").format(price)} ₺`

/** Hero animasyonunda dönecek ürünler (lavaş ve ekmek ayrı ayrı). */
export const HERO_ITEMS = MENU.flatMap((c) => c.items).filter(
  (item): item is MenuItem & { hero: WrapType; meat: MeatType } =>
    Boolean(item.hero && item.meat)
)
