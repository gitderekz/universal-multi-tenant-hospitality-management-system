import { QueryInterface } from 'sequelize';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

export async function up(queryInterface: QueryInterface): Promise<void> {
  const hash = (pw: string) => bcrypt.hashSync(pw, 12);
  const now = new Date().toISOString();

  // ── Hotels ─────────────────────────────────────────────────────────────────
  await queryInterface.bulkInsert('hotels', [
    { id: 'hotel-1', name: 'Nguzo Camp Hotel & Resort', address: 'Plot 1, Ocean Road', city: 'Dar es Salaam', country: 'Tanzania', phone: '+255 22 123 4567', email: 'info@nguzolodge.co.tz', status: 'active', created_at: now, updated_at: now },
    { id: 'hotel-2', name: 'Nguzo Camp Nairobi', address: 'Upper Hill', city: 'Nairobi', country: 'Kenya', phone: '+254 20 123 4567', email: 'info@nguzolodge.co.ke', status: 'active', created_at: now, updated_at: now },
  ], {});

  // ── Users ──────────────────────────────────────────────────────────────────
  await queryInterface.bulkInsert('users', [
    { id: 'u1', name: 'Super Admin', email: 'superadmin@nguzolodge.com', password: hash('admin123'), role: 'super_admin', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000001', status: 'active', created_at: now, updated_at: now },
    { id: 'u2', name: 'James Kamau', email: 'manager@nguzolodge.com', password: hash('manager123'), role: 'manager', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000002', status: 'active', created_at: now, updated_at: now },
    { id: 'u3', name: 'Amina Hassan', email: 'reception@nguzolodge.com', password: hash('reception123'), role: 'receptionist', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000003', status: 'active', created_at: now, updated_at: now },
    { id: 'u4', name: 'Peter Mwangi', email: 'cashier@nguzolodge.com', password: hash('cashier123'), role: 'cashier', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000004', status: 'active', created_at: now, updated_at: now },
    { id: 'u5', name: 'Grace Odinga', email: 'waiter@nguzolodge.com', password: hash('waiter123'), role: 'waiter', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000005', status: 'active', created_at: now, updated_at: now },
    { id: 'u6', name: 'Chef Ahmed', email: 'cook@nguzolodge.com', password: hash('cook123'), role: 'cook', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000006', status: 'active', created_at: now, updated_at: now },
    { id: 'u7', name: 'Maria Santos', email: 'bar@nguzolodge.com', password: hash('bar123'), role: 'bartender', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000007', status: 'active', created_at: now, updated_at: now },
    { id: 'u8', name: 'David Njoroge', email: 'accountant@nguzolodge.com', password: hash('account123'), role: 'accountant', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000008', status: 'active', created_at: now, updated_at: now },
    { id: 'u9', name: 'Sarah Wanjiku', email: 'stock@nguzolodge.com', password: hash('stock123'), role: 'stock_manager', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000009', status: 'active', created_at: now, updated_at: now },
    { id: 'u10', name: 'John Osei', email: 'tour@nguzolodge.com', password: hash('tour123'), role: 'tour_guide', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000010', status: 'active', created_at: now, updated_at: now },
    { id: 'u11', name: 'Fatuma Ali', email: 'seller@nguzolodge.com', password: hash('seller123'), role: 'supermarket_seller', hotel_id: 'hotel-1', branch_id: 'branch-1', phone: '+255 700 000011', status: 'active', created_at: now, updated_at: now },
  ], {});

  // ── Rooms ──────────────────────────────────────────────────────────────────
  const rooms = [
    { id: 'r1', number: '101', type: 'standard', floor: 1, status: 'occupied', price: 85, capacity: 2, amenities: JSON.stringify(['WiFi', 'TV', 'AC', 'Mini Bar']), description: 'Comfortable standard room with garden view', hotel_id: 'hotel-1', current_guest: 'John Smith', check_in: '2026-06-10', check_out: '2026-06-14' },
    { id: 'r2', number: '102', type: 'standard', floor: 1, status: 'vacant', price: 85, capacity: 2, amenities: JSON.stringify(['WiFi', 'TV', 'AC']), description: 'Comfortable standard room', hotel_id: 'hotel-1' },
    { id: 'r3', number: '201', type: 'deluxe', floor: 2, status: 'reserved', price: 150, capacity: 2, amenities: JSON.stringify(['WiFi', 'TV', 'AC', 'Mini Bar', 'Bathtub', 'Sea View']), description: 'Deluxe room with sea view', hotel_id: 'hotel-1' },
    { id: 'r4', number: '202', type: 'deluxe', floor: 2, status: 'occupied', price: 150, capacity: 2, amenities: JSON.stringify(['WiFi', 'TV', 'AC', 'Mini Bar', 'Bathtub']), description: 'Elegant deluxe room', hotel_id: 'hotel-1', current_guest: 'Robert Chen', check_in: '2026-06-09', check_out: '2026-06-15' },
    { id: 'r5', number: '301', type: 'executive', floor: 3, status: 'cleaning', price: 250, capacity: 2, amenities: JSON.stringify(['WiFi', 'TV', 'AC', 'Jacuzzi', 'City View']), description: 'Executive room with city panorama', hotel_id: 'hotel-1' },
    { id: 'r6', number: '401', type: 'suite', floor: 4, status: 'occupied', price: 450, capacity: 3, amenities: JSON.stringify(['WiFi', 'TV', 'AC', 'Jacuzzi', 'Living Room', 'Butler']), description: 'Luxurious suite with private terrace', hotel_id: 'hotel-1', current_guest: 'Ambassador Williams', check_in: '2026-06-08', check_out: '2026-06-18' },
    { id: 'r7', number: '501', type: 'presidential', floor: 5, status: 'vacant', price: 1200, capacity: 4, amenities: JSON.stringify(['WiFi', 'Private Pool', 'Kitchen', 'Butler 24/7']), description: 'The pinnacle of luxury', hotel_id: 'hotel-1' },
  ].map(r => ({ ...r, created_at: now, updated_at: now }));
  await queryInterface.bulkInsert('rooms', rooms, {});

  // ── Restaurant Tables ──────────────────────────────────────────────────────
  await queryInterface.bulkInsert('restaurant_tables', [
    { id: 't1', number: '1', capacity: 2, status: 'occupied', section: 'indoor', created_at: now, updated_at: now },
    { id: 't2', number: '2', capacity: 4, status: 'available', section: 'indoor', created_at: now, updated_at: now },
    { id: 't3', number: '3', capacity: 6, status: 'occupied', section: 'indoor', created_at: now, updated_at: now },
    { id: 't4', number: '4', capacity: 2, status: 'reserved', section: 'outdoor', created_at: now, updated_at: now },
    { id: 't5', number: '5', capacity: 8, status: 'available', section: 'outdoor', created_at: now, updated_at: now },
    { id: 't6', number: 'V1', capacity: 4, status: 'occupied', section: 'vip', created_at: now, updated_at: now },
    { id: 't7', number: 'V2', capacity: 6, status: 'available', section: 'vip', created_at: now, updated_at: now },
  ], {});

  // ── Menu Items ─────────────────────────────────────────────────────────────
  const menuItems = [
    { id: uuidv4(), name: 'Grilled Tilapia', description: 'Fresh lake tilapia with lemon herb sauce', price: 18, category: 'Main Course', type: 'food', available: true },
    { id: uuidv4(), name: 'Lobster Thermidor', description: 'Classic French preparation with cognac cream sauce', price: 65, category: 'Seafood', type: 'food', available: true },
    { id: uuidv4(), name: 'Beef Tenderloin', description: '300g prime cut with truffle jus', price: 55, category: 'Main Course', type: 'food', available: true },
    { id: uuidv4(), name: 'Ugali & Nyama Choma', description: 'Traditional roasted meat with ugali', price: 22, category: 'Local Cuisine', type: 'food', available: true },
    { id: uuidv4(), name: 'Caesar Salad', description: 'Romaine, parmesan, croutons', price: 12, category: 'Starters', type: 'food', available: true },
    { id: uuidv4(), name: 'Club Sandwich', description: 'Triple-decker with chicken, bacon, egg', price: 14, category: 'Light Bites', type: 'food', available: true },
    { id: uuidv4(), name: 'Chocolate Fondant', description: 'Warm chocolate cake with vanilla ice cream', price: 9, category: 'Desserts', type: 'food', available: true },
    { id: uuidv4(), name: 'Tusker Lager', description: 'Kenyan premium lager 500ml', price: 4, category: 'Beer', type: 'drink', available: true },
    { id: uuidv4(), name: 'Jack Daniels (50ml)', description: 'Tennessee whiskey', price: 12, category: 'Spirits', type: 'drink', available: true },
    { id: uuidv4(), name: 'Mango Fresh Juice', description: 'Freshly squeezed mango juice', price: 5, category: 'Juices', type: 'drink', available: true },
    { id: uuidv4(), name: 'Espresso', description: 'Double shot Italian espresso', price: 4, category: 'Coffee', type: 'drink', available: true },
    { id: uuidv4(), name: 'Mineral Water 500ml', description: 'Kilimanjaro spring water', price: 2, category: 'Non-Alcoholic', type: 'drink', available: true },
  ].map(m => ({ ...m, created_at: now, updated_at: now }));
  await queryInterface.bulkInsert('menu_items', menuItems, {});

  // ── Inventory ──────────────────────────────────────────────────────────────
  await queryInterface.bulkInsert('inventory_items', [
    { id: uuidv4(), name: 'Basmati Rice (50kg)', category: 'Food', unit: 'Bag', quantity: 25, min_quantity: 10, unit_price: 35, supplier: 'Azam Mills', department: 'Kitchen', last_restocked: '2026-06-05', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Cooking Oil (20L)', category: 'Food', unit: 'Jerrycan', quantity: 12, min_quantity: 5, unit_price: 28, supplier: 'Azam Mills', department: 'Kitchen', last_restocked: '2026-06-08', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Tusker Lager (24-pack)', category: 'Beverages', unit: 'Crate', quantity: 40, min_quantity: 15, unit_price: 48, supplier: 'EABL', department: 'Bar', last_restocked: '2026-06-10', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Toilet Paper (100-pack)', category: 'Room Supplies', unit: 'Box', quantity: 3, min_quantity: 20, unit_price: 15, supplier: 'OfficeKing', department: 'Housekeeping', last_restocked: '2026-06-09', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Mineral Water (24x500ml)', category: 'Beverages', unit: 'Case', quantity: 60, min_quantity: 30, unit_price: 12, supplier: 'Kilimanjaro Water', department: 'Bar/Rooms', last_restocked: '2026-06-10', created_at: now, updated_at: now },
  ], {});

  // ── Conference Halls ───────────────────────────────────────────────────────
  await queryInterface.bulkInsert('conference_halls', [
    { id: 'ch1', name: 'Diamond Hall', capacity: 300, price_per_hour: 200, price_per_day: 1200, equipment: JSON.stringify(['Projector', 'Sound System', 'Stage', 'Microphones x10']), status: 'occupied', created_at: now, updated_at: now },
    { id: 'ch2', name: 'Sapphire Room', capacity: 100, price_per_hour: 100, price_per_day: 600, equipment: JSON.stringify(['Projector', 'Sound System', 'Video Conferencing']), status: 'vacant', created_at: now, updated_at: now },
    { id: 'ch3', name: 'Pearl Boardroom', capacity: 20, price_per_hour: 60, price_per_day: 350, equipment: JSON.stringify(['Smart TV', 'Video Conferencing', 'Coffee Machine']), status: 'booked', created_at: now, updated_at: now },
  ], {});

  // ── Stadium Venues ─────────────────────────────────────────────────────────
  await queryInterface.bulkInsert('stadium_venues', [
    { id: 'sv1', name: 'Grand Arena', capacity: 10000, price_per_event: 5000, features: JSON.stringify(['Floodlights', 'VIP Boxes', 'Press Room']), status: 'vacant', created_at: now, updated_at: now },
    { id: 'sv2', name: 'Indoor Sports Hall', capacity: 2000, price_per_event: 1500, features: JSON.stringify(['Basketball Court', 'Sound System']), status: 'event_ongoing', created_at: now, updated_at: now },
  ], {});

  // ── Tour Packages ──────────────────────────────────────────────────────────
  await queryInterface.bulkInsert('tour_packages', [
    { id: 'tp1', name: 'Serengeti Safari 3 Days', destinations: JSON.stringify(['Serengeti', 'Ngorongoro']), duration_days: 3, price_per_person: 450, transport_type: 'Land Cruiser', includes: JSON.stringify(['Meals', 'Accommodation', 'Guide']), guide_name: 'John Osei', max_participants: 8, created_at: now, updated_at: now },
    { id: 'tp2', name: 'Zanzibar Island Tour 2 Days', destinations: JSON.stringify(['Stone Town', 'Spice Farms', 'Prison Island']), duration_days: 2, price_per_person: 280, transport_type: 'Speedboat + Bus', includes: JSON.stringify(['Meals', 'Ferry', 'Guide']), guide_name: 'John Osei', max_participants: 12, created_at: now, updated_at: now },
  ], {});

  // ── Settings ───────────────────────────────────────────────────────────────
  await queryInterface.bulkInsert('settings', [
    { id: uuidv4(), key: 'hotel_name', value: 'Nguzo Camp Hotel & Resort', group: 'general', created_at: now, updated_at: now },
    { id: uuidv4(), key: 'currency_symbol', value: 'Tsh', group: 'finance', created_at: now, updated_at: now },
    { id: uuidv4(), key: 'currency_code', value: 'TZS', group: 'finance', created_at: now, updated_at: now },
    { id: uuidv4(), key: 'tax_rate', value: '18', group: 'finance', created_at: now, updated_at: now },
    { id: uuidv4(), key: 'check_in_time', value: '14:00', group: 'operations', created_at: now, updated_at: now },
    { id: uuidv4(), key: 'check_out_time', value: '11:00', group: 'operations', created_at: now, updated_at: now },
    { id: uuidv4(), key: 'timezone', value: 'Africa/Dar_es_Salaam', group: 'general', created_at: now, updated_at: now },
    { id: uuidv4(), key: 'receipt_footer', value: 'Thank you for choosing Nguzo Camp Hotel & Resort!', group: 'receipts', created_at: now, updated_at: now },
  ], {});

  // ── Supermarket Products ───────────────────────────────────────────────────
  await queryInterface.bulkInsert('supermarket_products', [
    { id: uuidv4(), barcode: '5012345678901', name: 'Coca-Cola 500ml', category: 'Beverages', price: 1.5, quantity: 200, unit: 'bottle', created_at: now, updated_at: now },
    { id: uuidv4(), barcode: '5012345678902', name: 'Bread (White Loaf)', category: 'Bakery', price: 2.0, quantity: 45, unit: 'loaf', created_at: now, updated_at: now },
    { id: uuidv4(), barcode: '5012345678903', name: 'Milk 1L Full Cream', category: 'Dairy', price: 1.8, quantity: 60, unit: 'carton', created_at: now, updated_at: now },
    { id: uuidv4(), barcode: '5012345678904', name: 'Doritos Nacho Cheese', category: 'Snacks', price: 2.5, quantity: 80, unit: 'pack', created_at: now, updated_at: now },
    { id: uuidv4(), barcode: '5012345678905', name: 'Nestlé Pure Life 1.5L', category: 'Beverages', price: 1.0, quantity: 150, unit: 'bottle', created_at: now, updated_at: now },
  ], {});

  // ── Master data ────────────────────────────────────────────────────────────
  await queryInterface.bulkInsert('item_categories', [
    { id: uuidv4(), name: 'Food', description: 'Kitchen ingredients', color: '#52B788', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Beverages', description: 'All drinks', color: '#4A8FD4', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Cleaning Supplies', description: 'Detergents and tools', color: '#F59E0B', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Room Supplies', description: 'Toiletries and linen', color: '#C5A84A', created_at: now, updated_at: now },
  ], {});

  await queryInterface.bulkInsert('units', [
    { id: uuidv4(), name: 'Bag', abbreviation: 'bag', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Bottle', abbreviation: 'btl', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Crate', abbreviation: 'crt', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Kilogram', abbreviation: 'kg', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Piece', abbreviation: 'pc', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Box', abbreviation: 'box', created_at: now, updated_at: now },
  ], {});

  await queryInterface.bulkInsert('suppliers', [
    { id: uuidv4(), name: 'Azam Mills', email: 'orders@azammills.co.tz', phone: '+255 22 211 0001', address: 'Industrial Area, Dar es Salaam', category: 'Food', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'EABL', email: 'sales@eabl.com', phone: '+255 22 211 0002', address: 'Ubungo, Dar es Salaam', category: 'Beverages', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Kilimanjaro Water', email: 'supply@kilimwater.co.tz', phone: '+255 22 211 0004', address: 'Arusha, Tanzania', category: 'Beverages', created_at: now, updated_at: now },
  ], {});

  await queryInterface.bulkInsert('departments', [
    { id: uuidv4(), name: 'Kitchen', head: 'Chef Ahmed', description: 'Food preparation', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Bar', head: 'Maria Santos', description: 'Drinks service', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Housekeeping', head: 'Sarah Mwangi', description: 'Room cleaning', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Front Desk', head: 'Amina Hassan', description: 'Reception', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Restaurant', head: 'Grace Odinga', description: 'Food service', created_at: now, updated_at: now },
    { id: uuidv4(), name: 'Administration', head: 'James Kamau', description: 'Management', created_at: now, updated_at: now },
  ], {});
}

export async function down(queryInterface: QueryInterface): Promise<void> {
  const tables = ['settings', 'departments', 'suppliers', 'units', 'item_categories', 'supermarket_products', 'tour_packages', 'stadium_venues', 'conference_halls', 'inventory_items', 'menu_items', 'restaurant_tables', 'rooms', 'users', 'hotels'];
  for (const table of tables) {
    await queryInterface.bulkDelete(table, {}, {});
  }
}
