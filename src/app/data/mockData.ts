export type UserRole =
  | 'super_admin' | 'system_developer' | 'owner' | 'manager'
  | 'receptionist' | 'cashier' | 'accountant' | 'stock_manager'
  | 'waiter' | 'cook' | 'bartender' | 'cleaner' | 'laundry_staff'
  | 'security' | 'dj' | 'gym_trainer' | 'masseuse' | 'swimming_guide'
  | 'tour_guide' | 'supermarket_seller' | 'room_service' | 'client';

export type RoomStatus = 'vacant' | 'reserved' | 'occupied' | 'cleaning' | 'maintenance' | 'out_of_service';
export type RoomType = 'standard' | 'deluxe' | 'executive' | 'vip' | 'family' | 'suite' | 'presidential';
export type OrderStatus = 'pending' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
export type PaymentMethod = 'cash' | 'card' | 'mobile_money' | 'bank_transfer' | 'wallet' | 'credit';
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'refunded' | 'cancelled';
export type BookingStatus = 'pending' | 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';

export interface Hotel {
  id: string;
  name: string;
  address: string;
  city: string;
  country: string;
  phone: string;
  email: string;
  branches: Branch[];
}

export interface Branch {
  id: string;
  hotel_id: string;
  name: string;
  address: string;
  phone: string;
  manager: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  avatar?: string;
  hotel_id: string;
  branch_id: string;
  phone: string;
  status: 'active' | 'inactive';
  created_at: string;
  last_login?: string;
}

export interface Room {
  id: string;
  number: string;
  type: RoomType;
  floor: number;
  status: RoomStatus;
  price: number;
  capacity: number;
  amenities: string[];
  current_guest?: string;
  check_in?: string;
  check_out?: string;
  description: string;
  image?: string;
}

export interface Guest {
  id: string;
  name: string;
  email: string;
  phone: string;
  id_type: 'passport' | 'national_id' | 'driving_license';
  id_number: string;
  nationality: string;
  type: 'in_client' | 'out_client';
  vip: boolean;
  created_at: string;
}

export interface Booking {
  id: string;
  guest_id: string;
  guest_name: string;
  room_id: string;
  room_number: string;
  check_in: string;
  check_out: string;
  nights: number;
  amount: number;
  status: BookingStatus;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod;
  created_by: string;
  created_at: string;
  notes?: string;
}

export interface Table {
  id: string;
  number: string;
  capacity: number;
  status: 'available' | 'reserved' | 'occupied';
  section: 'indoor' | 'outdoor' | 'vip';
}

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  notes?: string;
}

export interface Order {
  id: string;
  type: 'food' | 'drink' | 'room_service';
  table_id?: string;
  table_number?: string;
  room_id?: string;
  room_number?: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  waiter_id: string;
  waiter_name: string;
  created_at: string;
  updated_at: string;
  notes?: string;
}

export interface RecreationSession {
  id: string;
  type: 'gym' | 'swimming' | 'playground' | 'arcade' | 'massage';
  guest_name: string;
  guest_id: string;
  staff_id?: string;
  staff_name?: string;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  amount: number;
  status: 'active' | 'expired' | 'cancelled';
  payment_status: PaymentStatus;
}

export interface ConferenceHall {
  id: string;
  name: string;
  capacity: number;
  price_per_hour: number;
  price_per_day: number;
  equipment: string[];
  status: 'vacant' | 'booked' | 'occupied';
  image?: string;
}

export interface ConferenceBooking {
  id: string;
  hall_id: string;
  hall_name: string;
  organizer: string;
  event_name: string;
  start_datetime: string;
  end_datetime: string;
  participants: number;
  booking_type: 'full_hall' | 'individual_ticket';
  amount: number;
  status: BookingStatus;
  payment_status: PaymentStatus;
}

export interface StadiumVenue {
  id: string;
  name: string;
  capacity: number;
  price_per_event: number;
  features: string[];
  status: 'vacant' | 'booked' | 'event_ongoing';
}

export interface LaundryItem {
  id: string;
  room_id: string;
  room_number: string;
  guest_name: string;
  items: { name: string; quantity: number }[];
  received_at: string;
  status: 'received' | 'washing' | 'drying' | 'ironing' | 'completed' | 'delivered';
  expected_at: string;
  completed_at?: string;
  amount: number;
}

export interface TourPackage {
  id: string;
  name: string;
  destinations: string[];
  duration_days: number;
  price_per_person: number;
  transport_type: string;
  includes: string[];
  guide_id?: string;
  guide_name?: string;
  max_participants: number;
  image?: string;
}

export interface TourBooking {
  id: string;
  package_id: string;
  package_name: string;
  guests: { name: string; id_number: string }[];
  departure_date: string;
  return_date: string;
  total_participants: number;
  amount: number;
  status: 'planned' | 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  payment_status: PaymentStatus;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: 'food' | 'drinks' | 'cleaning' | 'room_supplies' | 'office' | 'laundry' | 'equipment' | 'other';
  unit: string;
  quantity: number;
  min_quantity: number;
  unit_price: number;
  supplier: string;
  department: string;
  last_restocked: string;
}

export interface SupermarketProduct {
  id: string;
  barcode: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  unit: string;
  image?: string;
}

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  category: string;
  description: string;
  amount: number;
  currency: string;
  payment_method: PaymentMethod;
  reference: string;
  created_by: string;
  created_at: string;
  department?: string;
}

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  link?: string;
}

// ===== SEED DATA =====

export const HOTELS: Hotel[] = [
  {
    id: 'hotel-1',
    name: 'Nguzo Camp Hotel & Resort',
    address: 'Plot 1, Ocean Road',
    city: 'Dar es Salaam',
    country: 'Tanzania',
    phone: '+255 22 123 4567',
    email: 'info@nguzolodge.co.tz',
    branches: [
      { id: 'branch-1', hotel_id: 'hotel-1', name: 'Main Branch - Dar es Salaam', address: 'Plot 1, Ocean Road', phone: '+255 22 123 4567', manager: 'James Kamau' },
      { id: 'branch-2', hotel_id: 'hotel-1', name: 'Zanzibar Branch', address: 'Stone Town, Zanzibar', phone: '+255 24 223 4567', manager: 'Fatuma Ali' },
    ],
  },
  {
    id: 'hotel-2',
    name: 'Nguzo Camp Nairobi',
    address: 'Upper Hill, Nairobi',
    city: 'Nairobi',
    country: 'Kenya',
    phone: '+254 20 123 4567',
    email: 'info@nguzolodge.co.ke',
    branches: [
      { id: 'branch-3', hotel_id: 'hotel-2', name: 'Nairobi Main', address: 'Upper Hill, Nairobi', phone: '+254 20 123 4567', manager: 'David Njoroge' },
    ],
  },
];

export const DEMO_USERS: User[] = [
  { id: 'u1', name: 'Super Admin', email: 'superadmin@nguzolodge.com', password: 'admin123', role: 'super_admin', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000001', status: 'active', created_at: '2020-01-01' },
  { id: 'u2', name: 'James Kamau', email: 'manager@nguzolodge.com', password: 'manager123', role: 'manager', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000002', status: 'active', created_at: '2020-03-15' },
  { id: 'u3', name: 'Amina Hassan', email: 'reception@nguzolodge.com', password: 'reception123', role: 'receptionist', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000003', status: 'active', created_at: '2021-06-01' },
  { id: 'u4', name: 'Peter Mwangi', email: 'cashier@nguzolodge.com', password: 'cashier123', role: 'cashier', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000004', status: 'active', created_at: '2021-08-15' },
  { id: 'u5', name: 'Grace Odinga', email: 'waiter@nguzolodge.com', password: 'waiter123', role: 'waiter', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000005', status: 'active', created_at: '2022-01-20' },
  { id: 'u6', name: 'Chef Ahmed', email: 'cook@nguzolodge.com', password: 'cook123', role: 'cook', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000006', status: 'active', created_at: '2021-11-05' },
  { id: 'u7', name: 'Maria Santos', email: 'bar@nguzolodge.com', password: 'bar123', role: 'bartender', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000007', status: 'active', created_at: '2022-03-10' },
  { id: 'u8', name: 'David Njoroge', email: 'accountant@nguzolodge.com', password: 'account123', role: 'accountant', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000008', status: 'active', created_at: '2021-01-01' },
  { id: 'u9', name: 'Sarah Wanjiku', email: 'stock@nguzolodge.com', password: 'stock123', role: 'stock_manager', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000009', status: 'active', created_at: '2021-04-20' },
  { id: 'u10', name: 'John Osei', email: 'tour@nguzolodge.com', password: 'tour123', role: 'tour_guide', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000010', status: 'active', created_at: '2022-06-15' },
  { id: 'u11', name: 'Fatuma Ali', email: 'seller@nguzolodge.com', password: 'seller123', role: 'supermarket_seller', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000011', status: 'active', created_at: '2022-08-01' },
  { id: 'u12', name: 'Client Demo', email: 'client@example.com', password: 'client123', role: 'client', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000012', status: 'active', created_at: '2023-01-10' },
];

export const ROOMS: Room[] = [
  { id: 'r1', number: '101', type: 'standard', floor: 1, status: 'occupied', price: 85, capacity: 2, amenities: ['WiFi', 'TV', 'AC', 'Mini Bar'], current_guest: 'John Smith', check_in: '2026-06-10', check_out: '2026-06-14', description: 'Comfortable standard room with garden view', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop' },
  { id: 'r2', number: '102', type: 'standard', floor: 1, status: 'vacant', price: 85, capacity: 2, amenities: ['WiFi', 'TV', 'AC'], description: 'Comfortable standard room', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop' },
  { id: 'r3', number: '201', type: 'deluxe', floor: 2, status: 'reserved', price: 150, capacity: 2, amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Bathtub', 'Sea View'], current_guest: 'Maria Johnson', check_in: '2026-06-12', check_out: '2026-06-16', description: 'Deluxe room with sea view', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop' },
  { id: 'r4', number: '202', type: 'deluxe', floor: 2, status: 'occupied', price: 150, capacity: 2, amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Bathtub'], current_guest: 'Robert Chen', check_in: '2026-06-09', check_out: '2026-06-15', description: 'Elegant deluxe room', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop' },
  { id: 'r5', number: '301', type: 'executive', floor: 3, status: 'cleaning', price: 250, capacity: 2, amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Jacuzzi', 'City View', 'Lounge Access'], description: 'Executive room with city panorama', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop' },
  { id: 'r6', number: '401', type: 'suite', floor: 4, status: 'occupied', price: 450, capacity: 3, amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Jacuzzi', 'Living Room', 'Kitchen', 'Butler Service'], current_guest: 'Ambassador Williams', check_in: '2026-06-08', check_out: '2026-06-18', description: 'Luxurious suite with private terrace', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop' },
  { id: 'r7', number: '501', type: 'presidential', floor: 5, status: 'vacant', price: 1200, capacity: 4, amenities: ['WiFi', 'TV', 'AC', 'Full Kitchen', 'Private Pool', 'Butler 24/7', 'Dining Room', 'Office'], description: 'The pinnacle of luxury — Presidential Suite', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop' },
  { id: 'r8', number: '203', type: 'family', floor: 2, status: 'occupied', price: 200, capacity: 4, amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Bunk Beds', 'Play Corner'], current_guest: 'Osei Family', check_in: '2026-06-11', check_out: '2026-06-14', description: 'Spacious family room', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop' },
  { id: 'r9', number: '103', type: 'standard', floor: 1, status: 'maintenance', price: 85, capacity: 2, amenities: ['WiFi', 'TV', 'AC'], description: 'Standard room under maintenance', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop' },
  { id: 'r10', number: '302', type: 'vip', floor: 3, status: 'occupied', price: 380, capacity: 2, amenities: ['WiFi', 'TV', 'AC', 'Mini Bar', 'Private Pool Access', 'Concierge', 'Champagne Welcome'], current_guest: 'Dr. Nkrumah', check_in: '2026-06-10', check_out: '2026-06-20', description: 'VIP room with exclusive privileges', image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400&h=300&fit=crop' },
];

export const TABLES: Table[] = [
  { id: 't1', number: '1', capacity: 2, status: 'occupied', section: 'indoor' },
  { id: 't2', number: '2', capacity: 4, status: 'available', section: 'indoor' },
  { id: 't3', number: '3', capacity: 6, status: 'occupied', section: 'indoor' },
  { id: 't4', number: '4', capacity: 2, status: 'reserved', section: 'outdoor' },
  { id: 't5', number: '5', capacity: 8, status: 'available', section: 'outdoor' },
  { id: 't6', number: 'V1', capacity: 4, status: 'occupied', section: 'vip' },
  { id: 't7', number: 'V2', capacity: 6, status: 'available', section: 'vip' },
  { id: 't8', number: '6', capacity: 4, status: 'available', section: 'indoor' },
  { id: 't9', number: '7', capacity: 2, status: 'occupied', section: 'outdoor' },
  { id: 't10', number: '8', capacity: 10, status: 'available', section: 'indoor' },
];

export const ORDERS: Order[] = [
  {
    id: 'ord-1', type: 'food', table_id: 't1', table_number: '1',
    items: [
      { id: 'oi1', name: 'Grilled Tilapia', quantity: 2, price: 18, notes: 'Extra sauce' },
      { id: 'oi2', name: 'Ugali & Sukuma Wiki', quantity: 2, price: 8 },
    ],
    total: 52, status: 'preparing', waiter_id: 'u5', waiter_name: 'Grace Odinga',
    created_at: '2026-06-11T10:23:00', updated_at: '2026-06-11T10:25:00',
  },
  {
    id: 'ord-2', type: 'drink', table_id: 't3', table_number: '3',
    items: [
      { id: 'oi3', name: 'Tusker Lager', quantity: 3, price: 4 },
      { id: 'oi4', name: 'Fresh Mango Juice', quantity: 1, price: 5 },
    ],
    total: 17, status: 'ready', waiter_id: 'u5', waiter_name: 'Grace Odinga',
    created_at: '2026-06-11T10:15:00', updated_at: '2026-06-11T10:30:00',
  },
  {
    id: 'ord-3', type: 'food', table_id: 't6', table_number: 'V1',
    items: [
      { id: 'oi5', name: 'Lobster Thermidor', quantity: 2, price: 65, notes: 'Medium rare' },
      { id: 'oi6', name: 'Caesar Salad', quantity: 1, price: 12 },
      { id: 'oi7', name: 'Garlic Bread', quantity: 2, price: 6 },
    ],
    total: 154, status: 'pending', waiter_id: 'u5', waiter_name: 'Grace Odinga',
    created_at: '2026-06-11T10:45:00', updated_at: '2026-06-11T10:45:00',
  },
  {
    id: 'ord-4', type: 'room_service', room_id: 'r4', room_number: '202',
    items: [
      { id: 'oi8', name: 'Club Sandwich', quantity: 1, price: 14 },
      { id: 'oi9', name: 'Mineral Water', quantity: 2, price: 3 },
    ],
    total: 20, status: 'delivered', waiter_id: 'u5', waiter_name: 'Grace Odinga',
    created_at: '2026-06-11T09:00:00', updated_at: '2026-06-11T09:30:00',
  },
];

export const MENU_ITEMS = {
  food: [
    { id: 'm1', name: 'Grilled Tilapia', description: 'Fresh lake tilapia with lemon herb sauce', price: 18, category: 'Main Course', available: true },
    { id: 'm2', name: 'Lobster Thermidor', description: 'Classic French preparation with cognac cream sauce', price: 65, category: 'Seafood', available: true },
    { id: 'm3', name: 'Beef Tenderloin', description: '300g prime cut with truffle jus and seasonal vegetables', price: 55, category: 'Main Course', available: true },
    { id: 'm4', name: 'Ugali & Nyama Choma', description: 'Traditional Kenyan roasted meat with ugali', price: 22, category: 'Local Cuisine', available: true },
    { id: 'm5', name: 'Caesar Salad', description: 'Romaine, parmesan, croutons, house dressing', price: 12, category: 'Starters', available: true },
    { id: 'm6', name: 'Mushroom Risotto', description: 'Arborio rice with wild mushrooms and parmesan', price: 24, category: 'Main Course', available: true },
    { id: 'm7', name: 'Club Sandwich', description: 'Triple-decker with chicken, bacon, egg and chips', price: 14, category: 'Light Bites', available: true },
    { id: 'm8', name: 'Chocolate Fondant', description: 'Warm chocolate cake with vanilla ice cream', price: 9, category: 'Desserts', available: true },
    { id: 'm9', name: 'Chicken Biryani', description: 'Aromatic basmati rice with tender chicken', price: 20, category: 'Main Course', available: true },
    { id: 'm10', name: 'Garlic Bread', description: 'Toasted sourdough with herb butter', price: 6, category: 'Starters', available: true },
  ],
  drinks: [
    { id: 'd1', name: 'Tusker Lager', description: 'Kenyan premium lager 500ml', price: 4, category: 'Beer', available: true },
    { id: 'd2', name: 'Kilimanjaro Premium', description: 'Tanzanian premium lager 500ml', price: 4.5, category: 'Beer', available: true },
    { id: 'd3', name: 'Jack Daniels (50ml)', description: 'Tennessee whiskey', price: 12, category: 'Spirits', available: true },
    { id: 'd4', name: 'Moët & Chandon (Glass)', description: 'French champagne by the glass', price: 25, category: 'Champagne', available: true },
    { id: 'd5', name: 'Mango Fresh Juice', description: 'Freshly squeezed mango juice', price: 5, category: 'Juices', available: true },
    { id: 'd6', name: 'Passion Fruit Juice', description: 'Fresh passion fruit juice', price: 5, category: 'Juices', available: true },
    { id: 'd7', name: 'Amarula Cream', description: 'South African cream liqueur 50ml', price: 10, category: 'Spirits', available: true },
    { id: 'd8', name: 'Mineral Water (500ml)', description: 'Kilimanjaro spring water', price: 2, category: 'Non-Alcoholic', available: true },
    { id: 'd9', name: 'Espresso', description: 'Double shot Italian espresso', price: 4, category: 'Coffee', available: true },
    { id: 'd10', name: 'Tropical Mocktail', description: 'Pineapple, coconut, lime blend', price: 7, category: 'Mocktails', available: true },
  ],
};

export const RECREATION_SESSIONS: RecreationSession[] = [
  { id: 'rec-1', type: 'gym', guest_name: 'John Smith', guest_id: 'g1', staff_id: 'u5', staff_name: 'Trainer Mike', start_time: '2026-06-11T08:00:00', end_time: '2026-06-11T09:30:00', duration_minutes: 90, amount: 25, status: 'expired', payment_status: 'paid' },
  { id: 'rec-2', type: 'swimming', guest_name: 'Robert Chen', guest_id: 'g2', staff_id: 'u5', staff_name: 'Ali (Swimming Guide)', start_time: '2026-06-11T10:00:00', end_time: '2026-06-11T12:00:00', duration_minutes: 120, amount: 30, status: 'active', payment_status: 'paid' },
  { id: 'rec-3', type: 'massage', guest_name: 'Ambassador Williams', guest_id: 'g3', staff_id: 'u5', staff_name: 'Sophia (Masseuse)', start_time: '2026-06-11T11:00:00', end_time: '2026-06-11T12:30:00', duration_minutes: 90, amount: 80, status: 'active', payment_status: 'paid' },
  { id: 'rec-4', type: 'arcade', guest_name: 'Osei Kids', guest_id: 'g4', start_time: '2026-06-11T09:00:00', end_time: '2026-06-11T11:00:00', duration_minutes: 120, amount: 20, status: 'expired', payment_status: 'paid' },
  { id: 'rec-5', type: 'gym', guest_name: 'Dr. Nkrumah', guest_id: 'g5', staff_id: 'u5', staff_name: 'Trainer Mike', start_time: '2026-06-11T14:00:00', end_time: '2026-06-11T15:30:00', duration_minutes: 90, amount: 25, status: 'active', payment_status: 'paid' },
];

export const CONFERENCE_HALLS: ConferenceHall[] = [
  { id: 'ch1', name: 'Diamond Hall', capacity: 300, price_per_hour: 200, price_per_day: 1200, equipment: ['Projector', 'Sound System', 'Stage', 'Microphones x10', 'LED Screen'], status: 'occupied', image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=400&h=300&fit=crop' },
  { id: 'ch2', name: 'Sapphire Room', capacity: 100, price_per_hour: 100, price_per_day: 600, equipment: ['Projector', 'Sound System', 'Whiteboard', 'Video Conferencing'], status: 'vacant', image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=400&h=300&fit=crop' },
  { id: 'ch3', name: 'Pearl Boardroom', capacity: 20, price_per_hour: 60, price_per_day: 350, equipment: ['Smart TV', 'Video Conferencing', 'Whiteboard', 'Coffee Machine'], status: 'booked', image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=400&h=300&fit=crop' },
  { id: 'ch4', name: 'Ruby Auditorium', capacity: 500, price_per_hour: 350, price_per_day: 2000, equipment: ['Dual Projectors', 'Professional Sound', 'Stage Lighting', 'Live Stream Setup'], status: 'vacant', image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=400&h=300&fit=crop' },
];

export const STADIUM_VENUES: StadiumVenue[] = [
  { id: 'sv1', name: 'Grand Arena', capacity: 10000, price_per_event: 5000, features: ['Floodlights', 'VIP Boxes', 'Press Room', 'Dressing Rooms', 'Scoreboard'], status: 'vacant' },
  { id: 'sv2', name: 'Indoor Sports Hall', capacity: 2000, price_per_event: 1500, features: ['Basketball Court', 'Volleyball Court', 'Sound System', 'Changing Rooms'], status: 'event_ongoing' },
];

export const LAUNDRY_ITEMS: LaundryItem[] = [
  { id: 'l1', room_id: 'r1', room_number: '101', guest_name: 'John Smith', items: [{ name: 'Shirts', quantity: 3 }, { name: 'Trousers', quantity: 2 }], received_at: '2026-06-11T07:00:00', status: 'completed', expected_at: '2026-06-11T18:00:00', completed_at: '2026-06-11T15:00:00', amount: 15 },
  { id: 'l2', room_id: 'r4', room_number: '202', guest_name: 'Robert Chen', items: [{ name: 'Suits', quantity: 2 }, { name: 'Dress Shirts', quantity: 4 }], received_at: '2026-06-11T08:00:00', status: 'ironing', expected_at: '2026-06-11T20:00:00', amount: 35 },
  { id: 'l3', room_id: 'r6', room_number: '401', guest_name: 'Ambassador Williams', items: [{ name: 'Shirts', quantity: 5 }, { name: 'Suits', quantity: 3 }, { name: 'Ties', quantity: 4 }], received_at: '2026-06-11T09:00:00', status: 'washing', expected_at: '2026-06-12T09:00:00', amount: 65 },
  { id: 'l4', room_id: 'r8', room_number: '203', guest_name: 'Osei Family', items: [{ name: 'Kids Clothes', quantity: 6 }, { name: 'Dresses', quantity: 2 }], received_at: '2026-06-11T10:00:00', status: 'received', expected_at: '2026-06-11T22:00:00', amount: 25 },
];

export const TOUR_PACKAGES: TourPackage[] = [
  { id: 'tp1', name: 'Serengeti Safari 3 Days', destinations: ['Serengeti National Park', 'Ngorongoro Crater'], duration_days: 3, price_per_person: 450, transport_type: 'Land Cruiser', includes: ['Meals', 'Accommodation', 'Park Fees', 'Guide'], guide_id: 'u10', guide_name: 'John Osei', max_participants: 8, image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=300&fit=crop' },
  { id: 'tp2', name: 'Zanzibar Island Tour 2 Days', destinations: ['Stone Town', 'Spice Farms', 'Prison Island', 'Jozani Forest'], duration_days: 2, price_per_person: 280, transport_type: 'Speedboat + Bus', includes: ['Meals', 'Ferry', 'Guide', 'Snorkeling Gear'], guide_id: 'u10', guide_name: 'John Osei', max_participants: 12, image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=300&fit=crop' },
  { id: 'tp3', name: 'Kilimanjaro Day Hike', destinations: ['Kilimanjaro Foothills', 'Chala Crater Lake'], duration_days: 1, price_per_person: 150, transport_type: 'Minibus', includes: ['Lunch', 'Guide', 'Equipment', 'Insurance'], guide_id: 'u10', guide_name: 'John Osei', max_participants: 15, image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=400&h=300&fit=crop' },
];

export const TOUR_BOOKINGS: TourBooking[] = [
  { id: 'tb1', package_id: 'tp1', package_name: 'Serengeti Safari 3 Days', guests: [{ name: 'Robert Chen', id_number: 'P123456' }, { name: 'Lisa Chen', id_number: 'P123457' }], departure_date: '2026-06-13', return_date: '2026-06-15', total_participants: 2, amount: 900, status: 'scheduled', payment_status: 'paid' },
  { id: 'tb2', package_id: 'tp2', package_name: 'Zanzibar Island Tour 2 Days', guests: [{ name: 'Ambassador Williams', id_number: 'DP789012' }], departure_date: '2026-06-16', return_date: '2026-06-17', total_participants: 1, amount: 280, status: 'planned', payment_status: 'partial' },
];

export const INVENTORY: InventoryItem[] = [
  { id: 'inv1', name: 'Basmati Rice (50kg)', category: 'food', unit: 'Bag', quantity: 25, min_quantity: 10, unit_price: 35, supplier: 'Azam Mills', department: 'Kitchen', last_restocked: '2026-06-05' },
  { id: 'inv2', name: 'Cooking Oil (20L)', category: 'food', unit: 'Jerrycan', quantity: 12, min_quantity: 5, unit_price: 28, supplier: 'Azam Mills', department: 'Kitchen', last_restocked: '2026-06-08' },
  { id: 'inv3', name: 'Tusker Lager (24-pack)', category: 'drinks', unit: 'Crate', quantity: 40, min_quantity: 15, unit_price: 48, supplier: 'EABL', department: 'Bar', last_restocked: '2026-06-10' },
  { id: 'inv4', name: 'Laundry Detergent (5kg)', category: 'laundry', unit: 'Drum', quantity: 8, min_quantity: 3, unit_price: 22, supplier: 'Unilever', department: 'Laundry', last_restocked: '2026-06-01' },
  { id: 'inv5', name: 'Toilet Paper (100-pack)', category: 'room_supplies', unit: 'Box', quantity: 30, min_quantity: 20, unit_price: 15, supplier: 'Kraf Paper', department: 'Housekeeping', last_restocked: '2026-06-09' },
  { id: 'inv6', name: 'Mineral Water (24x500ml)', category: 'drinks', unit: 'Case', quantity: 60, min_quantity: 30, unit_price: 12, supplier: 'Kilimanjaro Water', department: 'Bar/Rooms', last_restocked: '2026-06-10' },
  { id: 'inv7', name: 'Bed Linen Set', category: 'room_supplies', unit: 'Set', quantity: 50, min_quantity: 20, unit_price: 45, supplier: 'TextilePro', department: 'Housekeeping', last_restocked: '2026-05-20' },
  { id: 'inv8', name: 'Cleaning Disinfectant (5L)', category: 'cleaning', unit: 'Bottle', quantity: 20, min_quantity: 8, unit_price: 18, supplier: 'Dettol Pro', department: 'Housekeeping', last_restocked: '2026-06-07' },
  { id: 'inv9', name: 'Coffee Beans (1kg)', category: 'food', unit: 'Pack', quantity: 15, min_quantity: 5, unit_price: 12, supplier: 'Africafe', department: 'Restaurant/Bar', last_restocked: '2026-06-08' },
  { id: 'inv10', name: 'Printer Paper (A4, 500 sheets)', category: 'office', unit: 'Ream', quantity: 3, min_quantity: 5, unit_price: 8, supplier: 'OfficeKing', department: 'Admin', last_restocked: '2026-05-30' },
];

export const SUPERMARKET_PRODUCTS: SupermarketProduct[] = [
  { id: 'sp1', barcode: '501234567890', name: 'Coca-Cola 500ml', category: 'Beverages', price: 1.5, quantity: 200, unit: 'bottle' },
  { id: 'sp2', barcode: '501234567891', name: 'Bread (White Loaf)', category: 'Bakery', price: 2.0, quantity: 45, unit: 'loaf' },
  { id: 'sp3', barcode: '501234567892', name: 'Milk 1L (Full Cream)', category: 'Dairy', price: 1.8, quantity: 60, unit: 'carton' },
  { id: 'sp4', barcode: '501234567893', name: 'Doritos Nacho Cheese', category: 'Snacks', price: 2.5, quantity: 80, unit: 'pack' },
  { id: 'sp5', barcode: '501234567894', name: 'Nescafe 3-in-1 (10 sachets)', category: 'Beverages', price: 3.0, quantity: 55, unit: 'box' },
  { id: 'sp6', barcode: '501234567895', name: 'Pringles Original', category: 'Snacks', price: 3.5, quantity: 40, unit: 'tube' },
  { id: 'sp7', barcode: '501234567896', name: 'Cadbury Dairy Milk (100g)', category: 'Confectionery', price: 2.8, quantity: 70, unit: 'bar' },
  { id: 'sp8', barcode: '501234567897', name: 'Dettol Soap (125g)', category: 'Personal Care', price: 1.2, quantity: 90, unit: 'bar' },
  { id: 'sp9', barcode: '501234567898', name: 'Colgate Toothpaste (75ml)', category: 'Personal Care', price: 2.2, quantity: 65, unit: 'tube' },
  { id: 'sp10', barcode: '501234567899', name: 'Nestlé Pure Life 1.5L', category: 'Beverages', price: 1.0, quantity: 150, unit: 'bottle' },
  { id: 'sp11', barcode: '501234567900', name: 'Nutella 400g', category: 'Spreads', price: 6.5, quantity: 30, unit: 'jar' },
  { id: 'sp12', barcode: '501234567901', name: 'Heinz Ketchup 500g', category: 'Condiments', price: 3.8, quantity: 35, unit: 'bottle' },
];

export const TRANSACTIONS: Transaction[] = [
  { id: 'tx1', type: 'income', category: 'Room Revenue', description: 'Room 401 - Ambassador Williams (10 nights)', amount: 4500, currency: 'USD', payment_method: 'card', reference: 'BK-2026-001', created_by: 'Amina Hassan', created_at: '2026-06-08', department: 'Rooms' },
  { id: 'tx2', type: 'income', category: 'Restaurant Revenue', description: 'Restaurant sales - Lunch service', amount: 850, currency: 'USD', payment_method: 'cash', reference: 'RS-2026-045', created_by: 'Peter Mwangi', created_at: '2026-06-11', department: 'Restaurant' },
  { id: 'tx3', type: 'expense', category: 'Food & Beverage Stock', description: 'Monthly food supply - Azam Mills', amount: 2200, currency: 'USD', payment_method: 'bank_transfer', reference: 'PO-2026-012', created_by: 'Sarah Wanjiku', created_at: '2026-06-05', department: 'Kitchen' },
  { id: 'tx4', type: 'income', category: 'Conference Revenue', description: 'Diamond Hall - TanzaniaBank Annual Meeting (2 days)', amount: 2400, currency: 'USD', payment_method: 'bank_transfer', reference: 'CF-2026-008', created_by: 'Amina Hassan', created_at: '2026-06-09', department: 'Conference' },
  { id: 'tx5', type: 'expense', category: 'Staff Salaries', description: 'June 2026 payroll', amount: 18500, currency: 'USD', payment_method: 'bank_transfer', reference: 'PAY-2026-06', created_by: 'David Njoroge', created_at: '2026-06-01', department: 'Administration' },
  { id: 'tx6', type: 'income', category: 'Recreation Revenue', description: 'Gym & Pool sessions - Daily', amount: 380, currency: 'USD', payment_method: 'cash', reference: 'REC-2026-089', created_by: 'Peter Mwangi', created_at: '2026-06-11', department: 'Recreation' },
  { id: 'tx7', type: 'income', category: 'Bar Revenue', description: 'Bar sales - Evening service', amount: 620, currency: 'USD', payment_method: 'cash', reference: 'BAR-2026-034', created_by: 'Peter Mwangi', created_at: '2026-06-10', department: 'Bar' },
  { id: 'tx8', type: 'expense', category: 'Utilities', description: 'June electricity and water bills', amount: 3200, currency: 'USD', payment_method: 'bank_transfer', reference: 'UTIL-2026-06', created_by: 'David Njoroge', created_at: '2026-06-02', department: 'Administration' },
];

export const MONTHLY_REVENUE = [
  { month: 'Jan', rooms: 42000, restaurant: 18000, bar: 8500, recreation: 5200, conference: 12000, other: 3500 },
  { month: 'Feb', rooms: 38000, restaurant: 16000, bar: 7800, recreation: 4800, conference: 9000, other: 2800 },
  { month: 'Mar', rooms: 45000, restaurant: 19500, bar: 9200, recreation: 5600, conference: 14000, other: 4200 },
  { month: 'Apr', rooms: 51000, restaurant: 22000, bar: 10500, recreation: 6800, conference: 18000, other: 5100 },
  { month: 'May', rooms: 48000, restaurant: 20000, bar: 9800, recreation: 6200, conference: 15000, other: 4600 },
  { month: 'Jun', rooms: 55000, restaurant: 24000, bar: 11200, recreation: 7500, conference: 20000, other: 5800 },
];

export const AUDIT_LOGS = [
  { id: 'al1', user: 'Amina Hassan', role: 'receptionist', action: 'CHECK_IN', target: 'Room 401 - Ambassador Williams', ip: '192.168.1.45', timestamp: '2026-06-11T09:15:23', old_value: 'vacant', new_value: 'occupied' },
  { id: 'al2', user: 'Peter Mwangi', role: 'cashier', action: 'PAYMENT_RECEIVED', target: 'Invoice INV-2026-089 - $850', ip: '192.168.1.67', timestamp: '2026-06-11T10:02:45', old_value: 'pending', new_value: 'paid' },
  { id: 'al3', user: 'Grace Odinga', role: 'waiter', action: 'ORDER_CREATED', target: 'Order ORD-3 - Table V1', ip: '192.168.1.23', timestamp: '2026-06-11T10:45:12', old_value: null, new_value: 'Lobster Thermidor x2, Caesar Salad x1' },
  { id: 'al4', user: 'Chef Ahmed', role: 'cook', action: 'ORDER_UPDATED', target: 'Order ORD-1 - Preparing', ip: '192.168.1.89', timestamp: '2026-06-11T10:25:33', old_value: 'pending', new_value: 'preparing' },
  { id: 'al5', user: 'Sarah Wanjiku', role: 'stock_manager', action: 'STOCK_IN', target: 'Tusker Lager 24-pack x20 crates', ip: '192.168.1.34', timestamp: '2026-06-10T14:30:00', old_value: '20 crates', new_value: '40 crates' },
  { id: 'al6', user: 'James Kamau', role: 'manager', action: 'USER_CREATED', target: 'New user: John Doe (waiter)', ip: '192.168.1.100', timestamp: '2026-06-09T11:00:00', old_value: null, new_value: 'user created' },
  { id: 'al7', user: 'David Njoroge', role: 'accountant', action: 'REPORT_GENERATED', target: 'Monthly Revenue Report - June 2026', ip: '192.168.1.55', timestamp: '2026-06-11T08:00:00', old_value: null, new_value: 'report exported PDF' },
  { id: 'al8', user: 'Amina Hassan', role: 'receptionist', action: 'BOOKING_CREATED', target: 'Room 201 - Maria Johnson (4 nights)', ip: '192.168.1.45', timestamp: '2026-06-10T16:20:00', old_value: null, new_value: 'booking confirmed' },
];

export const BOOKINGS: Booking[] = [
  { id: 'bk1', guest_id: 'g1', guest_name: 'John Smith', room_id: 'r1', room_number: '101', check_in: '2026-06-10', check_out: '2026-06-14', nights: 4, amount: 340, status: 'checked_in', payment_status: 'paid', payment_method: 'card', created_by: 'Amina Hassan', created_at: '2026-06-09', notes: 'Non-smoking room requested' },
  { id: 'bk2', guest_id: 'g2', guest_name: 'Robert Chen', room_id: 'r4', room_number: '202', check_in: '2026-06-09', check_out: '2026-06-15', nights: 6, amount: 900, status: 'checked_in', payment_status: 'paid', payment_method: 'bank_transfer', created_by: 'Amina Hassan', created_at: '2026-06-08' },
  { id: 'bk3', guest_id: 'g3', guest_name: 'Ambassador Williams', room_id: 'r6', room_number: '401', check_in: '2026-06-08', check_out: '2026-06-18', nights: 10, amount: 4500, status: 'checked_in', payment_status: 'paid', payment_method: 'card', created_by: 'Amina Hassan', created_at: '2026-06-07', notes: 'VIP treatment required. Early check-in arranged.' },
  { id: 'bk4', guest_id: 'g4', guest_name: 'Osei Family', room_id: 'r8', room_number: '203', check_in: '2026-06-11', check_out: '2026-06-14', nights: 3, amount: 600, status: 'checked_in', payment_status: 'partial', payment_method: 'cash', created_by: 'Amina Hassan', created_at: '2026-06-10' },
  { id: 'bk5', guest_id: 'g5', guest_name: 'Dr. Nkrumah', room_id: 'r10', room_number: '302', check_in: '2026-06-10', check_out: '2026-06-20', nights: 10, amount: 3800, status: 'checked_in', payment_status: 'paid', payment_method: 'card', created_by: 'Amina Hassan', created_at: '2026-06-09' },
  { id: 'bk6', guest_id: 'g6', guest_name: 'Maria Johnson', room_id: 'r3', room_number: '201', check_in: '2026-06-12', check_out: '2026-06-16', nights: 4, amount: 600, status: 'confirmed', payment_status: 'partial', payment_method: 'mobile_money', created_by: 'Amina Hassan', created_at: '2026-06-10' },
];

export const GUESTS: Guest[] = [
  { id: 'g1', name: 'John Smith', email: 'jsmith@email.com', phone: '+1 555 123 4567', id_type: 'passport', id_number: 'US123456', nationality: 'American', type: 'in_client', vip: false, created_at: '2026-06-09' },
  { id: 'g2', name: 'Robert Chen', email: 'rchen@corp.com', phone: '+65 9123 4567', id_type: 'passport', id_number: 'SG789012', nationality: 'Singaporean', type: 'in_client', vip: false, created_at: '2026-06-08' },
  { id: 'g3', name: 'Ambassador Williams', email: 'amb.williams@embassy.gov', phone: '+44 20 7946 0001', id_type: 'passport', id_number: 'GB654321', nationality: 'British', type: 'in_client', vip: true, created_at: '2026-06-07' },
  { id: 'g4', name: 'Kofi Osei', email: 'kosei@family.gh', phone: '+233 244 567 890', id_type: 'passport', id_number: 'GH112233', nationality: 'Ghanaian', type: 'in_client', vip: false, created_at: '2026-06-10' },
  { id: 'g5', name: 'Dr. Kwame Nkrumah Jr.', email: 'dr.nkrumah@univ.gh', phone: '+233 302 123 456', id_type: 'passport', id_number: 'GH445566', nationality: 'Ghanaian', type: 'in_client', vip: true, created_at: '2026-06-09' },
  { id: 'g6', name: 'Maria Johnson', email: 'mjohnson@email.com', phone: '+27 82 123 4567', id_type: 'national_id', id_number: 'ZA987654', nationality: 'South African', type: 'in_client', vip: false, created_at: '2026-06-10' },
];

const ALL_MODULES = ['overview', 'reception', 'cashier', 'restaurant', 'kitchen', 'bar', 'rooms', 'recreation', 'conference', 'stadium', 'laundry', 'supermarket', 'tours', 'inventory', 'accounting', 'reports', 'users', 'settings', 'audit', 'messages', 'notifications', 'website_mgmt', 'setup', 'maintenance', 'guest_crm', 'procurement', 'lost_found', 'shifts', 'guest_feedback', 'staff_board', 'corporate'];

export const ROLE_MODULES: Record<UserRole, string[]> = {
  super_admin: ALL_MODULES,
  system_developer: ['overview', 'settings', 'audit', 'users', 'reports', 'website_mgmt', 'setup'],
  owner: ALL_MODULES,
  manager: ALL_MODULES,
  receptionist: ['overview', 'reception', 'rooms', 'guest_crm', 'lost_found'],
  cashier: ['overview', 'cashier', 'reports'],
  accountant: ['overview', 'accounting', 'reports', 'inventory', 'procurement', 'corporate'],
  stock_manager: ['overview', 'inventory', 'reports', 'procurement'],
  waiter: ['overview', 'restaurant'],
  cook: ['overview', 'kitchen'],
  bartender: ['overview', 'bar'],
  cleaner: ['overview', 'rooms', 'maintenance'],
  laundry_staff: ['overview', 'laundry'],
  security: ['overview'],
  dj: ['overview'],
  gym_trainer: ['overview', 'recreation'],
  masseuse: ['overview', 'recreation'],
  swimming_guide: ['overview', 'recreation'],
  tour_guide: ['overview', 'tours'],
  supermarket_seller: ['overview', 'supermarket'],
  room_service: ['overview', 'rooms', 'restaurant', 'bar', 'maintenance', 'lost_found'],
  client: ['overview'],
};
