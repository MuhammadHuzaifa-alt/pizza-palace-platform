export type OrderStatus =
  | "Pending"
  | "Preparing"
  | "Out for Delivery"
  | "Delivered"
  | "Cancelled";

export type PaymentStatus =
  | "Paid"
  | "Pending"
  | "Refunded";

export interface DashboardOrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

export interface DashboardOrder {
  id: string;
  customer: string;
  phone: string;
  address: string;
  city: string;
  date: string;
  status: OrderStatus;
  payment: PaymentStatus;
  total: number;
  items: DashboardOrderItem[];
}

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  registered: string;
  orders: number;
  spending: number;
  status: "Active" | "Inactive";
}

export interface DashboardMenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  description: string;
  available: boolean;
  featured: boolean;
}

export interface DashboardCategory {
  id: string;
  name: string;
  description: string;
  image: string;
  itemCount: number;
  status: "Active" | "Inactive";
  featured: boolean;
}

export const dashboardOrders: DashboardOrder[] = [
  {
    id: "PP-1001",
    customer: "Ahmed Khan",
    phone: "+92 300 1234567",
    address: "House 24, Street 5, F-8/2",
    city: "Islamabad",
    date: "26 Nov 2026, 04:15 PM",
    status: "Pending",
    payment: "Paid",
    total: 3850,
    items: [
      {
        id: "item-1",
        name: "Pepperoni Pizza",
        quantity: 1,
        price: 2200,
      },
      {
        id: "item-2",
        name: "Garlic Bread",
        quantity: 1,
        price: 850,
      },
      {
        id: "item-3",
        name: "Coke",
        quantity: 2,
        price: 400,
      },
    ],
  },
  {
    id: "PP-1002",
    customer: "Ali Raza",
    phone: "+92 301 2345678",
    address: "Apartment 8B, Block C, Bahria Town",
    city: "Rawalpindi",
    date: "26 Nov 2026, 03:40 PM",
    status: "Preparing",
    payment: "Paid",
    total: 4250,
    items: [
      {
        id: "item-4",
        name: "Chicken Fajita Pizza",
        quantity: 1,
        price: 2400,
      },
      {
        id: "item-5",
        name: "Chicken Wings",
        quantity: 1,
        price: 1200,
      },
      {
        id: "item-6",
        name: "Pepsi",
        quantity: 2,
        price: 650,
      },
    ],
  },
  {
    id: "PP-1003",
    customer: "Hamza Malik",
    phone: "+92 302 3456789",
    address: "House 17, Street 12, G-10/3",
    city: "Islamabad",
    date: "26 Nov 2026, 02:55 PM",
    status: "Out for Delivery",
    payment: "Paid",
    total: 2950,
    items: [
      {
        id: "item-7",
        name: "Cheese Lover Pizza",
        quantity: 1,
        price: 2100,
      },
      {
        id: "item-8",
        name: "Coke",
        quantity: 2,
        price: 400,
      },
    ],
  },
  {
    id: "PP-1004",
    customer: "Usman Shah",
    phone: "+92 303 4567890",
    address: "House 42, Street 7, DHA Phase 2",
    city: "Lahore",
    date: "25 Nov 2026, 08:20 PM",
    status: "Delivered",
    payment: "Paid",
    total: 5600,
    items: [
      {
        id: "item-9",
        name: "Supreme Pizza",
        quantity: 2,
        price: 2800,
      },
      {
        id: "item-10",
        name: "Loaded Fries",
        quantity: 1,
        price: 900,
      },
      {
        id: "item-11",
        name: "Pepsi",
        quantity: 2,
        price: 950,
      },
    ],
  },
  {
    id: "PP-1005",
    customer: "Bilal Ahmed",
    phone: "+92 304 5678901",
    address: "Flat 12, Building 4, Gulberg",
    city: "Lahore",
    date: "25 Nov 2026, 06:45 PM",
    status: "Delivered",
    payment: "Paid",
    total: 3150,
    items: [
      {
        id: "item-12",
        name: "BBQ Chicken Pizza",
        quantity: 1,
        price: 2250,
      },
      {
        id: "item-13",
        name: "Garlic Bread",
        quantity: 1,
        price: 900,
      },
    ],
  },
  {
    id: "PP-1006",
    customer: "Saad Khan",
    phone: "+92 305 6789012",
    address: "House 18, Street 4, Satellite Town",
    city: "Rawalpindi",
    date: "24 Nov 2026, 09:10 PM",
    status: "Preparing",
    payment: "Paid",
    total: 4750,
    items: [
      {
        id: "item-14",
        name: "Pepperoni Pizza",
        quantity: 1,
        price: 2200,
      },
      {
        id: "item-15",
        name: "Chicken Wings",
        quantity: 1,
        price: 1200,
      },
      {
        id: "item-16",
        name: "Chocolate Cake",
        quantity: 1,
        price: 1350,
      },
    ],
  },
  {
    id: "PP-1007",
    customer: "Fahad Iqbal",
    phone: "+92 306 7890123",
    address: "House 9, Street 21, E-11",
    city: "Islamabad",
    date: "24 Nov 2026, 07:35 PM",
    status: "Cancelled",
    payment: "Refunded",
    total: 2600,
    items: [
      {
        id: "item-17",
        name: "Chicken Fajita Pizza",
        quantity: 1,
        price: 2400,
      },
    ],
  },
  {
    id: "PP-1008",
    customer: "Ahsan Ali",
    phone: "+92 307 8901234",
    address: "House 31, Street 9, I-8/1",
    city: "Islamabad",
    date: "23 Nov 2026, 05:25 PM",
    status: "Delivered",
    payment: "Paid",
    total: 3450,
    items: [
      {
        id: "item-18",
        name: "Cheese Lover Pizza",
        quantity: 1,
        price: 2100,
      },
      {
        id: "item-19",
        name: "Garlic Bread",
        quantity: 1,
        price: 850,
      },
      {
        id: "item-20",
        name: "Coke",
        quantity: 1,
        price: 500,
      },
    ],
  },
];

export const dashboardUsers: DashboardUser[] = [
  {
    id: "user-001",
    name: "Ahmed Khan",
    email: "ahmed@example.com",
    phone: "+92 300 1234567",
    registered: "12 Jan 2026",
    orders: 24,
    spending: 48250,
    status: "Active",
  },
  {
    id: "user-002",
    name: "Ali Raza",
    email: "ali@example.com",
    phone: "+92 301 2345678",
    registered: "24 Jan 2026",
    orders: 18,
    spending: 36900,
    status: "Active",
  },
  {
    id: "user-003",
    name: "Hamza Malik",
    email: "hamza@example.com",
    phone: "+92 302 3456789",
    registered: "03 Feb 2026",
    orders: 11,
    spending: 21800,
    status: "Active",
  },
  {
    id: "user-004",
    name: "Usman Shah",
    email: "usman@example.com",
    phone: "+92 303 4567890",
    registered: "16 Feb 2026",
    orders: 31,
    spending: 69750,
    status: "Active",
  },
  {
    id: "user-005",
    name: "Bilal Ahmed",
    email: "bilal@example.com",
    phone: "+92 304 5678901",
    registered: "02 Mar 2026",
    orders: 7,
    spending: 12600,
    status: "Inactive",
  },
  {
    id: "user-006",
    name: "Saad Khan",
    email: "saad@example.com",
    phone: "+92 305 6789012",
    registered: "14 Mar 2026",
    orders: 15,
    spending: 33400,
    status: "Active",
  },
  {
    id: "user-007",
    name: "Fahad Iqbal",
    email: "fahad@example.com",
    phone: "+92 306 7890123",
    registered: "22 Apr 2026",
    orders: 9,
    spending: 18450,
    status: "Active",
  },
  {
    id: "user-008",
    name: "Ahsan Ali",
    email: "ahsan@example.com",
    phone: "+92 307 8901234",
    registered: "07 May 2026",
    orders: 5,
    spending: 9250,
    status: "Inactive",
  },
];

export const dashboardMenuItems: DashboardMenuItem[] = [
  {
    id: "menu-001",
    name: "Pepperoni Pizza",
    category: "Pizza",
    price: 2200,
    image: "",
    description: "Classic pepperoni with mozzarella cheese.",
    available: true,
    featured: true,
  },
  {
    id: "menu-002",
    name: "Chicken Fajita Pizza",
    category: "Pizza",
    price: 2400,
    image: "",
    description: "Chicken fajita with peppers and onions.",
    available: true,
    featured: true,
  },
  {
    id: "menu-003",
    name: "Cheese Lover Pizza",
    category: "Pizza",
    price: 2100,
    image: "",
    description: "Rich blend of premium melted cheeses.",
    available: true,
    featured: false,
  },
  {
    id: "menu-004",
    name: "Supreme Pizza",
    category: "Pizza",
    price: 2800,
    image: "",
    description: "Loaded pizza with premium toppings.",
    available: true,
    featured: true,
  },
  {
    id: "menu-005",
    name: "BBQ Chicken Pizza",
    category: "Pizza",
    price: 2250,
    image: "",
    description: "BBQ chicken with smoky sauce.",
    available: true,
    featured: false,
  },
  {
    id: "menu-006",
    name: "Chicken Wings",
    category: "Sides",
    price: 1200,
    image: "",
    description: "Crispy chicken wings with signature sauce.",
    available: true,
    featured: false,
  },
  {
    id: "menu-007",
    name: "Garlic Bread",
    category: "Sides",
    price: 850,
    image: "",
    description: "Fresh baked garlic bread.",
    available: true,
    featured: false,
  },
  {
    id: "menu-008",
    name: "Loaded Fries",
    category: "Sides",
    price: 900,
    image: "",
    description: "Crispy fries loaded with cheese and sauce.",
    available: true,
    featured: false,
  },
  {
    id: "menu-009",
    name: "Chocolate Cake",
    category: "Desserts",
    price: 1350,
    image: "",
    description: "Rich chocolate dessert.",
    available: true,
    featured: true,
  },
  {
    id: "menu-010",
    name: "Coke",
    category: "Drinks",
    price: 400,
    image: "",
    description: "Chilled Coca-Cola.",
    available: true,
    featured: false,
  },
];

export const dashboardCategories: DashboardCategory[] = [
  {
    id: "cat-001",
    name: "Pizza",
    description: "Freshly baked signature pizzas.",
    image: "",
    itemCount: 18,
    status: "Active",
    featured: true,
  },
  {
    id: "cat-002",
    name: "Sides",
    description: "Perfect sides for every pizza.",
    image: "",
    itemCount: 12,
    status: "Active",
    featured: false,
  },
  {
    id: "cat-003",
    name: "Desserts",
    description: "Sweet treats to finish your meal.",
    image: "",
    itemCount: 8,
    status: "Active",
    featured: true,
  },
  {
    id: "cat-004",
    name: "Drinks",
    description: "Refreshing cold drinks.",
    image: "",
    itemCount: 10,
    status: "Active",
    featured: false,
  },
];