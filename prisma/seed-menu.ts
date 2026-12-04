import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// ─── DATA ────────────────────────────────────────────────────────────────────

const BRANCH = {
  id: "branch-001",
  nameUz: "Tanaka — Chilonzor",
  nameRu: "Танака — Чиланзар",
  address: "Toshkent sh., Chilonzor tumani, Qoratosh ko'chasi 5",
  phone: "+998901234567",
  latitude: 41.2855,
  longitude: 69.2053,
  deliveryRadiusKm: 10,
  openTime: "11:00",
  closeTime: "03:00",
  isActive: true,
};

const CATEGORIES = [
  { id: "cat-classic",  nameUz: "Klassik rollar",    nameRu: "Классические роллы",  sortOrder: 1 },
  { id: "cat-special",  nameUz: "Maxsus rollar",      nameRu: "Специальные роллы",   sortOrder: 2 },
  { id: "cat-nigiri",   nameUz: "Nigiri va Sashimi",  nameRu: "Нигири и Сашими",     sortOrder: 3 },
  { id: "cat-hot",      nameUz: "Issiq taomlar",      nameRu: "Горячие блюда",       sortOrder: 4 },
  { id: "cat-drinks",   nameUz: "Ichimliklar",        nameRu: "Напитки",             sortOrder: 5 },
  { id: "cat-salads",   nameUz: "Salatlar",           nameRu: "Салаты",              sortOrder: 6 },
];

const PRODUCTS = [
  // ── Classic rolls ─────────────────────────────────────────────────────────
  {
    id: "prod-01",
    nameUz: "Philadelphia Roll",        nameRu: "Ролл Филадельфия",
    descriptionUz: "Losos, krem pishloq, avokado",
    descriptionRu: "Лосось, сливочный сыр, авокадо",
    price: 45000,  quantityPerSet: 8,  categoryId: "cat-classic",
  },
  {
    id: "prod-02",
    nameUz: "California Roll",          nameRu: "Ролл Калифорния",
    descriptionUz: "Krab aralashmasi, avokado, kunjut",
    descriptionRu: "Крабовая смесь, авокадо, кунжут",
    price: 38000,  quantityPerSet: 8,  categoryId: "cat-classic",
  },
  {
    id: "prod-03",
    nameUz: "Dragon Roll",              nameRu: "Ролл Дракон",
    descriptionUz: "Krevetka tempura, avokado, unagi sous",
    descriptionRu: "Креветка темпура, авокадо, соус унаги",
    price: 55000,  quantityPerSet: 8,  categoryId: "cat-classic",
  },
  {
    id: "prod-04",
    nameUz: "Rainbow Roll",             nameRu: "Ролл Радуга",
    descriptionUz: "Krab, guruch, turli xil baliq",
    descriptionRu: "Краб, рис, ассорти рыба",
    price: 52000,  quantityPerSet: 8,  categoryId: "cat-classic",
  },
  {
    id: "prod-05",
    nameUz: "Cucumber Roll",            nameRu: "Ролл с огурцом",
    descriptionUz: "Guruch, bodring, nori — vegeteriancha",
    descriptionRu: "Рис, огурец, нори — вегетарианский",
    price: 22000,  quantityPerSet: 8,  categoryId: "cat-classic",
  },
  {
    id: "prod-06",
    nameUz: "Losos Roll",               nameRu: "Ролл с лососем",
    descriptionUz: "Yangi losos, guruch, nori",
    descriptionRu: "Свежий лосось, рис, нори",
    price: 42000,  quantityPerSet: 8,  categoryId: "cat-classic",
  },
  // ── Special rolls ─────────────────────────────────────────────────────────
  {
    id: "prod-07",
    nameUz: "Tanaka Special",           nameRu: "Танака Спешл",
    descriptionUz: "Losos, krem pishloq, avokado, tobiko ikrasi",
    descriptionRu: "Лосось, сливочный сыр, авокадо, икра тобико",
    price: 68000,  quantityPerSet: 8,  categoryId: "cat-special",
  },
  {
    id: "prod-08",
    nameUz: "Volcano Roll",             nameRu: "Ролл Вулкан",
    descriptionUz: "Krevetka, spaysi sous, avokado, masago",
    descriptionRu: "Креветка, спайси соус, авокадо, масаго",
    price: 58000,  quantityPerSet: 8,  categoryId: "cat-special",
  },
  {
    id: "prod-09",
    nameUz: "Crispy Roll",              nameRu: "Криспи Ролл",
    descriptionUz: "Tuna, tempura, krem pishloq, achchiq sous",
    descriptionRu: "Тунец, темпура, сливочный сыр, острый соус",
    price: 52000,  quantityPerSet: 8,  categoryId: "cat-special",
  },
  {
    id: "prod-10",
    nameUz: "Spicy Tuna Roll",          nameRu: "Спайси Тунец",
    descriptionUz: "Tuna, spaysi mayonez, bodring",
    descriptionRu: "Тунец, спайси майонез, огурец",
    price: 48000,  quantityPerSet: 8,  categoryId: "cat-special",
  },
  {
    id: "prod-11",
    nameUz: "Ebi Tempura Roll",         nameRu: "Эби Темпура",
    descriptionUz: "Krevetka tempura, avokado, smetana sous",
    descriptionRu: "Креветка темпура, авокадо, сметанный соус",
    price: 55000,  quantityPerSet: 8,  categoryId: "cat-special",
  },
  {
    id: "prod-12",
    nameUz: "Unagi Roll",               nameRu: "Ролл Унаги",
    descriptionUz: "Ko'mir ustida pishirilgan yomboq, guruch",
    descriptionRu: "Угорь на гриле, рис, соус унаги",
    price: 72000,  quantityPerSet: 8,  categoryId: "cat-special",
  },
  // ── Nigiri & Sashimi ──────────────────────────────────────────────────────
  {
    id: "prod-13",
    nameUz: "Losos Nigiri",             nameRu: "Нигири с лососем",
    descriptionUz: "Yangi losos bo'lagi, guruch",
    descriptionRu: "Свежий лосось, рис",
    price: 32000,  quantityPerSet: 2,  categoryId: "cat-nigiri",
  },
  {
    id: "prod-14",
    nameUz: "Tuna Nigiri",              nameRu: "Нигири с тунцом",
    descriptionUz: "Yangi tuna bo'lagi, guruch",
    descriptionRu: "Свежий тунец, рис",
    price: 35000,  quantityPerSet: 2,  categoryId: "cat-nigiri",
  },
  {
    id: "prod-15",
    nameUz: "Losos Sashimi",            nameRu: "Сашими из лосося",
    descriptionUz: "Yangi losos, 6 ta bo'lak",
    descriptionRu: "Свежий лосось, 6 слайсов",
    price: 55000,  quantityPerSet: 6,  categoryId: "cat-nigiri",
  },
  {
    id: "prod-16",
    nameUz: "Tuna Sashimi",             nameRu: "Сашими из тунца",
    descriptionUz: "Yangi tuna, 6 ta bo'lak",
    descriptionRu: "Свежий тунец, 6 слайсов",
    price: 60000,  quantityPerSet: 6,  categoryId: "cat-nigiri",
  },
  {
    id: "prod-17",
    nameUz: "Sashimi Assorted",         nameRu: "Сашими Ассорти",
    descriptionUz: "Losos, tuna, krevetka — 9 ta bo'lak",
    descriptionRu: "Лосось, тунец, креветка — 9 слайсов",
    price: 88000,  quantityPerSet: 9,  categoryId: "cat-nigiri",
  },
  // ── Hot dishes ────────────────────────────────────────────────────────────
  {
    id: "prod-18",
    nameUz: "Miso Sho'rva",             nameRu: "Мисо суп",
    descriptionUz: "An'anaviy yapon miso sho'rvasi, tofu, wakame",
    descriptionRu: "Традиционный японский суп мисо, тофу, вакамэ",
    price: 22000,  quantityPerSet: 1,  categoryId: "cat-hot",
  },
  {
    id: "prod-19",
    nameUz: "Yaki Udon",                nameRu: "Яки Удон",
    descriptionUz: "Qovurilgan udon, sabzavotlar, teriyaki sous",
    descriptionRu: "Жареный удон, овощи, соус терияки",
    price: 42000,  quantityPerSet: 1,  categoryId: "cat-hot",
  },
  {
    id: "prod-20",
    nameUz: "Chicken Teriyaki",         nameRu: "Курица Терияки",
    descriptionUz: "Tovuq teriyaki, guruch, sabzavotlar",
    descriptionRu: "Курица терияки, рис, овощи",
    price: 48000,  quantityPerSet: 1,  categoryId: "cat-hot",
  },
  // ── Drinks ────────────────────────────────────────────────────────────────
  {
    id: "prod-21",
    nameUz: "Coca-Cola",                nameRu: "Coca-Cola",
    descriptionUz: "0.5 litr",          descriptionRu: "0.5 литра",
    price: 10000,  quantityPerSet: 1,  categoryId: "cat-drinks",
  },
  {
    id: "prod-22",
    nameUz: "Lipton Choy",              nameRu: "Чай Lipton",
    descriptionUz: "Issiq yoki sovuq, 400ml",
    descriptionRu: "Горячий или холодный, 400мл",
    price: 12000,  quantityPerSet: 1,  categoryId: "cat-drinks",
  },
  {
    id: "prod-23",
    nameUz: "Mango Shirasi",            nameRu: "Манговый сок",
    descriptionUz: "Yangi siqilgan, 300ml",
    descriptionRu: "Свежевыжатый, 300мл",
    price: 18000,  quantityPerSet: 1,  categoryId: "cat-drinks",
  },
  {
    id: "prod-24",
    nameUz: "Yashil Choy",              nameRu: "Зелёный чай",
    descriptionUz: "Yapon yashil choy, 400ml",
    descriptionRu: "Японский зелёный чай, 400мл",
    price: 10000,  quantityPerSet: 1,  categoryId: "cat-drinks",
  },
  // ── Salads ────────────────────────────────────────────────────────────────
  {
    id: "prod-25",
    nameUz: "Wakame Salat",             nameRu: "Салат Вакамэ",
    descriptionUz: "Dengiz o'ti, kunjut, ponzu sous",
    descriptionRu: "Морские водоросли, кунжут, понзу",
    price: 22000,  quantityPerSet: 1,  categoryId: "cat-salads",
  },
  {
    id: "prod-26",
    nameUz: "Edamame",                  nameRu: "Эдамаме",
    descriptionUz: "Yosh soya loviyasi, dengiz tuzi",
    descriptionRu: "Молодые соевые бобы, морская соль",
    price: 18000,  quantityPerSet: 1,  categoryId: "cat-salads",
  },
];

const PROMOTIONS = [
  {
    id: "promo-001",
    titleUz: "Yangi mijozlarga 15% chegirma!",
    titleRu: "Скидка 15% для новых клиентов!",
    descriptionUz: "Birinchi buyurtmangizga TANAKA15 promokodini kiriting",
    descriptionRu: "Введите промокод TANAKA15 на первый заказ",
    type: "PERCENT" as const,
    value: "15",
    colorTheme: "YELLOW" as const,
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "promo-002",
    titleUz: "Tezkor yetkazib berish — 30 daqiqada!",
    titleRu: "Быстрая доставка — за 30 минут!",
    descriptionUz: "Toshkent bo'ylab eng tez yetkazib berish xizmati",
    descriptionRu: "Самая быстрая доставка по Ташкенту",
    type: "INFO" as const,
    value: null,
    colorTheme: "TEAL" as const,
    isActive: true,
    sortOrder: 2,
  },
];

// ─── MAIN ────────────────────────────────────────────────────────────────────

async function main() {
  // 1. Branch
  const branch = await prisma.branch.upsert({
    where:  { id: BRANCH.id },
    update: {},
    create: BRANCH,
  });
  console.log(`✓ Branch: ${branch.nameUz}`);

  // 2. Categories
  for (const cat of CATEGORIES) {
    await prisma.category.upsert({ where: { id: cat.id }, update: {}, create: cat });
  }
  console.log(`✓ Categories: ${CATEGORIES.length}`);

  // 3. Products
  let created = 0;
  for (const product of PRODUCTS) {
    const result = await prisma.product.upsert({
      where:  { id: product.id },
      update: {},
      create: product,
    });
    if (result) created++;
  }
  console.log(`✓ Products: ${created}`);

  // 4. ProductAvailability — make every product available at the branch
  const allProducts = await prisma.product.findMany({ select: { id: true } });
  for (const p of allProducts) {
    await prisma.productAvailability.upsert({
      where:  { productId_branchId: { productId: p.id, branchId: branch.id } },
      update: {},
      create: { productId: p.id, branchId: branch.id, isAvailable: true },
    });
  }
  console.log(`✓ ProductAvailability: ${allProducts.length} entries`);

  // 5. Promotions
  for (const promo of PROMOTIONS) {
    await prisma.promotion.upsert({ where: { id: promo.id }, update: {}, create: promo });
  }
  console.log(`✓ Promotions: ${PROMOTIONS.length}`);

  // 6. Promo code
  await prisma.promoCode.upsert({
    where:  { code: "TANAKA15" },
    update: {},
    create: {
      code:           "TANAKA15",
      discountType:   "PERCENT",
      discountValue:  15,
      minOrderAmount: 50000,
      maxUses:        500,
      isActive:       true,
    },
  });
  console.log("✓ PromoCode: TANAKA15 (15% off, min 50,000 so'm)");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
