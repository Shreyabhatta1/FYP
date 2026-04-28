// Mock Restaurant Data
export const restaurants = [
  {
    id: "507f1f77bcf86cd799439011",
    name: "Pizza Palace",
    category: "Italian",
    rating: 4.5,
    priceRange: "500-1000",
    avgPrice: 750,
    deliveryTime: "30-40 min",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400",
    description: "Authentic Italian pizzas and pastas"
  },
  {
    id: "507f1f77bcf86cd799439012",
    name: "Burger King",
    category: "Fast Food",
    rating: 4.2,
    priceRange: "200-500",
    avgPrice: 350,
    deliveryTime: "20-30 min",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
    description: "Juicy burgers and crispy fries"
  },
  {
    id: "507f1f77bcf86cd799439013",
    name: "Sushi Express",
    category: "Japanese",
    rating: 4.8,
    priceRange: "1500-2500",
    avgPrice: 2000,
    deliveryTime: "35-45 min",
    image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400",
    description: "Fresh sushi and Japanese cuisine"
  },
  {
    id: "507f1f77bcf86cd799439014",
    name: "Taco Fiesta",
    category: "Mexican",
    rating: 4.3,
    priceRange: "500-1000",
    avgPrice: 750,
    deliveryTime: "25-35 min",
    image: "https://images.unsplash.com/photo-1565299585323-38174c3d0f27?w=400",
    description: "Spicy tacos and burritos"
  },
  {
    id: "507f1f77bcf86cd799439015",
    name: "Curry House",
    category: "Indian",
    rating: 4.6,
    priceRange: "500-1000",
    avgPrice: 750,
    deliveryTime: "30-40 min",
    image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400",
    description: "Authentic Indian curries and biryanis"
  },
  {
    id: "507f1f77bcf86cd799439016",
    name: "Noodle Bar",
    category: "Chinese",
    rating: 4.4,
    priceRange: "200-500",
    avgPrice: 350,
    deliveryTime: "20-30 min",
    image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=400",
    description: "Hot and spicy noodles"
  },
  {
    id: "507f1f77bcf86cd799439017",
    name: "Steak House",
    category: "American",
    rating: 4.7,
    priceRange: "1500-2500",
    avgPrice: 2000,
    deliveryTime: "40-50 min",
    image: "https://images.unsplash.com/photo-1546837148-6285d2c4e0cd?w=400",
    description: "Premium steaks and grilled meats"
  },
  {
    id: "507f1f77bcf86cd799439018",
    name: "Vegan Delight",
    category: "Vegetarian",
    rating: 4.5,
    priceRange: "500-1000",
    avgPrice: 750,
    deliveryTime: "25-35 min",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400",
    description: "Healthy plant-based meals"
  }
];

// Mock Menu Data
export const menuData = {
  "507f1f77bcf86cd799439011": [
    {
      id: 101,
      name: "Margherita Pizza",
      description: "Classic pizza with tomato, mozzarella, and basil",
      price: 750,
      image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=300",
      available: true
    },
    {
      id: 102,
      name: "Pepperoni Pizza",
      description: "Pizza topped with pepperoni and cheese",
      price: 850,
      image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=300",
      available: true
    },
    {
      id: 103,
      name: "Chicken Alfredo Pasta",
      description: "Creamy pasta with grilled chicken",
      price: 950,
      image: "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=300",
      available: true
    },
    {
      id: 104,
      name: "Garlic Bread",
      description: "Fresh baked bread with garlic butter",
      price: 350,
      image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300",
      available: false
    }
  ],
  "507f1f77bcf86cd799439012": [
    {
      id: 201,
      name: "Classic Burger",
      description: "Beef patty with lettuce, tomato, and special sauce",
      price: 450,
      image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300",
      available: true
    },
    {
      id: 202,
      name: "Cheese Burger",
      description: "Classic burger with melted cheese",
      price: 500,
      image: "https://images.unsplash.com/photo-1550547660-d9450f8590e9?w=300",
      available: true
    },
    {
      id: 203,
      name: "French Fries",
      description: "Crispy golden fries",
      price: 250,
      image: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=300",
      available: true
    },
    {
      id: 204,
      name: "Chicken Nuggets",
      description: "6 pieces of crispy chicken nuggets",
      price: 300,
      image: "https://images.unsplash.com/photo-1606755962773-d324e166a853?w=300",
      available: true
    }
  ],
  "507f1f77bcf86cd799439013": [
    {
      id: 301,
      name: "Salmon Sushi Roll",
      description: "Fresh salmon with rice and nori",
      price: 1800,
      image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=300",
      available: true
    },
    {
      id: 302,
      name: "Tuna Sashimi",
      description: "Fresh tuna slices",
      price: 2200,
      image: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=300",
      available: true
    },
    {
      id: 303,
      name: "Chicken Teriyaki",
      description: "Grilled chicken with teriyaki sauce",
      price: 950,
      image: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=300",
      available: true
    }
  ],
  "507f1f77bcf86cd799439014": [
    {
      id: 401,
      name: "Beef Tacos",
      description: "3 soft tacos with seasoned beef",
      price: 650,
      image: "https://images.unsplash.com/photo-1565299585323-38174c3d0f27?w=300",
      available: true
    },
    {
      id: 402,
      name: "Chicken Burrito",
      description: "Large burrito with chicken and beans",
      price: 750,
      image: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=300",
      available: true
    },
    {
      id: 403,
      name: "Nachos",
      description: "Crispy nachos with cheese and jalapeños",
      price: 450,
      image: "https://images.unsplash.com/photo-1513456852971-30c0b8199d4d?w=300",
      available: true
    }
  ],
  "507f1f77bcf86cd799439015": [
    {
      id: 501,
      name: "Butter Chicken",
      description: "Creamy tomato-based curry with tender chicken",
      price: 850,
      image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=300",
      available: true
    },
    {
      id: 502,
      name: "Chicken Biryani",
      description: "Fragrant rice with spiced chicken",
      price: 950,
      image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=300",
      available: true
    },
    {
      id: 503,
      name: "Naan Bread",
      description: "Fresh baked Indian flatbread",
      price: 200,
      image: "https://images.unsplash.com/photo-1601050690597-df0568f70946?w=300",
      available: true
    }
  ],
  "507f1f77bcf86cd799439016": [
    {
      id: 601,
      name: "Chicken Chow Mein",
      description: "Stir-fried noodles with chicken and vegetables",
      price: 750,
      image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=300",
      available: true
    },
    {
      id: 602,
      name: "Sweet and Sour Chicken",
      description: "Crispy chicken with sweet and sour sauce",
      price: 850,
      image: "https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=300",
      available: true
    },
    {
      id: 603,
      name: "Spring Rolls",
      description: "4 crispy vegetable spring rolls",
      price: 300,
      image: "https://images.unsplash.com/photo-1615367423057-4b46c49dc0fc?w=300",
      available: true
    }
  ],
  "507f1f77bcf86cd799439017": [
    {
      id: 701,
      name: "Ribeye Steak",
      description: "12oz premium ribeye with sides",
      price: 3000,
      image: "https://images.unsplash.com/photo-1546837148-6285d2c4e0cd?w=300",
      available: true
    },
    {
      id: 702,
      name: "Grilled Salmon",
      description: "Fresh salmon with lemon butter",
      price: 2200,
      image: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=300",
      available: true
    },
    {
      id: 703,
      name: "Caesar Salad",
      description: "Fresh romaine with caesar dressing",
      price: 600,
      image: "https://images.unsplash.com/photo-1546793665-c74683f339c1?w=300",
      available: true
    }
  ],
  "507f1f77bcf86cd799439018": [
    {
      id: 801,
      name: "Vegan Buddha Bowl",
      description: "Quinoa, vegetables, and tahini dressing",
      price: 750,
      image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=300",
      available: true
    },
    {
      id: 802,
      name: "Vegan Burger",
      description: "Plant-based patty with all the fixings",
      price: 650,
      image: "https://images.unsplash.com/photo-1525059696034-4967a7290027?w=300",
      available: true
    },
    {
      id: 803,
      name: "Green Smoothie",
      description: "Kale, spinach, banana, and apple",
      price: 300,
      image: "https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=300",
      available: true
    }
  ]
};

