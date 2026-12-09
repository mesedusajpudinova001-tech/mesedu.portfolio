window.RESTAURANT_MENU = [
  {
    id: "food",
    name: "Из кухни GIZU",
    kind: "food",
    items: [
      {
        id: "benedict",
        name: "Бенедикт на тосте",
        description: "Тост с яйцом пашот, сёмгой, гуакамоле и творожным сыром. Подаётся с зеленью, черри и сырным соусом.",
        image: "assets/benedict.svg?v=2",
        variants: [{ label: "Порция", price: 590 }],
      },
      {
        id: "chudu",
        name: "Ассорти чуду",
        description: "Чуду с четырьмя начинками: тыквой, мясом, зеленью и творогом.",
        image: "assets/chudu.svg?v=2",
        variants: [{ label: "Ассорти", price: null }],
      },
      {
        id: "eggplant",
        name: "Салат с жареными баклажанами",
        description: "Жареные баклажаны, томаты, творожный сыр, маринованный красный лук, кунжут и кисло-сладкий соус.",
        image: "assets/eggplant.svg?v=2",
        variants: [{ label: "Порция", price: 490 }],
      },
      {
        id: "tom-yum",
        name: "Том ям",
        description: "Кисло-острый суп с креветками, сёмгой, мидиями и шампиньонами на кокосовом молоке и сливках. Подаётся с рисом и лаймом.",
        image: "assets/tom-yum.svg?v=2",
        variants: [{ label: "Порция", price: 590 }],
      },
      {
        id: "pizza",
        name: "Пицца «Гизу»",
        description: "Куриное филе, пепперони, красный лук и моцарелла с соусом для пиццы, унаги и спайси.",
        image: "assets/pizza.svg?v=2",
        variants: [{ label: "Пицца", price: 550 }],
      },
    ],
  },
  {
    id: "desserts",
    name: "Десерты",
    kind: "food",
    items: [
      {
        id: "tart",
        name: "Малиновый тарт",
        description: "Песочное тесто, сливочный крем, шоколадный ганаш и свежая малина.",
        image: "assets/tart.svg?v=2",
        variants: [{ label: "Порция", price: 350 }],
      },
    ],
  },
  {
    id: "fresh",
    name: "Напитки",
    kind: "drinks",
    items: [
      {
        id: "orange",
        name: "Апельсиновый фреш",
        description: "Свежевыжатый сок апельсина.",
        image: "assets/orange.svg?v=2",
        variants: [{ label: "Стакан", price: 350 }],
      },
      {
        id: "apple-carrot",
        name: "Яблочно-морковный фреш",
        description: "Свежевыжатый сок яблока и моркови.",
        image: "assets/apple-carrot.svg?v=2",
        variants: [{ label: "Стакан", price: 290 }],
      },
    ],
  },
];
