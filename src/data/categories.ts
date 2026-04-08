export type CategoryDef = { slug: string; title: string; description: string };

export const CATEGORIES: CategoryDef[] = [
  {
    slug: 'news',
    title: 'Новости',
    description: 'Сводки изменений, разъяснений ведомств и сроков подачи документов.',
  },
  {
    slug: 'pensions',
    title: 'Пенсии',
    description: 'Страховые и социальные пенсии, индексация, стаж и личный кабинет застрахованного.',
  },
  {
    slug: 'benefits',
    title: 'Пособия',
    description: 'Выплаты семьям, безработным, мобилизованным и в особых жизненных ситуациях.',
  },
  {
    slug: 'reforms',
    title: 'Реформы',
    description: 'Законодательные инициативы и переходные периоды в социальной сфере.',
  },
  {
    slug: 'family',
    title: 'Семья и дети',
    description: 'Материнский капитал, единые выплаты, декрет и отцовство.',
  },
  {
    slug: 'labor',
    title: 'Труд и стаж',
    description: 'Трудовые книжки, электронный стаж, больничные и взносы.',
  },
  {
    slug: 'guides',
    title: 'Гайды',
    description: 'Пошаговые инструкции: Госуслуги, МФЦ, справки и обжалование.',
  },
];

export const CATEGORY_SLUGS = new Set(CATEGORIES.map((c) => c.slug));

export function getCategory(slug: string): CategoryDef | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}
