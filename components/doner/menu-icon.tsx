import { CupSodaIcon, MilkIcon, PopcornIcon } from "lucide-react"
import type { MenuItem } from "@/lib/menu-data"
import { DurumThumb, EkmekThumb, PlateThumb } from "./doner-icons"

export function MenuIcon({ item }: { item: Pick<MenuItem, "icon" | "meat"> }) {
  switch (item.icon) {
    case "durum":
      return <DurumThumb meat={item.meat} />
    case "ekmek":
      return <EkmekThumb meat={item.meat} />
    case "tabak":
      return <PlateThumb meat={item.meat} />
    case "iskender":
      return <PlateThumb meat={item.meat} sauce />
    case "patates":
      return <PopcornIcon className="size-3/5 text-amber-500" strokeWidth={1.6} />
    case "ayran":
      return <MilkIcon className="size-3/5 text-sky-500" strokeWidth={1.6} />
    default:
      return <CupSodaIcon className="size-3/5 text-primary" strokeWidth={1.6} />
  }
}
