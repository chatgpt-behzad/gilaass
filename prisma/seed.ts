import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const categoriesData = [
  { name: "نانوایی" },
  { name: "شیرینی‌فروشی" },
  { name: "رستوران" },
  { name: "کافه" },
  { name: "سوپرمارکت" },
  { name: "میوه‌فروشی" },
  { name: "آجیل و خشکبار" },
  { name: "غیره" },
];

async function main() {
  console.log(`Start seeding ...`);

  // بخش ۱: ایجاد دسته‌بندی‌ها (کد شما، بدون تغییر)
  for (const cat of categoriesData) {
    const category = await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: {
        name: cat.name,
      },
    });
    console.log(
      `Created or found category: ${category.name} (id: ${category.id})`
    );
  }

  // --- بخش ۲: ایجاد صفحات استاتیک (کد جدید) ---
  console.log("Seeding static pages...");
  await prisma.staticPage.upsert({
    where: { slug: "terms-of-service" },
    update: {},
    create: {
      slug: "terms-of-service",
      title: "شرایط استفاده از خدمات",
      content:
        "<h1>شرایط استفاده</h1><p>لطفا این شرایط را با دقت مطالعه کنید. محتوای اولیه در اینجا قرار می‌گیرد و شما می‌توانید آن را از پنل ادمین ویرایش کنید.</p>",
    },
  });

  await prisma.staticPage.upsert({
    where: { slug: "privacy-policy" },
    update: {},
    create: {
      slug: "privacy-policy",
      title: "سیاست حفظ حریم خصوصی",
      content:
        "<h1>حریم خصوصی</h1><p>ما به حریم خصوصی شما احترام می‌گذاریم. محتوای اولیه در اینجا قرار می‌گیرد و شما می‌توانید آن را از پنل ادمین ویرایش کنید.</p>",
    },
  });
  console.log("Static pages seeded.");
  // --- پایان بخش جدید ---

  console.log(`Seeding finished.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
