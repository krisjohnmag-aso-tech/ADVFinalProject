import { products as rawProducts } from "../data/products";

export type Product = {
  id: string;
  name: string;
  price: number;
  imageSrc: string;
  packagingOptions: ProductPackagingOption[];
  category:
    | "Prescription"
    | "OTC"
    | "Wellness"
    | "First Aid"
    | "Baby Care"
    | "Personal Care";
  description: string;
};

export type ProductPackagingOption = {
  id: string;
  label: string;
  unitCount: number;
  price: number;
};

function inferBaseUnitsFromName(name: string) {
  const m = name.match(/\((\d+)\s*(?:s|pcs?|softgels?|capsules?|tablets?|bags|sachets?)\)/i);
  if (!m) return 1;
  const n = Number(m[1]);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

function buildPackagingOptions(price: number, name: string): ProductPackagingOption[] {
  const piecePrice = Math.max(1, Math.round(price / inferBaseUnitsFromName(name)));
  const boxUnits = 10;
  const packUnits = 20;
  return [
    { id: "piece", label: "1 piece", unitCount: 1, price: piecePrice },
    { id: "box-10", label: "1 box (10 pcs)", unitCount: boxUnits, price: piecePrice * boxUnits },
    { id: "pack-20", label: "1 pack (20 pcs)", unitCount: packUnits, price: piecePrice * packUnits },
  ];
}

export const products: Product[] = (
  rawProducts as Array<{
    id: string;
    name: string;
    price: number;
    image: string;
    packagingOptions?: ProductPackagingOption[];
    category: Product["category"];
    description: string;
  }>
).map((p) => ({
  id: p.id,
  name: p.name,
  price: p.price,
  imageSrc: p.image,
  packagingOptions:
    p.packagingOptions && p.packagingOptions.length > 0
      ? p.packagingOptions
      : buildPackagingOptions(p.price, p.name),
  category: p.category,
  description: p.description,
}));

export function getProductById(id: string) {
  return products.find((p) => p.id === id) ?? null;
}

export function filterProductsByCategorySlug(slug: string) {
  const map: Record<string, Product["category"]> = {
    prescription: "Prescription",
    otc: "OTC",
    wellness: "Wellness",
    "first-aid": "First Aid",
    "baby-care": "Baby Care",
    "personal-care": "Personal Care",
  };
  const cat = map[slug];
  if (!cat) return [];
  return products.filter((p) => p.category === cat);
}
