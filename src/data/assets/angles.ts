import type { Photo } from "../../domain/catalog";

export type Angle = "rear" | "front";
export type Alternate = Photo & { angle: Angle };

function frame(
  generationId: string,
  angle: Angle,
  subject: string,
  reference: NonNullable<Photo["reference"]>,
): Alternate {
  return {
    generationId,
    angle,
    subject,
    reference,
    url: `images/editorial-${generationId}-${angle}.webp`,
    page: reference.page,
    licenseUrl: reference.page,
    author: "Редакция BMW Atlas",
    license: "Редакционная визуализация",
    note: "Редакционная визуализация на основе точного официального исходного снимка.",
  };
}

export const alternatives = [
  frame("bmw-m3-g80", "rear", "BMW M3 · G80", {
    publisher: "BMW Group PressClub",
    page: "https://www.press.bmwgroup.com/global/photo/detail/P90551002/the-new-bmw-m3-sedan-05/2024",
    imageUrl:
      "https://mediapool.bmwgroup.com/cache/P9/202405/P90551002/P90551002-the-new-bmw-m3-sedan-05-2024-2250px.jpg",
    localFile: "references/images/P90551002-bmw-m3-g80.jpg",
    imageId: "P90551002",
    phase: "facelift",
    verifiedDetails: [
      "четырёхдверный кузов M3 Sedan G80",
      "задние фонари и крышка багажника",
      "шильдик M3 на правой стороне крышки багажника",
      "четыре круглых выпускных патрубка",
      "задний M-диффузор",
      "форма задних крыльев и колёсных арок",
    ],
  }),
  frame("bmw-x6-g06", "rear", "BMW X6 · G06, 2019", {
    publisher: "BMW Group PressClub",
    page: "https://www.press.bmwgroup.com/global/photo/detail/P90356685/The-new-BMW-X6-%E2%80%93-Driving-Scenes-07-2019",
    imageUrl:
      "https://mediapool.bmwgroup.com/download/edown/pressclub/publicq?actEvent=image&attachment=1&dokNo=P90356685",
    localFile: "references/images/P90356685-bmw-x6-g06.jpg",
    imageId: "P90356685",
    phase: "launch",
    verifiedDetails: [
      "серийный BMW X6 G06 в тёмном цвете и дорестайлинговом исполнении",
      "покатая купеобразная крыша Sports Activity Coupé, короткая задняя часть и интегрированный спойлер",
      "задние фонари раннего G06 с тонкими красными горизонтальными секциями",
      "широкий задний бампер, тёмный диффузор и трапециевидные выпускные патрубки",
      "пятидверный кузов с выраженными арками и задним трёхчетвертным ракурсом",
      "динамический ночной кадр в городской среде из официальной серии BMW",
    ],
  }),
  frame("bmw-x7-g07", "front", "BMW X7 · G07, 2018", {
    publisher: "BMW Group PressClub",
    page: "https://www.press.bmwgroup.com/global/photo/detail/P90326025/the-first-ever-bmw-x7-10/2018?language=en",
    imageUrl:
      "https://mediapool.bmwgroup.com/download/edown/pressclub/publicq?actEvent=image&attachment=1&dokNo=P90326025",
    localFile: "references/images/P90326025-bmw-x7-g07.jpg",
    imageId: "P90326025",
    phase: "launch",
    verifiedDetails: [
      "серийный BMW X7 G07 дорестайлингового периода в Arctic Grey",
      "высокий трёхрядный SAV-кузов с длинной крышей, рейлингами и крупной площадью остекления",
      "ранняя передняя оптика с двумя соединёнными световыми модулями по бокам решётки",
      "крупная двойная решётка с хромированной окантовкой и вертикальными планками",
      "передний бампер с горизонтальными воздухозаборниками и серебристыми нижними вставками",
      "фронтальный динамический ракурс на гравийной дороге из официальной серии BMW",
    ],
  }),
  frame("bmw-x4-m-f98-lci", "rear", "BMW X4 M Competition · F98 LCI, 2021", {
    publisher: "BMW Group PressClub",
    page: "https://www.press.bmwgroup.com/global/photo/detail/P90423940/The-new-BMW-X4-M-Competition-06-2021",
    imageUrl:
      "https://mediapool.bmwgroup.com/download/edown/pressclub/publicq?actEvent=image&attachment=1&dokNo=P90423940",
    localFile: "references/images/P90423940-bmw-x4-m-f98-lci.jpg",
    imageId: "P90423940",
    phase: "facelift",
    verifiedDetails: [
      "серийный BMW X4 M Competition F98 LCI 2021 года в цвете Sao Paulo Yellow",
      "покатая купеобразная крыша Sports Activity Coupé и короткая задняя часть кузова F98",
      "узкие задние фонари рестайлинга с тёмными горизонтальными элементами",
      "эмблемы BMW и X4 M Competition на крышке багажника",
      "чёрный M-диффузор и четыре круглых выпускных патрубка",
      "строго задний ракурс и архитектурный фон исходного официального снимка",
    ],
  }),
];
