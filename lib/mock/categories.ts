// DEMO DATA. Category tree based on the product range listed on famoza-bg.com/shop.
// Up to four levels deep to exercise the unlimited-depth navigation.

import type { Category } from "../types";

type Row = [id: string, parent: string | null, name: string, slug: string];

const rows: Row[] = [
  // 1. Tiles
  ["c-tiles", null, "Керемиди", "keremidi"],
  ["c-tiles-bramac", "c-tiles", "Bramac", "bramac"],
  ["c-tiles-bramac-max", "c-tiles-bramac", "Bramac Max", "bramac-max"],
  ["c-tiles-bramac-classic", "c-tiles-bramac", "Bramac Classic", "bramac-classic"],
  ["c-tiles-bramac-acc", "c-tiles-bramac", "Аксесоари Bramac", "aksesoari-bramac"],
  ["c-tiles-tondach", "c-tiles", "Tondach", "tondach"],
  ["c-tiles-tondach-figaro", "c-tiles-tondach", "Figaro", "figaro"],
  ["c-tiles-tondach-stodo", "c-tiles-tondach", "Stodo", "stodo"],
  ["c-tiles-metal", "c-tiles", "Метални керемиди", "metalni-keremidi"],
  ["c-tiles-polymer", "c-tiles", "Полимерни керемиди", "polimerni-keremidi"],

  // 2. Roof windows
  ["c-windows", null, "Покривни прозорци", "pokrivni-prozortsi"],
  ["c-windows-velux", "c-windows", "VELUX", "velux"],
  ["c-windows-velux-win", "c-windows-velux", "Прозорци", "prozortsi"],
  ["c-windows-velux-flash", "c-windows-velux", "Обшивки", "obshivki"],
  ["c-windows-velux-blinds", "c-windows-velux", "Щори и сенници", "shtori-i-sennitsi"],

  // 3. Waterproofing (goes four levels deep)
  ["c-wp", null, "Хидроизолации", "hidroizolatsii"],
  ["c-wp-bitumen", "c-wp", "Битумни мембрани", "bitumni-membrani"],
  ["c-wp-bitumen-vz", "c-wp-bitumen", "Valli Zabban", "valli-zabban"],
  ["c-wp-bitumen-vz-slate", "c-wp-bitumen-vz", "С посипка", "s-posipka"],
  ["c-wp-bitumen-vz-plain", "c-wp-bitumen-vz", "Без посипка", "bez-posipka"],
  ["c-wp-bitumen-bh", "c-wp-bitumen", "Büsscher Hoffmann", "busscher-hoffmann"],
  ["c-wp-bitumen-ng", "c-wp-bitumen", "Novaglass", "novaglass"],
  ["c-wp-pvc", "c-wp", "PVC и TPO фолиа", "pvc-i-tpo-folia"],
  ["c-wp-diffusion", "c-wp", "Дифузни фолиа", "difuzni-folia"],
  ["c-wp-geo", "c-wp", "Геотекстил", "geotekstil"],

  // 4. Sheet metal
  ["c-metal", null, "Ламарина", "lamarina"],
  ["c-metal-colored", "c-metal", "Цветни метали", "tsvetni-metali"],
  ["c-metal-copper", "c-metal-colored", "Медна ламарина", "medna"],
  ["c-metal-tizn", "c-metal-colored", "Титанцинк", "titantsink"],
  ["c-metal-alu", "c-metal-colored", "Алуминий", "aluminiy"],
  ["c-metal-galv", "c-metal", "Поцинкована ламарина", "potsinkovana"],
  ["c-metal-pvc", "c-metal", "Ламарина с PVC покритие", "s-pvc-pokritie"],
  ["c-metal-custom", "c-metal", "Заготовки по детайл", "zagotovki-po-detayl"],

  // 5. Gutters
  ["c-gutters", null, "Улуци", "ulutsi"],
  ["c-gutters-seamless", "c-gutters", "Безшевни улуци", "bezshevni-ulutsi"],
  ["c-gutters-pipes", "c-gutters", "Водосточни тръби", "vodostochni-trabi"],
  ["c-gutters-parts", "c-gutters", "Детайли за водоотвеждане", "detayli"],

  // 6. Accessories
  ["c-acc", null, "Аксесоари", "aksesoari"],
  ["c-acc-chimney", "c-acc", "Шапки за комини", "shapki-za-komini"],
  ["c-acc-fasteners", "c-acc", "Крепежни елементи", "krepezhni-elementi"],
  ["c-acc-roof", "c-acc", "Аксесоари за покрив", "aksesoari-za-pokriv"],

  // 7. Boards
  ["c-boards", null, "Плоскости", "ploskosti"],
  ["c-boards-osb", "c-boards", "OSB плоскости", "osb"],
  ["c-boards-plywood", "c-boards", "Хидрофобен шперплат", "hidrofoben-shperplat"],
  ["c-boards-soffit", "c-boards", "Фасадни платна SOFFIT", "soffit"],

  // 8. Tools
  ["c-tools", null, "Инструменти", "instrumenti"],
  ["c-tools-power", "c-tools", "Електрически инструменти", "elektricheski"],
  ["c-tools-hand", "c-tools", "Ръчни инструменти", "rachni"],
  ["c-tools-torch", "c-tools", "Газови горелки", "gazovi-gorelki"],
];

export const mockCategories: Category[] = rows.map(([id, parent_id, name, slug], i) => ({
  id,
  parent_id,
  name,
  slug,
  description: null,
  image_url: null,
  is_active: true,
  sort_order: i,
}));
