// Photo library: free photos from Unsplash (Unsplash License — free to use, no permission needed).
// Files live in public/img/{lg,sm}/<slug>.webp (lg 1600px wide, sm 640px wide; avatars 240px square in sm only).
// Credits are listed in creditos.html (linked from the footer).

export type Niche = "casamento" | "retrato" | "marca" | "bastidor" | "avatar";
export type Photo = { slug: string; id: string; niche: Niche; author: string; alt: string };

const P = (slug: string, id: string, niche: Niche, author: string, alt: string): Photo => ({ slug, id, niche, author, alt });

export const PHOTOS: Photo[] = [
  // Casamentos e eventos
  P("cas-01", "1520854221256-17451cc331bf", "casamento", "Jeremy Wong Weddings", "Noivos de mãos dadas"),
  P("cas-02", "1532712938310-34cb3982ef74", "casamento", "Foto Pettine", "Noivo caminhando em uma colina"),
  P("cas-03", "1591604466107-ec97de577aff", "casamento", "Eugenia Pan'kiv", "Noivos lado a lado"),
  P("cas-04", "1519741497674-611481863552", "casamento", "Nathan Dumlao", "Noivos com o buquê"),
  P("cas-05", "1460978812857-470ed1c77af0", "casamento", "Hisu Lee", "Noivos em preto e branco"),
  P("cas-06", "1529634597503-139d3726fed5", "casamento", "Samantha Gades", "Mãos dos noivos"),
  P("cas-07", "1519379169146-d4b170447caa", "casamento", "Anna Vi", "Noivos no campo"),
  P("cas-08", "1606800052052-a08af7148866", "casamento", "Sandy Millar", "Aliança sobre tecido branco"),
  P("cas-09", "1583939411023-14783179e581", "casamento", "Leonardo Miranda", "Dança no gramado"),
  P("cas-10", "1595407753234-0882f1e77954", "casamento", "Victoria Priessnitz", "Noivos junto à parede de madeira"),
  P("cas-11", "1527529482837-4698179dc6ce", "casamento", "Al Elmes", "Brinde na festa"),
  P("cas-12", "1511795409834-ef04bbd61622", "casamento", "CHUTTERSNAP", "Mesa posta com flores"),
  P("cas-13", "1542764824-4cdbd6c92dbe", "casamento", "Cássio Jardim", "Noiva junto à janela"),
  P("cas-14", "1550005809-91ad75fb315f", "casamento", "Olivia Bauso", "Noiva com o buquê"),
  P("cas-15", "1714972383570-44ddc9738355", "casamento", "Wesley Tingey", "Casal na pista de dança"),
  // Retratos e ensaios
  P("ret-01", "1438761681033-6461ffad8d80", "retrato", "Christopher Campbell", "Retrato ao ar livre"),
  P("ret-02", "1506863530036-1efeddceb993", "retrato", "Rachel McDermott", "Retrato em preto e branco"),
  P("ret-03", "1615464684446-95b73066d285", "retrato", "Amin Oussar", "Retrato junto às plantas"),
  P("ret-04", "1497881807663-38b9a95b7192", "retrato", "Janko Ferlič", "Retrato sorrindo"),
  P("ret-05", "1511945863317-d60e146e9016", "retrato", "Diana Simumpande", "Retrato com luz natural"),
  P("ret-06", "1742327648139-2f81d97d6d7e", "retrato", "Micah & Sammie Chaffin", "Ensaio de casal no campo"),
  P("ret-07", "1542301456267-bf7db60bb9cd", "retrato", "Edward Cisneros", "Casal abraçado"),
  P("ret-08", "1581064795645-ab86a86f841e", "retrato", "Annika Palmari", "Casal sorrindo"),
  P("ret-09", "1558730234-d8b2281b0d00", "retrato", "Payton Tuttle", "Retrato de estúdio em preto e branco"),
  P("ret-10", "1762753674498-73ec49feafc4", "retrato", "Darion Dewhirst", "Retrato com fundo verde"),
  P("ret-11", "1634848809991-597c6ea9d9f0", "retrato", "Vlad Rudkov", "Retrato de estúdio"),
  P("ret-12", "1507126117511-e87526de90e2", "retrato", "Janko Ferlič", "Retrato masculino em preto e branco"),
  // Marcas e produtos
  P("mar-01", "1612817159576-986a0b7a4165", "marca", "Paul Cuoco", "Relógio sobre fundo escuro"),
  P("mar-02", "1782493102847-e063cdf8a314", "marca", "Yousef Samuil", "Frascos de perfume sobre tecido dourado"),
  P("mar-03", "1620987278429-ab178d6eb547", "marca", "Rodion Kutsaiev", "Pedestais sobre fundo bege"),
  P("mar-04", "1526947425960-945c6e72858f", "marca", "Deanna Alys", "Frasco de óleo na bancada"),
  P("mar-05", "1659506425360-f04a041e90df", "marca", "Arvin Mogheyse", "Óculos de sol"),
  P("mar-06", "1563379926898-05f4575a45d8", "marca", "Olayinka Babalola", "Massa com camarões"),
  P("mar-07", "1555507036-ab1f4038808a", "marca", "Mae Mu", "Croissants"),
  P("mar-08", "1496412705862-e0088f16f791", "marca", "Brooke Lark", "Tábua de frutas"),
  P("mar-09", "1777576506689-d28f3b4cb33a", "marca", "Inductgroup", "Sobremesa servida no restaurante"),
  P("mar-10", "1603189343302-e603f7add05a", "marca", "Malicki M Beser", "Editorial de moda em silhueta"),
  P("mar-11", "1662532577856-e8ee8b138a8b", "marca", "Marjan Taghipour", "Editorial de moda em vermelho"),
  P("mar-12", "1583209814683-c023dd293cc6", "marca", "Pmv Chamara", "Cosméticos rosa"),
  P("mar-13", "1600634999623-864991678406", "marca", "Sonia Roselli", "Frasco de perfume branco e dourado"),
  P("mar-14", "1515688594390-b649af70d282", "marca", "Rosa Rafael", "Pincéis sobre pó compacto"),
  // Bastidores
  P("bts-01", "1541516160071-4bb0c5af65ba", "bastidor", "Marco Xu", "Fotógrafa com a câmera"),
  P("bts-02", "1513031300226-c8fb12de9ade", "bastidor", "Ailbhe Flynn", "Fotografando com lente clara"),
  P("bts-03", "1493863641943-9b68992a8d07", "bastidor", "Jakob Owens", "Fotógrafo em ação"),
  P("bts-04", "1495707902641-75cac588d2e9", "bastidor", "Hanson Lu", "Câmera sobre a mesa"),
  // Avatares (depoimentos)
  P("ava-01", "1500648767791-00dcc994a43e", "avatar", "Jurica Koletić", "Retrato de cliente"),
  P("ava-02", "1568602471122-7832951cc4c5", "avatar", "Christian Buehner", "Retrato de cliente"),
  P("ava-03", "1522556189639-b150ed9c4330", "avatar", "Vince Fleming", "Retrato de cliente"),
  P("ava-04", "1438761681033-6461ffad8d80", "avatar", "Christopher Campbell", "Retrato de cliente"),
  P("ava-05", "1511945863317-d60e146e9016", "avatar", "Diana Simumpande", "Retrato de cliente"),
];

export const bySlug = Object.fromEntries(PHOTOS.map((p) => [p.slug, p])) as Record<string, Photo>;
export const ofNiche = (n: Niche) => PHOTOS.filter((p) => p.niche === n);
export const img = (slug: string, size: "lg" | "sm" = "lg") => `${import.meta.env.BASE_URL}img/${size}/${slug}.webp`;
