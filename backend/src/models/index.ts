import { Sequelize, DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

// ─── Users ────────────────────────────────────────────────────────────────────
export interface UserAttributes {
  id: string; name: string; email: string; password: string;
  role: string; hotel_id: string; branch_id: string;
  phone: string; status: 'active' | 'inactive'; last_login?: Date;
  created_at?: Date; updated_at?: Date; deleted_at?: Date;
}
interface UserCreation extends Optional<UserAttributes, 'id' | 'last_login'> {}
export class User extends Model<UserAttributes, UserCreation> implements UserAttributes {
  declare id: string; declare name: string; declare email: string;
  declare password: string; declare role: string; declare hotel_id: string;
  declare branch_id: string; declare phone: string; declare status: 'active' | 'inactive';
  declare last_login?: Date;
}
User.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
  password: { type: DataTypes.STRING(255), allowNull: false },
  role: { type: DataTypes.STRING(50), allowNull: false },
  hotel_id: { type: DataTypes.STRING(50), allowNull: false },
  branch_id: { type: DataTypes.STRING(50), allowNull: false },
  phone: { type: DataTypes.STRING(30) },
  status: { type: DataTypes.ENUM('active', 'inactive'), defaultValue: 'active' },
  last_login: { type: DataTypes.DATE },
}, { sequelize, modelName: 'User', tableName: 'users' });

// ─── Hotels ───────────────────────────────────────────────────────────────────
export class Hotel extends Model {
  declare id: string; declare name: string; declare address: string;
  declare city: string; declare country: string; declare phone: string;
  declare email: string; declare status: string;
}
Hotel.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(150), allowNull: false },
  address: DataTypes.STRING(255), city: DataTypes.STRING(100),
  country: DataTypes.STRING(100), phone: DataTypes.STRING(30),
  email: DataTypes.STRING(150),
  status: { type: DataTypes.ENUM('active', 'inactive'), defaultValue: 'active' },
}, { sequelize, modelName: 'Hotel', tableName: 'hotels' });

// ─── Rooms ────────────────────────────────────────────────────────────────────
export class Room extends Model {
  declare id: string; declare number: string; declare type: string;
  declare floor: number; declare status: string; declare price: number;
  declare capacity: number; declare amenities: string; declare description: string;
  declare hotel_id: string; declare current_guest?: string;
  declare check_in?: Date; declare check_out?: Date;
}
Room.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  number: { type: DataTypes.STRING(20), allowNull: false },
  type: { type: DataTypes.ENUM('standard','deluxe','executive','vip','family','suite','presidential'), defaultValue: 'standard' },
  floor: { type: DataTypes.INTEGER, defaultValue: 1 },
  status: { type: DataTypes.ENUM('vacant','reserved','occupied','cleaning','maintenance','out_of_service'), defaultValue: 'vacant' },
  price: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  capacity: { type: DataTypes.INTEGER, defaultValue: 2 },
  amenities: { type: DataTypes.TEXT }, // JSON string
  description: { type: DataTypes.TEXT },
  hotel_id: { type: DataTypes.STRING(50), allowNull: false },
  current_guest: DataTypes.STRING(150),
  check_in: DataTypes.DATEONLY, check_out: DataTypes.DATEONLY,
}, { sequelize, modelName: 'Room', tableName: 'rooms' });

// ─── Guests ───────────────────────────────────────────────────────────────────
export class Guest extends Model {
  declare id: string; declare name: string; declare email: string;
  declare phone: string; declare id_type: string; declare id_number: string;
  declare nationality: string; declare type: string; declare vip: boolean;
}
Guest.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  email: DataTypes.STRING(150),
  phone: DataTypes.STRING(30),
  id_type: { type: DataTypes.ENUM('passport','national_id','driving_license'), defaultValue: 'passport' },
  id_number: DataTypes.STRING(50),
  nationality: DataTypes.STRING(80),
  type: { type: DataTypes.ENUM('in_client','out_client'), defaultValue: 'in_client' },
  vip: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { sequelize, modelName: 'Guest', tableName: 'guests' });

// ─── Bookings ─────────────────────────────────────────────────────────────────
export class Booking extends Model {
  declare id: string; declare guest_id: string; declare guest_name: string;
  declare room_id: string; declare room_number: string;
  declare check_in: Date; declare check_out: Date; declare nights: number;
  declare amount: number; declare status: string; declare payment_status: string;
  declare payment_method: string; declare created_by: string; declare notes: string;
}
Booking.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  guest_id: { type: DataTypes.UUID },
  guest_name: { type: DataTypes.STRING(100), allowNull: false },
  room_id: { type: DataTypes.UUID, allowNull: false },
  room_number: { type: DataTypes.STRING(20) },
  check_in: { type: DataTypes.DATEONLY, allowNull: false },
  check_out: { type: DataTypes.DATEONLY, allowNull: false },
  nights: DataTypes.INTEGER,
  amount: { type: DataTypes.DECIMAL(12,2), defaultValue: 0 },
  status: { type: DataTypes.ENUM('pending','confirmed','checked_in','checked_out','cancelled'), defaultValue: 'pending' },
  payment_status: { type: DataTypes.ENUM('pending','partial','paid','refunded','cancelled'), defaultValue: 'pending' },
  payment_method: { type: DataTypes.STRING(50), defaultValue: 'cash' },
  created_by: DataTypes.STRING(100),
  notes: DataTypes.TEXT,
}, { sequelize, modelName: 'Booking', tableName: 'bookings' });

// ─── Restaurant Tables ────────────────────────────────────────────────────────
export class RestaurantTable extends Model {
  declare id: string; declare number: string; declare capacity: number;
  declare status: string; declare section: string;
}
RestaurantTable.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  number: { type: DataTypes.STRING(20), allowNull: false },
  capacity: { type: DataTypes.INTEGER, defaultValue: 4 },
  status: { type: DataTypes.ENUM('available','reserved','occupied'), defaultValue: 'available' },
  section: { type: DataTypes.ENUM('indoor','outdoor','vip'), defaultValue: 'indoor' },
}, { sequelize, modelName: 'RestaurantTable', tableName: 'restaurant_tables' });

// ─── Orders ───────────────────────────────────────────────────────────────────
export class Order extends Model {
  declare id: string; declare type: string; declare table_id?: string;
  declare table_number?: string; declare room_id?: string; declare room_number?: string;
  declare total: number; declare status: string; declare waiter_id: string;
  declare waiter_name: string; declare notes?: string;
}
Order.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  type: { type: DataTypes.ENUM('food','drink','room_service'), allowNull: false },
  table_id: DataTypes.UUID, table_number: DataTypes.STRING(20),
  room_id: DataTypes.UUID, room_number: DataTypes.STRING(20),
  total: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  status: { type: DataTypes.ENUM('pending','preparing','ready','delivered','cancelled'), defaultValue: 'pending' },
  waiter_id: DataTypes.UUID,
  waiter_name: DataTypes.STRING(100),
  notes: DataTypes.TEXT,
  assigned_cook: DataTypes.STRING(100),
}, { sequelize, modelName: 'Order', tableName: 'orders' });

// ─── Order Items ──────────────────────────────────────────────────────────────
export class OrderItem extends Model {
  declare id: string; declare order_id: string; declare name: string;
  declare quantity: number; declare price: number; declare notes?: string;
}
OrderItem.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  order_id: { type: DataTypes.UUID, allowNull: false },
  name: { type: DataTypes.STRING(150), allowNull: false },
  quantity: { type: DataTypes.INTEGER, defaultValue: 1 },
  price: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  notes: DataTypes.STRING(255),
}, { sequelize, modelName: 'OrderItem', tableName: 'order_items' });

// ─── Menu Items ───────────────────────────────────────────────────────────────
export class MenuItem extends Model {
  declare id: string; declare name: string; declare description: string;
  declare price: number; declare category: string; declare type: string;
  declare available: boolean;
}
MenuItem.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(150), allowNull: false },
  description: DataTypes.TEXT,
  price: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  category: DataTypes.STRING(80),
  type: { type: DataTypes.ENUM('food','drink'), defaultValue: 'food' },
  available: { type: DataTypes.BOOLEAN, defaultValue: true },
}, { sequelize, modelName: 'MenuItem', tableName: 'menu_items' });

// ─── Transactions ─────────────────────────────────────────────────────────────
export class Transaction extends Model {
  declare id: string; declare type: 'income' | 'expense';
  declare category: string; declare description: string;
  declare amount: number; declare currency: string;
  declare payment_method: string; declare reference: string;
  declare created_by: string; declare department?: string;
}
Transaction.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  type: { type: DataTypes.ENUM('income','expense'), allowNull: false },
  category: DataTypes.STRING(100),
  description: DataTypes.TEXT,
  amount: { type: DataTypes.DECIMAL(12,2), allowNull: false },
  currency: { type: DataTypes.STRING(10), defaultValue: 'USD' },
  payment_method: DataTypes.STRING(50),
  reference: DataTypes.STRING(100),
  created_by: DataTypes.STRING(100),
  department: DataTypes.STRING(100),
}, { sequelize, modelName: 'Transaction', tableName: 'transactions' });

// ─── Inventory ────────────────────────────────────────────────────────────────
export class InventoryItem extends Model {
  declare id: string; declare name: string; declare category: string;
  declare unit: string; declare quantity: number; declare min_quantity: number;
  declare unit_price: number; declare supplier: string; declare department: string;
  declare last_restocked?: Date;
}
InventoryItem.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(150), allowNull: false },
  category: DataTypes.STRING(80),
  unit: DataTypes.STRING(50),
  quantity: { type: DataTypes.DECIMAL(10,3), defaultValue: 0 },
  min_quantity: { type: DataTypes.DECIMAL(10,3), defaultValue: 0 },
  unit_price: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  supplier: DataTypes.STRING(150),
  department: DataTypes.STRING(100),
  last_restocked: DataTypes.DATEONLY,
}, { sequelize, modelName: 'InventoryItem', tableName: 'inventory_items' });

// ─── Purchase Orders ──────────────────────────────────────────────────────────
export class PurchaseOrder extends Model {
  declare id: string; declare supplier_id: string; declare supplier_name: string;
  declare items: string; declare total: number; declare status: string;
  declare requested_by: string; declare expected_date?: Date;
  declare notes: string; declare department: string; declare received_at?: Date;
}
PurchaseOrder.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  supplier_id: DataTypes.UUID,
  supplier_name: DataTypes.STRING(150),
  items: DataTypes.TEXT, // JSON string
  total: { type: DataTypes.DECIMAL(12,2), defaultValue: 0 },
  status: { type: DataTypes.ENUM('draft','sent','partial','received','cancelled'), defaultValue: 'draft' },
  requested_by: DataTypes.STRING(100),
  expected_date: DataTypes.DATEONLY,
  notes: DataTypes.TEXT,
  department: DataTypes.STRING(100),
  received_at: DataTypes.DATEONLY,
}, { sequelize, modelName: 'PurchaseOrder', tableName: 'purchase_orders' });

// ─── Laundry Items ────────────────────────────────────────────────────────────
export class LaundryItem extends Model {
  declare id: string; declare room_id: string; declare room_number: string;
  declare guest_name: string; declare items: string; declare status: string;
  declare received_at: Date; declare expected_at: Date; declare amount: number;
}
LaundryItem.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  room_id: DataTypes.UUID, room_number: DataTypes.STRING(20),
  guest_name: DataTypes.STRING(100),
  items: DataTypes.TEXT, // JSON
  status: { type: DataTypes.ENUM('received','washing','drying','ironing','completed','delivered'), defaultValue: 'received' },
  received_at: DataTypes.DATE,
  expected_at: DataTypes.DATE,
  completed_at: DataTypes.DATE,
  amount: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
}, { sequelize, modelName: 'LaundryItem', tableName: 'laundry_items' });

// ─── Recreation Sessions ──────────────────────────────────────────────────────
export class RecreationSession extends Model {
  declare id: string; declare type: string; declare guest_name: string;
  declare guest_id: string; declare staff_name?: string;
  declare start_time: Date; declare end_time: Date;
  declare duration_minutes: number; declare amount: number;
  declare status: string; declare payment_status: string;
}
RecreationSession.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  type: { type: DataTypes.ENUM('gym','swimming','playground','arcade','massage'), allowNull: false },
  guest_name: DataTypes.STRING(100), guest_id: DataTypes.UUID,
  staff_id: DataTypes.UUID, staff_name: DataTypes.STRING(100),
  start_time: DataTypes.DATE, end_time: DataTypes.DATE,
  duration_minutes: DataTypes.INTEGER,
  amount: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  status: { type: DataTypes.ENUM('active','expired','cancelled'), defaultValue: 'active' },
  payment_status: { type: DataTypes.ENUM('pending','partial','paid'), defaultValue: 'paid' },
}, { sequelize, modelName: 'RecreationSession', tableName: 'recreation_sessions' });

// ─── Conference Halls ─────────────────────────────────────────────────────────
export class ConferenceHall extends Model {
  declare id: string; declare name: string; declare capacity: number;
  declare price_per_hour: number; declare price_per_day: number;
  declare equipment: string; declare status: string; declare image?: string;
}
ConferenceHall.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  capacity: DataTypes.INTEGER,
  price_per_hour: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  price_per_day: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  equipment: DataTypes.TEXT,
  status: { type: DataTypes.ENUM('vacant','booked','occupied'), defaultValue: 'vacant' },
  image: DataTypes.STRING(255),
}, { sequelize, modelName: 'ConferenceHall', tableName: 'conference_halls' });

// ─── Conference Bookings ──────────────────────────────────────────────────────
export class ConferenceBooking extends Model {
  declare id: string; declare hall_id: string; declare hall_name: string;
  declare organizer: string; declare event_name: string;
  declare start: Date; declare end: Date; declare participants: number;
  declare booking_type: string; declare amount: number; declare status: string;
}
ConferenceBooking.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  hall_id: DataTypes.UUID, hall_name: DataTypes.STRING(100),
  organizer: DataTypes.STRING(150),
  event_name: { type: DataTypes.STRING(200), allowNull: false },
  start: DataTypes.DATE, end: DataTypes.DATE,
  participants: DataTypes.INTEGER,
  booking_type: { type: DataTypes.ENUM('full_hall','individual_ticket'), defaultValue: 'full_hall' },
  amount: { type: DataTypes.DECIMAL(12,2), defaultValue: 0 },
  status: { type: DataTypes.ENUM('pending','confirmed','occupied','completed','cancelled'), defaultValue: 'confirmed' },
  created_by: DataTypes.UUID,
}, { sequelize, modelName: 'ConferenceBooking', tableName: 'conference_bookings' });

// ─── Stadium Venues ───────────────────────────────────────────────────────────
export class StadiumVenue extends Model {
  declare id: string; declare name: string; declare capacity: number;
  declare price_per_event: number; declare features: string; declare status: string;
}
StadiumVenue.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  capacity: DataTypes.INTEGER,
  price_per_event: { type: DataTypes.DECIMAL(12,2), defaultValue: 0 },
  features: DataTypes.TEXT,
  status: { type: DataTypes.ENUM('vacant','scheduled','event_ongoing'), defaultValue: 'vacant' },
}, { sequelize, modelName: 'StadiumVenue', tableName: 'stadium_venues' });

// ─── Stadium Events ───────────────────────────────────────────────────────────
export class StadiumEvent extends Model {
  declare id: string; declare venue_id: string; declare venue_name: string;
  declare event_name: string; declare event_type: string;
  declare organizer: string; declare date: Date;
  declare start_time: string; declare end_time: string;
  declare capacity: number; declare tickets_sold: number;
  declare ticket_price: number; declare status: string;
}
StadiumEvent.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  venue_id: DataTypes.UUID, venue_name: DataTypes.STRING(100),
  event_name: { type: DataTypes.STRING(200), allowNull: false },
  event_type: DataTypes.STRING(80),
  organizer: DataTypes.STRING(150),
  date: DataTypes.DATEONLY,
  start_time: DataTypes.STRING(10), end_time: DataTypes.STRING(10),
  capacity: DataTypes.INTEGER,
  tickets_sold: { type: DataTypes.INTEGER, defaultValue: 0 },
  ticket_price: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  status: { type: DataTypes.ENUM('scheduled','event_ongoing','completed','cancelled'), defaultValue: 'scheduled' },
  created_by: DataTypes.UUID,
}, { sequelize, modelName: 'StadiumEvent', tableName: 'stadium_events' });

// ─── Tour Packages ────────────────────────────────────────────────────────────
export class TourPackage extends Model {
  declare id: string; declare name: string; declare destinations: string;
  declare duration_days: number; declare price_per_person: number;
  declare transport_type: string; declare includes: string;
  declare guide_id?: string; declare guide_name?: string; declare max_participants: number;
}
TourPackage.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(150), allowNull: false },
  destinations: DataTypes.TEXT, // JSON
  duration_days: DataTypes.INTEGER,
  price_per_person: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  transport_type: DataTypes.STRING(100),
  includes: DataTypes.TEXT, // JSON
  guide_id: DataTypes.UUID, guide_name: DataTypes.STRING(100),
  max_participants: DataTypes.INTEGER,
  image: DataTypes.STRING(255),
}, { sequelize, modelName: 'TourPackage', tableName: 'tour_packages' });

// ─── Tour Bookings ────────────────────────────────────────────────────────────
export class TourBooking extends Model {
  declare id: string; declare package_id: string; declare package_name: string;
  declare guests: string; declare departure_date: Date; declare return_date: Date;
  declare total_participants: number; declare amount: number;
  declare status: string; declare payment_status: string;
}
TourBooking.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  package_id: DataTypes.UUID, package_name: DataTypes.STRING(150),
  guests: DataTypes.TEXT, // JSON
  departure_date: DataTypes.DATEONLY, return_date: DataTypes.DATEONLY,
  total_participants: DataTypes.INTEGER,
  amount: { type: DataTypes.DECIMAL(12,2), defaultValue: 0 },
  status: { type: DataTypes.ENUM('planned','scheduled','ongoing','completed','cancelled'), defaultValue: 'scheduled' },
  payment_status: { type: DataTypes.ENUM('pending','partial','paid'), defaultValue: 'pending' },
}, { sequelize, modelName: 'TourBooking', tableName: 'tour_bookings' });

// ─── Supermarket Products ─────────────────────────────────────────────────────
export class SupermarketProduct extends Model {
  declare id: string; declare barcode: string; declare name: string;
  declare category: string; declare price: number; declare quantity: number; declare unit: string;
}
SupermarketProduct.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  barcode: { type: DataTypes.STRING(50), unique: true },
  name: { type: DataTypes.STRING(150), allowNull: false },
  category: DataTypes.STRING(80),
  price: { type: DataTypes.DECIMAL(10,2), defaultValue: 0 },
  quantity: { type: DataTypes.INTEGER, defaultValue: 0 },
  unit: { type: DataTypes.STRING(30), defaultValue: 'piece' },
  image: DataTypes.STRING(255),
}, { sequelize, modelName: 'SupermarketProduct', tableName: 'supermarket_products' });

// ─── Contact Messages ─────────────────────────────────────────────────────────
export class ContactMessage extends Model {
  declare id: string; declare name: string; declare email: string;
  declare phone: string; declare subject: string; declare message: string;
  declare read: boolean; declare replied: boolean; declare reply_text?: string;
}
ContactMessage.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: DataTypes.STRING(100), email: DataTypes.STRING(150),
  phone: DataTypes.STRING(30), subject: DataTypes.STRING(200),
  message: DataTypes.TEXT,
  read: { type: DataTypes.BOOLEAN, defaultValue: false },
  replied: { type: DataTypes.BOOLEAN, defaultValue: false },
  reply_text: DataTypes.TEXT,
}, { sequelize, modelName: 'ContactMessage', tableName: 'contact_messages' });

// ─── Notifications ────────────────────────────────────────────────────────────
export class Notification extends Model {
  declare id: string; declare title: string; declare message: string;
  declare type: string; declare target_roles: string;
  declare created_by: string; declare read_by: string;
}
Notification.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING(200), allowNull: false },
  message: DataTypes.TEXT,
  type: { type: DataTypes.ENUM('info','success','warning','error'), defaultValue: 'info' },
  target_roles: DataTypes.TEXT, // JSON: string[] | 'all'
  created_by: DataTypes.STRING(100),
  read_by: DataTypes.TEXT, // JSON: string[]
}, { sequelize, modelName: 'Notification', tableName: 'notifications' });

// ─── Push Subscriptions ───────────────────────────────────────────────────────
export class PushSubscription extends Model {
  declare id: string; declare user_id: string;
  declare endpoint: string; declare keys: string;
}
PushSubscription.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id: { type: DataTypes.UUID, allowNull: false },
  endpoint: { type: DataTypes.TEXT, allowNull: false },
  keys: DataTypes.TEXT, // JSON
}, { sequelize, modelName: 'PushSubscription', tableName: 'push_subscriptions' });

// ─── Lost & Found ─────────────────────────────────────────────────────────────
export class LostFoundItem extends Model {
  declare id: string; declare description: string; declare location: string;
  declare found_by: string; declare status: string;
  declare guest_name?: string; declare room_number?: string;
}
LostFoundItem.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  description: { type: DataTypes.TEXT, allowNull: false },
  location: DataTypes.STRING(200),
  found_by: DataTypes.STRING(100),
  photo_desc: DataTypes.TEXT,
  status: { type: DataTypes.ENUM('unclaimed','claimed','discarded'), defaultValue: 'unclaimed' },
  guest_name: DataTypes.STRING(100), room_number: DataTypes.STRING(20),
  contact: DataTypes.STRING(150),
  found_at: DataTypes.DATE,
  claimed_at: DataTypes.DATE,
}, { sequelize, modelName: 'LostFoundItem', tableName: 'lost_found_items' });

// ─── Shifts ───────────────────────────────────────────────────────────────────
export class Shift extends Model {
  declare id: string; declare user_id: string; declare user_name: string;
  declare role: string; declare department: string; declare date: Date;
  declare start_time: string; declare end_time: string; declare status: string;
  declare clock_in_time?: string; declare clock_out_time?: string;
}
Shift.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id: DataTypes.UUID, user_name: DataTypes.STRING(100),
  role: DataTypes.STRING(50), department: DataTypes.STRING(100),
  date: DataTypes.DATEONLY,
  start_time: DataTypes.STRING(10), end_time: DataTypes.STRING(10),
  status: { type: DataTypes.ENUM('scheduled','clocked_in','clocked_out','absent'), defaultValue: 'scheduled' },
  clock_in_time: DataTypes.STRING(10), clock_out_time: DataTypes.STRING(10),
  notes: DataTypes.TEXT,
}, { sequelize, modelName: 'Shift', tableName: 'shifts' });

// ─── Guest Feedback ───────────────────────────────────────────────────────────
export class GuestFeedback extends Model {
  declare id: string; declare guest_name: string; declare room_number?: string;
  declare rating: number; declare category: string; declare comment: string;
  declare staff_response?: string; declare replied: boolean;
}
GuestFeedback.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  guest_name: DataTypes.STRING(100), room_number: DataTypes.STRING(20),
  rating: { type: DataTypes.INTEGER, validate: { min: 1, max: 5 } },
  category: DataTypes.STRING(100), comment: DataTypes.TEXT,
  staff_response: DataTypes.TEXT,
  replied: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { sequelize, modelName: 'GuestFeedback', tableName: 'guest_feedback' });

// ─── Staff Announcements ──────────────────────────────────────────────────────
export class StaffAnnouncement extends Model {
  declare id: string; declare title: string; declare body: string;
  declare priority: string; declare target_departments: string;
  declare author: string; declare author_id: string; declare pinned: boolean;
}
StaffAnnouncement.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  title: { type: DataTypes.STRING(200), allowNull: false },
  body: DataTypes.TEXT,
  priority: { type: DataTypes.ENUM('low','normal','urgent'), defaultValue: 'normal' },
  target_departments: DataTypes.TEXT,
  author: DataTypes.STRING(100), author_id: DataTypes.UUID,
  pinned: { type: DataTypes.BOOLEAN, defaultValue: false },
}, { sequelize, modelName: 'StaffAnnouncement', tableName: 'staff_announcements' });

// ─── Corporate Accounts ───────────────────────────────────────────────────────
export class CorporateAccount extends Model {
  declare id: string; declare company_name: string; declare contact_person: string;
  declare email: string; declare phone: string; declare address: string;
  declare credit_limit: number; declare current_balance: number;
  declare payment_terms: number; declare status: string;
}
CorporateAccount.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  company_name: { type: DataTypes.STRING(150), allowNull: false },
  contact_person: DataTypes.STRING(100), email: DataTypes.STRING(150),
  phone: DataTypes.STRING(30), address: DataTypes.TEXT,
  credit_limit: { type: DataTypes.DECIMAL(12,2), defaultValue: 0 },
  current_balance: { type: DataTypes.DECIMAL(12,2), defaultValue: 0 },
  payment_terms: { type: DataTypes.INTEGER, defaultValue: 30 },
  status: { type: DataTypes.ENUM('active','suspended'), defaultValue: 'active' },
}, { sequelize, modelName: 'CorporateAccount', tableName: 'corporate_accounts' });

// ─── Audit Logs ───────────────────────────────────────────────────────────────
export class AuditLog extends Model {
  declare id: string; declare user_id: string; declare user_name: string;
  declare role: string; declare action: string; declare module: string;
  declare target: string; declare old_value?: string; declare new_value?: string;
  declare ip_address: string;
}
AuditLog.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  user_id: DataTypes.UUID, user_name: DataTypes.STRING(100),
  role: DataTypes.STRING(50), action: DataTypes.STRING(100),
  module: DataTypes.STRING(100), target: DataTypes.TEXT,
  old_value: DataTypes.TEXT, new_value: DataTypes.TEXT,
  ip_address: DataTypes.STRING(50),
}, { sequelize, modelName: 'AuditLog', tableName: 'audit_logs', paranoid: false });

// ─── Settings ─────────────────────────────────────────────────────────────────
export class Setting extends Model {
  declare id: string; declare key: string; declare value: string; declare group: string;
}
Setting.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  key: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  value: DataTypes.TEXT,
  group: DataTypes.STRING(50),
}, { sequelize, modelName: 'Setting', tableName: 'settings' });

// ─── Client Bookings (website) ────────────────────────────────────────────────
export class ClientBooking extends Model {
  declare id: string; declare guest_name: string; declare email: string;
  declare room_number: string; declare check_in: Date; declare check_out: Date;
  declare amount: number; declare status: string;
}
ClientBooking.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  guest_name: DataTypes.STRING(100), email: DataTypes.STRING(150),
  phone: DataTypes.STRING(30), id_type: DataTypes.STRING(30),
  id_number: DataTypes.STRING(50), nationality: DataTypes.STRING(80),
  room_id: DataTypes.UUID, room_number: DataTypes.STRING(20), room_type: DataTypes.STRING(50),
  check_in: DataTypes.DATEONLY, check_out: DataTypes.DATEONLY,
  nights: DataTypes.INTEGER,
  amount: { type: DataTypes.DECIMAL(12,2), defaultValue: 0 },
  adults: DataTypes.INTEGER, children: DataTypes.INTEGER,
  special_requests: DataTypes.TEXT,
  status: { type: DataTypes.ENUM('pending','confirmed','rejected'), defaultValue: 'pending' },
  payment_status: { type: DataTypes.STRING(30), defaultValue: 'pending' },
}, { sequelize, modelName: 'ClientBooking', tableName: 'client_bookings' });

// ─── Master Data ──────────────────────────────────────────────────────────────
export class ItemCategory extends Model {
  declare id: string; declare name: string; declare description: string; declare color: string;
}
ItemCategory.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(80), allowNull: false },
  description: DataTypes.TEXT,
  color: { type: DataTypes.STRING(20), defaultValue: '#52B788' },
}, { sequelize, modelName: 'ItemCategory', tableName: 'item_categories' });

export class UnitOfMeasure extends Model {
  declare id: string; declare name: string; declare abbreviation: string;
}
UnitOfMeasure.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(60), allowNull: false },
  abbreviation: DataTypes.STRING(20),
}, { sequelize, modelName: 'UnitOfMeasure', tableName: 'units' });

export class Supplier extends Model {
  declare id: string; declare name: string; declare email: string;
  declare phone: string; declare address: string; declare category: string;
}
Supplier.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(150), allowNull: false },
  email: DataTypes.STRING(150), phone: DataTypes.STRING(30),
  address: DataTypes.TEXT, category: DataTypes.STRING(80),
}, { sequelize, modelName: 'Supplier', tableName: 'suppliers' });

export class Department extends Model {
  declare id: string; declare name: string; declare head: string; declare description: string;
}
Department.init({
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  head: DataTypes.STRING(100), description: DataTypes.TEXT,
}, { sequelize, modelName: 'Department', tableName: 'departments' });

// ─── Associations ─────────────────────────────────────────────────────────────
Order.hasMany(OrderItem, { foreignKey: 'order_id', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id' });
Booking.belongsTo(Guest, { foreignKey: 'guest_id', as: 'guest' });
Booking.belongsTo(Room, { foreignKey: 'room_id', as: 'room' });

export default sequelize;
