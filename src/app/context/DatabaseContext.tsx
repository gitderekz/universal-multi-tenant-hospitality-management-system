import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import {
  ROOMS, TABLES, INVENTORY, SUPERMARKET_PRODUCTS, TOUR_PACKAGES, TOUR_BOOKINGS,
  CONFERENCE_HALLS, LAUNDRY_ITEMS, RECREATION_SESSIONS, ORDERS, BOOKINGS, GUESTS,
  TRANSACTIONS, MONTHLY_REVENUE, AUDIT_LOGS, MENU_ITEMS, STADIUM_VENUES,
  type Room, type Table, type InventoryItem, type SupermarketProduct,
  type TourPackage, type TourBooking, type ConferenceHall, type LaundryItem,
  type RecreationSession, type Order, type Booking, type Guest, type Transaction,
  type Notification, type UserRole,
} from '../data/mockData';

// ─── Master data types ────────────────────────────────────────────────────────
export interface ItemCategory { id: string; name: string; description: string; color: string; }
export interface Unit { id: string; name: string; abbreviation: string; }
export interface Supplier { id: string; name: string; email: string; phone: string; address: string; category: string; }
export interface Department { id: string; name: string; head: string; description: string; }
export interface ContactMessage { id: string; name: string; email: string; phone: string; subject: string; message: string; read: boolean; replied: boolean; reply_text?: string; created_at: string; }
export interface SystemNotification { id: string; title: string; message: string; type: 'info' | 'success' | 'warning' | 'error'; target_roles: UserRole[] | 'all'; created_by: string; created_at: string; read_by: string[]; }
export interface WebsiteContent { hero_title: string; hero_subtitle: string; hero_cta_primary: string; hero_cta_secondary: string; about_title: string; about_subtitle: string; about_desc: string; hotel_name: string; hotel_tagline: string; primary_color: string; accent_color: string; services_enabled: string[]; nav_items_enabled: string[]; gallery_images: string[]; }
export interface StadiumEvent { id: string; venue_id: string; venue_name: string; event_name: string; event_type: string; organizer: string; date: string; start_time: string; end_time: string; capacity: number; tickets_sold: number; ticket_price: number; status: string; created_by?: string; }
export interface ConferenceBooking { id: string; hall_id: string; hall_name: string; organizer: string; event_name: string; start: string; end: string; participants: number; booking_type: 'full_hall' | 'individual_ticket'; amount: number; status: string; created_by?: string; }
export interface AuditEntry { id: string; user: string; user_id: string; role: string; action: string; module: string; target: string; old_value?: string | null; new_value?: string | null; ip: string; timestamp: string; }
export interface ClientBookingRequest { id: string; guest_name: string; email: string; phone: string; id_type: string; id_number: string; nationality: string; room_id: string; room_number: string; room_type: string; check_in: string; check_out: string; nights: number; amount: number; adults: number; children: number; special_requests: string; status: 'pending' | 'confirmed' | 'rejected'; payment_status: string; created_at: string; }
export interface PurchaseOrderItem { name: string; qty: number; unit: string; unit_price: number; received_qty?: number; }
export interface PurchaseOrder { id: string; supplier_id: string; supplier_name: string; items: PurchaseOrderItem[]; total: number; status: 'draft' | 'sent' | 'partial' | 'received' | 'cancelled'; requested_by: string; created_at: string; expected_date: string; notes: string; department: string; received_at?: string; }
export interface LostFoundItem { id: string; description: string; location: string; found_by: string; found_at: string; status: 'unclaimed' | 'claimed' | 'discarded'; guest_name?: string; room_number?: string; contact?: string; photo_desc?: string; claimed_at?: string; }
export interface Shift { id: string; user_id: string; user_name: string; role: string; department: string; date: string; start_time: string; end_time: string; status: 'scheduled' | 'clocked_in' | 'clocked_out' | 'absent'; clock_in_time?: string; clock_out_time?: string; notes?: string; }
export interface GuestFeedback { id: string; guest_name: string; room_number?: string; rating: number; category: string; comment: string; staff_response?: string; created_at: string; replied: boolean; }
export interface StaffAnnouncement { id: string; title: string; body: string; priority: 'low' | 'normal' | 'urgent'; target_departments: string[]; author: string; author_id: string; created_at: string; pinned: boolean; }
export interface CorporateAccount { id: string; company_name: string; contact_person: string; email: string; phone: string; address: string; credit_limit: number; current_balance: number; payment_terms: number; status: 'active' | 'suspended'; created_at: string; }
export interface RoleDefinition { id: string; name: string; label: string; permissions: string[]; color: string; description: string; }
export interface CurrencySettings {
  symbol: string;
  code: string;
  name: string;
  position: 'before' | 'after';
  decimal_separator: string;
  thousands_separator: string;
  decimal_places: number;
}

export const CURRENCY_PRESETS: CurrencySettings[] = [
  { symbol: '$', code: 'USD', name: 'US Dollar', position: 'before', decimal_separator: '.', thousands_separator: ',', decimal_places: 2 },
  { symbol: 'Tsh', code: 'TZS', name: 'Tanzanian Shilling', position: 'before', decimal_separator: '.', thousands_separator: ',', decimal_places: 0 },
  { symbol: 'KSh', code: 'KES', name: 'Kenyan Shilling', position: 'before', decimal_separator: '.', thousands_separator: ',', decimal_places: 2 },
  { symbol: 'UGX', code: 'UGX', name: 'Ugandan Shilling', position: 'before', decimal_separator: '.', thousands_separator: ',', decimal_places: 0 },
  { symbol: '€', code: 'EUR', name: 'Euro', position: 'before', decimal_separator: ',', thousands_separator: '.', decimal_places: 2 },
  { symbol: '£', code: 'GBP', name: 'British Pound', position: 'before', decimal_separator: '.', thousands_separator: ',', decimal_places: 2 },
  { symbol: '¥', code: 'JPY', name: 'Japanese Yen', position: 'before', decimal_separator: '.', thousands_separator: ',', decimal_places: 0 },
  { symbol: '₦', code: 'NGN', name: 'Nigerian Naira', position: 'before', decimal_separator: '.', thousands_separator: ',', decimal_places: 2 },
  { symbol: 'ZAR', code: 'ZAR', name: 'South African Rand', position: 'before', decimal_separator: '.', thousands_separator: ',', decimal_places: 2 },
  { symbol: 'RWF', code: 'RWF', name: 'Rwandan Franc', position: 'before', decimal_separator: '.', thousands_separator: ',', decimal_places: 0 },
  { symbol: 'MZN', code: 'MZN', name: 'Mozambican Metical', position: 'before', decimal_separator: '.', thousands_separator: ',', decimal_places: 2 },
  { symbol: '元', code: 'CNY', name: 'Chinese Yuan', position: 'before', decimal_separator: '.', thousands_separator: ',', decimal_places: 2 },
  { symbol: '₹', code: 'INR', name: 'Indian Rupee', position: 'before', decimal_separator: '.', thousands_separator: ',', decimal_places: 2 },
];

// ─── Seed master data ─────────────────────────────────────────────────────────
const SEED_CATEGORIES: ItemCategory[] = [
  { id: 'cat1', name: 'Food', description: 'Kitchen ingredients and food items', color: '#52B788' },
  { id: 'cat2', name: 'Beverages', description: 'All drinks and liquids', color: '#4A8FD4' },
  { id: 'cat3', name: 'Cleaning Supplies', description: 'Detergents, disinfectants, cleaning tools', color: '#F59E0B' },
  { id: 'cat4', name: 'Room Supplies', description: 'Toiletries, linen, amenities', color: '#C5A84A' },
  { id: 'cat5', name: 'Office Supplies', description: 'Stationery, printer consumables', color: '#A855F7' },
  { id: 'cat6', name: 'Laundry Supplies', description: 'Detergents and laundry equipment', color: '#06B6D4' },
  { id: 'cat7', name: 'Equipment', description: 'Machines, tools and equipment', color: '#EF4444' },
];
const SEED_UNITS: Unit[] = [
  { id: 'u1', name: 'Bag', abbreviation: 'bag' },
  { id: 'u2', name: 'Bottle', abbreviation: 'btl' },
  { id: 'u3', name: 'Box', abbreviation: 'box' },
  { id: 'u4', name: 'Crate', abbreviation: 'crt' },
  { id: 'u5', name: 'Drum', abbreviation: 'drm' },
  { id: 'u6', name: 'Jerrycan', abbreviation: 'jrn' },
  { id: 'u7', name: 'Kilogram', abbreviation: 'kg' },
  { id: 'u8', name: 'Litre', abbreviation: 'L' },
  { id: 'u9', name: 'Pack', abbreviation: 'pk' },
  { id: 'u10', name: 'Piece', abbreviation: 'pc' },
  { id: 'u11', name: 'Ream', abbreviation: 'rm' },
  { id: 'u12', name: 'Roll', abbreviation: 'rl' },
  { id: 'u13', name: 'Set', abbreviation: 'set' },
  { id: 'u14', name: 'Tube', abbreviation: 'tub' },
];
const SEED_SUPPLIERS: Supplier[] = [
  { id: 's1', name: 'Azam Mills', email: 'orders@azammills.co.tz', phone: '+255 22 211 0001', address: 'Industrial Area, Dar es Salaam', category: 'Food' },
  { id: 's2', name: 'EABL (East African Breweries)', email: 'sales@eabl.com', phone: '+255 22 211 0002', address: 'Ubungo, Dar es Salaam', category: 'Beverages' },
  { id: 's3', name: 'Unilever Tanzania', email: 'trade@unilever.co.tz', phone: '+255 22 211 0003', address: 'Posta, Dar es Salaam', category: 'Cleaning Supplies' },
  { id: 's4', name: 'Kilimanjaro Water', email: 'supply@kilimwater.co.tz', phone: '+255 22 211 0004', address: 'Arusha, Tanzania', category: 'Beverages' },
  { id: 's5', name: 'TextilePro', email: 'orders@textilepro.co.tz', phone: '+255 22 211 0005', address: 'Kariakoo, Dar es Salaam', category: 'Room Supplies' },
  { id: 's6', name: 'Africafe', email: 'sales@africafe.co.tz', phone: '+255 22 211 0006', address: 'Moshi, Tanzania', category: 'Food' },
  { id: 's7', name: 'OfficeKing', email: 'supply@officeking.co.tz', phone: '+255 22 211 0007', address: 'Masaki, Dar es Salaam', category: 'Office Supplies' },
  { id: 's8', name: 'Dettol Pro Tanzania', email: 'trade@dettolpro.co.tz', phone: '+255 22 211 0008', address: 'Mikocheni, Dar es Salaam', category: 'Cleaning Supplies' },
];
const SEED_DEPARTMENTS: Department[] = [
  { id: 'd1', name: 'Kitchen', head: 'Chef Ahmed', description: 'Food preparation and culinary operations' },
  { id: 'd2', name: 'Bar', head: 'Maria Santos', description: 'Drinks service and bar management' },
  { id: 'd3', name: 'Housekeeping', head: 'Sarah Mwangi', description: 'Rooms cleaning and maintenance' },
  { id: 'd4', name: 'Front Desk', head: 'Amina Hassan', description: 'Reception, check-in/out and reservations' },
  { id: 'd5', name: 'Restaurant', head: 'Grace Odinga', description: 'Food service and table management' },
  { id: 'd6', name: 'Administration', head: 'James Kamau', description: 'Management, HR and general admin' },
  { id: 'd7', name: 'Recreation', head: 'Trainer Mike', description: 'Gym, pool, spa and recreational facilities' },
  { id: 'd8', name: 'Laundry', head: 'Jane Doe', description: 'Laundry processing and delivery' },
  { id: 'd9', name: 'Security', head: 'James Osei', description: 'Property security and access control' },
  { id: 'd10', name: 'IT', head: 'Tech Lead', description: 'Information technology and systems' },
  { id: 'd11', name: 'Conference', head: 'Events Team', description: 'Conference hall and event management' },
  { id: 'd12', name: 'Supermarket', head: 'Fatuma Ali', description: 'In-house supermarket operations' },
  { id: 'd13', name: 'Tours', head: 'John Osei', description: 'Tour packages and excursions' },
];
const SEED_WEBSITE_CONTENT: WebsiteContent = {
  hero_title: 'Where Luxury Meets Excellence',
  hero_subtitle: 'Experience world-class hospitality, dining, and recreation in an atmosphere of refined elegance.',
  hero_cta_primary: 'Book Now',
  hero_cta_secondary: 'Explore Services',
  about_title: 'About Nguzo Camp',
  about_subtitle: 'A Legacy of Excellence Since 1995',
  about_desc: 'Nguzo Camp Hotels & Resorts has been redefining luxury hospitality for nearly three decades. Our commitment to excellence, personalized service, and unforgettable experiences sets us apart.',
  hotel_name: 'Nguzo Camp Hotel & Resort',
  hotel_tagline: 'Est. 1995',
  primary_color: '#C5A84A',
  accent_color: '#1A2744',
  services_enabled: ['bar', 'restaurant', 'rooms', 'recreation', 'conference', 'supermarket', 'laundry', 'stadium', 'tours'],
  nav_items_enabled: ['home', 'about', 'services', 'menu', 'rooms', 'gallery', 'contact'],
  gallery_images: [
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=400&fit=crop',
    'https://images.unsplash.com/photo-1575444758702-4a6b9222336e?w=600&h=400&fit=crop',
  ],
};

// ─── Seed data for new entities ────────────────────────────────────────────
const SEED_PURCHASE_ORDERS: PurchaseOrder[] = [
  { id: 'po1', supplier_id: 's2', supplier_name: 'EABL', items: [{ name: 'Tusker Lager 24-pack', qty: 30, unit: 'Crate', unit_price: 48 }], total: 1440, status: 'received', requested_by: 'Sarah Wanjiku', created_at: '2026-06-05', expected_date: '2026-06-10', notes: 'Monthly restock', department: 'Bar', received_at: '2026-06-10' },
  { id: 'po2', supplier_id: 's1', supplier_name: 'Azam Mills', items: [{ name: 'Basmati Rice 50kg', qty: 20, unit: 'Bag', unit_price: 35 }, { name: 'Cooking Oil 20L', qty: 10, unit: 'Jerrycan', unit_price: 28 }], total: 980, status: 'sent', requested_by: 'Sarah Wanjiku', created_at: '2026-06-09', expected_date: '2026-06-14', notes: '', department: 'Kitchen' },
  { id: 'po3', supplier_id: 's5', supplier_name: 'TextilePro', items: [{ name: 'Bed Linen Set', qty: 30, unit: 'Set', unit_price: 45 }], total: 1350, status: 'draft', requested_by: 'Admin', created_at: '2026-06-11', expected_date: '2026-06-20', notes: 'Annual linen refresh', department: 'Housekeeping' },
];
const SEED_LOST_FOUND: LostFoundItem[] = [
  { id: 'lf1', description: 'Black leather wallet with credit cards', location: 'Restaurant Table 3', found_by: 'Grace Odinga', found_at: '2026-06-10T13:00:00', status: 'unclaimed', photo_desc: 'Small black wallet, Visa card visible' },
  { id: 'lf2', description: 'Samsung Galaxy S24 phone (blue case)', location: 'Swimming Pool', found_by: 'Swimming Guide', found_at: '2026-06-11T09:30:00', status: 'claimed', guest_name: 'Robert Chen', room_number: '202', claimed_at: '2026-06-11T11:00:00' },
  { id: 'lf3', description: 'Gold necklace with heart pendant', location: 'Spa/Massage Room', found_by: 'Sophia (Masseuse)', found_at: '2026-06-09T16:00:00', status: 'unclaimed', photo_desc: 'Gold chain ~40cm, heart pendant with small diamond' },
];
const SEED_SHIFTS: Shift[] = [
  { id: 'sh1', user_id: 'u3', user_name: 'Amina Hassan', role: 'receptionist', department: 'Front Desk', date: '2026-06-11', start_time: '07:00', end_time: '15:00', status: 'clocked_in', clock_in_time: '07:02' },
  { id: 'sh2', user_id: 'u5', user_name: 'Grace Odinga', role: 'waiter', department: 'Restaurant', date: '2026-06-11', start_time: '10:00', end_time: '22:00', status: 'clocked_in', clock_in_time: '10:05' },
  { id: 'sh3', user_id: 'u6', user_name: 'Chef Ahmed', role: 'cook', department: 'Kitchen', date: '2026-06-11', start_time: '06:00', end_time: '14:00', status: 'clocked_out', clock_in_time: '06:00', clock_out_time: '14:10' },
  { id: 'sh4', user_id: 'u4', user_name: 'Peter Mwangi', role: 'cashier', department: 'Front Desk', date: '2026-06-11', start_time: '08:00', end_time: '16:00', status: 'scheduled' },
];
const SEED_FEEDBACK: GuestFeedback[] = [
  { id: 'gf1', guest_name: 'John Smith', room_number: '101', rating: 5, category: 'Room Comfort', comment: 'Excellent stay! The room was immaculate and the bed was incredibly comfortable. Will definitely return.', created_at: '2026-06-11T08:00:00', replied: false },
  { id: 'gf2', guest_name: 'Robert Chen', room_number: '202', rating: 4, category: 'Restaurant', comment: 'Great food quality but service was a bit slow during dinner. The lobster was outstanding though.', staff_response: 'Thank you for your feedback! We are working on improving our service speed.', created_at: '2026-06-10T20:00:00', replied: true },
  { id: 'gf3', guest_name: 'Dr. Nkrumah', room_number: '302', rating: 5, category: 'Overall Experience', comment: 'Perfect in every way. The staff went above and beyond to make my stay special. Five stars!', created_at: '2026-06-09T09:00:00', replied: false },
];
const SEED_ANNOUNCEMENTS: StaffAnnouncement[] = [
  { id: 'sa1', title: 'VIP Guest Arrival — Ambassador Williams', body: 'Ambassador Williams (Room 401) is a diplomatic VIP. Please ensure highest service standards at all times. His checkout is June 18.', priority: 'urgent', target_departments: ['Front Desk', 'Restaurant', 'Housekeeping', 'Kitchen'], author: 'James Kamau', author_id: 'u2', created_at: '2026-06-08T08:00:00', pinned: true },
  { id: 'sa2', title: 'New Menu Items Available From Monday', body: 'The kitchen has added 5 new local cuisine items to the menu starting June 15. Please familiarize yourselves with the new items.', priority: 'normal', target_departments: ['Restaurant', 'Bar', 'Kitchen'], author: 'Chef Ahmed', author_id: 'u6', created_at: '2026-06-10T14:00:00', pinned: false },
];
const SEED_CORPORATE_ACCOUNTS: CorporateAccount[] = [
  { id: 'ca1', company_name: 'TanzaniaBank Ltd', contact_person: 'Mr. Juma Mwalimu', email: 'events@tanzaniabank.co.tz', phone: '+255 22 211 0100', address: 'Samora Ave, Dar es Salaam', credit_limit: 10000, current_balance: 2400, payment_terms: 30, status: 'active', created_at: '2025-01-15' },
  { id: 'ca2', company_name: 'Kibo Capital', contact_person: 'Ms. Amina Kibo', email: 'admin@kibocapital.com', phone: '+255 22 211 0200', address: 'Masaki, Dar es Salaam', credit_limit: 5000, current_balance: 350, payment_terms: 30, status: 'active', created_at: '2025-03-20' },
];
const SEED_ROLES: RoleDefinition[] = [
  { id: 'role1', name: 'super_admin', label: 'Super Admin', permissions: ['*'], color: '#EF4444', description: 'Full system access. All modules, all branches, all hotels.' },
  { id: 'role2', name: 'owner', label: 'Owner', permissions: ['*'], color: '#C5A84A', description: 'Hotel owner with full access to their hotels.' },
  { id: 'role3', name: 'manager', label: 'Manager', permissions: ['overview','reception','cashier','restaurant','kitchen','bar','rooms','recreation','conference','stadium','laundry','supermarket','tours','inventory','accounting','reports','users','settings','maintenance','guest_crm','procurement'], color: '#4A8FD4', description: 'Branch manager with full operational access.' },
  { id: 'role4', name: 'receptionist', label: 'Receptionist', permissions: ['overview','reception','rooms','guest_crm'], color: '#52B788', description: 'Front desk check-in/out and reservations.' },
  { id: 'role5', name: 'cashier', label: 'Cashier', permissions: ['overview','cashier','reports'], color: '#06B6D4', description: 'Payment processing and receipts.' },
  { id: 'role6', name: 'accountant', label: 'Accountant', permissions: ['overview','accounting','reports','inventory','procurement'], color: '#F59E0B', description: 'Financial management and reporting.' },
  { id: 'role7', name: 'stock_manager', label: 'Stock Manager', permissions: ['overview','inventory','reports','procurement'], color: '#84CC16', description: 'Inventory and stock management.' },
  { id: 'role8', name: 'waiter', label: 'Waiter/Waitress', permissions: ['overview','restaurant'], color: '#FB923C', description: 'Table service and order management.' },
  { id: 'role9', name: 'cook', label: 'Cook/Chef', permissions: ['overview','kitchen'], color: '#EF4444', description: 'Kitchen food preparation queue.' },
  { id: 'role10', name: 'bartender', label: 'Bartender', permissions: ['overview','bar'], color: '#A855F7', description: 'Bar drinks preparation and service.' },
  { id: 'role11', name: 'room_service', label: 'Room Service', permissions: ['overview','rooms','restaurant','bar','maintenance'], color: '#4A8FD4', description: 'In-room service and housekeeping coordination.' },
  { id: 'role12', name: 'cleaner', label: 'Cleaner', permissions: ['overview','rooms','maintenance'], color: '#6B7280', description: 'Housekeeping and cleaning duties.' },
  { id: 'role13', name: 'gym_trainer', label: 'Gym Trainer', permissions: ['overview','recreation'], color: '#52B788', description: 'Gym facility and personal training.' },
  { id: 'role14', name: 'tour_guide', label: 'Tour Guide', permissions: ['overview','tours'], color: '#52B788', description: 'Tour operations and guest guiding.' },
  { id: 'role15', name: 'supermarket_seller', label: 'Supermarket Seller', permissions: ['overview','supermarket'], color: '#C5A84A', description: 'Supermarket POS and sales.' },
];

// ─── Context shape ─────────────────────────────────────────────────────────
interface DB {
  rooms: Room[]; setRooms: React.Dispatch<React.SetStateAction<Room[]>>;
  tables: Table[]; setTables: React.Dispatch<React.SetStateAction<Table[]>>;
  inventory: InventoryItem[]; setInventory: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  categories: ItemCategory[]; setCategories: React.Dispatch<React.SetStateAction<ItemCategory[]>>;
  units: Unit[]; setUnits: React.Dispatch<React.SetStateAction<Unit[]>>;
  suppliers: Supplier[]; setSuppliers: React.Dispatch<React.SetStateAction<Supplier[]>>;
  departments: Department[]; setDepartments: React.Dispatch<React.SetStateAction<Department[]>>;
  guests: Guest[]; setGuests: React.Dispatch<React.SetStateAction<Guest[]>>;
  bookings: Booking[]; setBookings: React.Dispatch<React.SetStateAction<Booking[]>>;
  orders: Order[]; setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  transactions: Transaction[]; setTransactions: React.Dispatch<React.SetStateAction<Transaction[]>>;
  laundryItems: LaundryItem[]; setLaundryItems: React.Dispatch<React.SetStateAction<LaundryItem[]>>;
  recreationSessions: RecreationSession[]; setRecreationSessions: React.Dispatch<React.SetStateAction<RecreationSession[]>>;
  conferenceHalls: ConferenceHall[]; setConferenceHalls: React.Dispatch<React.SetStateAction<ConferenceHall[]>>;
  conferenceBookings: ConferenceBooking[]; setConferenceBookings: React.Dispatch<React.SetStateAction<ConferenceBooking[]>>;
  stadiumVenues: typeof STADIUM_VENUES; setStadiumVenues: React.Dispatch<React.SetStateAction<typeof STADIUM_VENUES>>;
  stadiumEvents: StadiumEvent[]; setStadiumEvents: React.Dispatch<React.SetStateAction<StadiumEvent[]>>;
  tourPackages: TourPackage[]; setTourPackages: React.Dispatch<React.SetStateAction<TourPackage[]>>;
  tourBookings: TourBooking[]; setTourBookings: React.Dispatch<React.SetStateAction<TourBooking[]>>;
  supermarketProducts: SupermarketProduct[]; setSupermarketProducts: React.Dispatch<React.SetStateAction<SupermarketProduct[]>>;
  messages: ContactMessage[]; setMessages: React.Dispatch<React.SetStateAction<ContactMessage[]>>;
  sysNotifications: SystemNotification[]; setSysNotifications: React.Dispatch<React.SetStateAction<SystemNotification[]>>;
  websiteContent: WebsiteContent; setWebsiteContent: React.Dispatch<React.SetStateAction<WebsiteContent>>;
  auditLog: AuditEntry[]; addAuditEntry: (entry: Omit<AuditEntry, 'id' | 'timestamp' | 'ip'>) => void;
  clientBookings: ClientBookingRequest[]; setClientBookings: React.Dispatch<React.SetStateAction<ClientBookingRequest[]>>;
  menuItems: typeof MENU_ITEMS; setMenuItems: React.Dispatch<React.SetStateAction<typeof MENU_ITEMS>>;
  monthlyRevenue: typeof MONTHLY_REVENUE; setMonthlyRevenue: React.Dispatch<React.SetStateAction<typeof MONTHLY_REVENUE>>;
  purchaseOrders: PurchaseOrder[]; setPurchaseOrders: React.Dispatch<React.SetStateAction<PurchaseOrder[]>>;
  lostFoundItems: LostFoundItem[]; setLostFoundItems: React.Dispatch<React.SetStateAction<LostFoundItem[]>>;
  shifts: Shift[]; setShifts: React.Dispatch<React.SetStateAction<Shift[]>>;
  guestFeedback: GuestFeedback[]; setGuestFeedback: React.Dispatch<React.SetStateAction<GuestFeedback[]>>;
  staffAnnouncements: StaffAnnouncement[]; setStaffAnnouncements: React.Dispatch<React.SetStateAction<StaffAnnouncement[]>>;
  corporateAccounts: CorporateAccount[]; setCorporateAccounts: React.Dispatch<React.SetStateAction<CorporateAccount[]>>;
  roleDefinitions: RoleDefinition[]; setRoleDefinitions: React.Dispatch<React.SetStateAction<RoleDefinition[]>>;
  currency: CurrencySettings; setCurrency: React.Dispatch<React.SetStateAction<CurrencySettings>>;
  // Auto-notification dispatch
  dispatchAutoNotification: (event: AutoNotifEvent) => void;
  getOccupiedRooms: () => Room[];
}

type AutoNotifEvent =
  | { type: 'food_order_created'; detail: string }
  | { type: 'drink_order_created'; detail: string }
  | { type: 'order_ready'; detail: string }
  | { type: 'low_stock'; detail: string }
  | { type: 'payment_received'; detail: string }
  | { type: 'new_booking'; detail: string }
  | { type: 'check_in'; detail: string }
  | { type: 'check_out'; detail: string }
  | { type: 'room_service'; detail: string };

const AUTO_NOTIF_CONFIG: Record<string, { title: string; roles: UserRole[] | 'all'; type: 'info' | 'success' | 'warning' | 'error' }> = {
  food_order_created: { title: '🍽️ New Food Order', roles: ['cook', 'manager', 'owner', 'super_admin'], type: 'info' },
  drink_order_created: { title: '🍹 New Drink Order', roles: ['bartender', 'manager', 'owner', 'super_admin'], type: 'info' },
  order_ready: { title: '✅ Order Ready', roles: ['waiter', 'room_service', 'manager', 'super_admin'], type: 'success' },
  low_stock: { title: '⚠️ Low Stock Alert', roles: ['stock_manager', 'manager', 'owner', 'super_admin'], type: 'warning' },
  payment_received: { title: '💳 Payment Received', roles: ['accountant', 'manager', 'owner', 'super_admin'], type: 'success' },
  new_booking: { title: '🛏️ New Booking', roles: ['receptionist', 'room_service', 'manager', 'owner', 'super_admin'], type: 'info' },
  check_in: { title: '🔑 Guest Checked In', roles: ['room_service', 'manager', 'owner', 'super_admin'], type: 'info' },
  check_out: { title: '🚪 Guest Checked Out', roles: ['room_service', 'manager', 'owner', 'super_admin'], type: 'info' },
  room_service: { title: '🛎️ Room Service Request', roles: ['room_service', 'manager', 'super_admin'], type: 'info' },
};

const DatabaseContext = createContext<DB | null>(null);

function loadOrSeed<T>(key: string, seed: T): T {
  try {
    const saved = localStorage.getItem(`gl_${key}`);
    if (saved) return JSON.parse(saved) as T;
  } catch {}
  return seed;
}

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [rooms, setRooms] = useState<Room[]>(() => loadOrSeed('rooms', ROOMS));
  const [tables, setTables] = useState<Table[]>(() => loadOrSeed('tables', TABLES));
  const [inventory, setInventory] = useState<InventoryItem[]>(() => loadOrSeed('inventory', INVENTORY));
  const [categories, setCategories] = useState<ItemCategory[]>(() => loadOrSeed('categories', SEED_CATEGORIES));
  const [units, setUnits] = useState<Unit[]>(() => loadOrSeed('units', SEED_UNITS));
  const [suppliers, setSuppliers] = useState<Supplier[]>(() => loadOrSeed('suppliers', SEED_SUPPLIERS));
  const [departments, setDepartments] = useState<Department[]>(() => loadOrSeed('departments', SEED_DEPARTMENTS));
  const [guests, setGuests] = useState<Guest[]>(() => loadOrSeed('guests', []));
  const [bookings, setBookings] = useState<Booking[]>(() => loadOrSeed('bookings', BOOKINGS));
  const [orders, setOrders] = useState<Order[]>(() => loadOrSeed('orders', ORDERS));
  const [transactions, setTransactions] = useState<Transaction[]>(() => loadOrSeed('transactions', []));
  const [laundryItems, setLaundryItems] = useState<LaundryItem[]>(() => loadOrSeed('laundry', LAUNDRY_ITEMS));
  const [recreationSessions, setRecreationSessions] = useState<RecreationSession[]>(() => loadOrSeed('recreation', RECREATION_SESSIONS));
  const [conferenceHalls, setConferenceHalls] = useState<ConferenceHall[]>(() => loadOrSeed('confHalls', CONFERENCE_HALLS));
  const [conferenceBookings, setConferenceBookings] = useState<ConferenceBooking[]>(() => loadOrSeed('confBookings', [
    { id: 'cb1', hall_id: 'ch1', hall_name: 'Diamond Hall', organizer: 'TanzaniaBank Ltd', event_name: 'Annual Strategy Meeting 2026', start: '2026-06-11T08:00', end: '2026-06-12T18:00', participants: 250, booking_type: 'full_hall', amount: 2400, status: 'occupied', created_by: 'u3' },
  ]));
  const [stadiumVenues, setStadiumVenues] = useState(() => loadOrSeed('stadiumVenues', STADIUM_VENUES));
  const [stadiumEvents, setStadiumEvents] = useState<StadiumEvent[]>(() => loadOrSeed('stadiumEvents', [
    { id: 'se1', venue_id: 'sv2', venue_name: 'Indoor Sports Hall', event_name: 'Basketball Finals 2026', event_type: 'Sports', organizer: 'Tanzania Basketball Federation', date: '2026-06-11', start_time: '14:00', end_time: '20:00', capacity: 2000, tickets_sold: 1780, ticket_price: 10, status: 'event_ongoing', created_by: 'u2' },
    { id: 'se2', venue_id: 'sv1', venue_name: 'Grand Arena', event_name: 'Diamond Jubilee Concert', event_type: 'Concert', organizer: 'Starlight Events', date: '2026-06-20', start_time: '18:00', end_time: '23:00', capacity: 10000, tickets_sold: 6500, ticket_price: 25, status: 'scheduled', created_by: 'u2' },
  ]));
  const [tourPackages, setTourPackages] = useState<TourPackage[]>(() => loadOrSeed('tourPkgs', TOUR_PACKAGES));
  const [tourBookings, setTourBookings] = useState<TourBooking[]>(() => loadOrSeed('tourBookings', TOUR_BOOKINGS));
  const [supermarketProducts, setSupermarketProducts] = useState<SupermarketProduct[]>(() => loadOrSeed('smProducts', []));
  const [messages, setMessages] = useState<ContactMessage[]>(() => loadOrSeed('messages', []));
  const [sysNotifications, setSysNotifications] = useState<SystemNotification[]>(() => loadOrSeed('sysNotifs', [
    { id: 'sn1', title: '🛏️ New Booking', message: 'Room 201 reserved by Maria Johnson for Jun 12-16', type: 'info', target_roles: ['receptionist', 'room_service', 'manager', 'owner', 'super_admin'], created_by: 'System', created_at: new Date().toISOString(), read_by: [] },
    { id: 'sn2', title: '⚠️ Low Stock Alert', message: 'Printer Paper (A4) is below minimum threshold', type: 'warning', target_roles: ['stock_manager', 'manager', 'owner', 'super_admin'], created_by: 'System', created_at: new Date().toISOString(), read_by: [] },
  ]));
  const [websiteContent, setWebsiteContent] = useState<WebsiteContent>(() => loadOrSeed('websiteContent', SEED_WEBSITE_CONTENT));
  const [auditLog, setAuditLog] = useState<AuditEntry[]>(() => loadOrSeed('auditLog', AUDIT_LOGS.map(l => ({ ...l, user_id: 'u1', module: l.action.split('_')[0] }))));
  const [clientBookings, setClientBookings] = useState<ClientBookingRequest[]>(() => loadOrSeed('clientBookings', []));
  const [menuItems, setMenuItems] = useState(() => loadOrSeed('menuItems', MENU_ITEMS));
  const [monthlyRevenue, setMonthlyRevenue] = useState(() => loadOrSeed('monthlyRevenue', MONTHLY_REVENUE));
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(() => loadOrSeed('purchaseOrders', SEED_PURCHASE_ORDERS));
  const [lostFoundItems, setLostFoundItems] = useState<LostFoundItem[]>(() => loadOrSeed('lostFound', SEED_LOST_FOUND));
  const [shifts, setShifts] = useState<Shift[]>(() => loadOrSeed('shifts', SEED_SHIFTS));
  const [guestFeedback, setGuestFeedback] = useState<GuestFeedback[]>(() => loadOrSeed('guestFeedback', SEED_FEEDBACK));
  const [staffAnnouncements, setStaffAnnouncements] = useState<StaffAnnouncement[]>(() => loadOrSeed('staffAnnouncements', SEED_ANNOUNCEMENTS));
  const [corporateAccounts, setCorporateAccounts] = useState<CorporateAccount[]>(() => loadOrSeed('corporateAccounts', SEED_CORPORATE_ACCOUNTS));
  const [roleDefinitions, setRoleDefinitions] = useState<RoleDefinition[]>(() => loadOrSeed('roleDefinitions', SEED_ROLES));
  const [currency, setCurrency] = useState<CurrencySettings>(() => loadOrSeed('currency', CURRENCY_PRESETS[0]));

  // Persist all state to localStorage
  useEffect(() => { try { localStorage.setItem('gl_rooms', JSON.stringify(rooms)); } catch {} }, [rooms]);
  useEffect(() => { try { localStorage.setItem('gl_tables', JSON.stringify(tables)); } catch {} }, [tables]);
  useEffect(() => { try { localStorage.setItem('gl_inventory', JSON.stringify(inventory)); } catch {} }, [inventory]);
  useEffect(() => { try { localStorage.setItem('gl_categories', JSON.stringify(categories)); } catch {} }, [categories]);
  useEffect(() => { try { localStorage.setItem('gl_units', JSON.stringify(units)); } catch {} }, [units]);
  useEffect(() => { try { localStorage.setItem('gl_suppliers', JSON.stringify(suppliers)); } catch {} }, [suppliers]);
  useEffect(() => { try { localStorage.setItem('gl_departments', JSON.stringify(departments)); } catch {} }, [departments]);
  useEffect(() => { try { localStorage.setItem('gl_guests', JSON.stringify(guests)); } catch {} }, [guests]);
  useEffect(() => { try { localStorage.setItem('gl_bookings', JSON.stringify(bookings)); } catch {} }, [bookings]);
  useEffect(() => { try { localStorage.setItem('gl_orders', JSON.stringify(orders)); } catch {} }, [orders]);
  useEffect(() => { try { localStorage.setItem('gl_transactions', JSON.stringify(transactions)); } catch {} }, [transactions]);
  useEffect(() => { try { localStorage.setItem('gl_laundry', JSON.stringify(laundryItems)); } catch {} }, [laundryItems]);
  useEffect(() => { try { localStorage.setItem('gl_recreation', JSON.stringify(recreationSessions)); } catch {} }, [recreationSessions]);
  useEffect(() => { try { localStorage.setItem('gl_confHalls', JSON.stringify(conferenceHalls)); } catch {} }, [conferenceHalls]);
  useEffect(() => { try { localStorage.setItem('gl_confBookings', JSON.stringify(conferenceBookings)); } catch {} }, [conferenceBookings]);
  useEffect(() => { try { localStorage.setItem('gl_stadiumVenues', JSON.stringify(stadiumVenues)); } catch {} }, [stadiumVenues]);
  useEffect(() => { try { localStorage.setItem('gl_stadiumEvents', JSON.stringify(stadiumEvents)); } catch {} }, [stadiumEvents]);
  useEffect(() => { try { localStorage.setItem('gl_tourPkgs', JSON.stringify(tourPackages)); } catch {} }, [tourPackages]);
  useEffect(() => { try { localStorage.setItem('gl_tourBookings', JSON.stringify(tourBookings)); } catch {} }, [tourBookings]);
  useEffect(() => { try { localStorage.setItem('gl_smProducts', JSON.stringify(supermarketProducts)); } catch {} }, [supermarketProducts]);
  useEffect(() => { try { localStorage.setItem('gl_messages', JSON.stringify(messages)); } catch {} }, [messages]);
  useEffect(() => { try { localStorage.setItem('gl_sysNotifs', JSON.stringify(sysNotifications)); } catch {} }, [sysNotifications]);
  useEffect(() => { try { localStorage.setItem('gl_websiteContent', JSON.stringify(websiteContent)); } catch {} }, [websiteContent]);
  useEffect(() => { try { localStorage.setItem('gl_auditLog', JSON.stringify(auditLog)); } catch {} }, [auditLog]);
  useEffect(() => { try { localStorage.setItem('gl_clientBookings', JSON.stringify(clientBookings)); } catch {} }, [clientBookings]);
  useEffect(() => { try { localStorage.setItem('gl_menuItems', JSON.stringify(menuItems)); } catch {} }, [menuItems]);
  useEffect(() => { try { localStorage.setItem('gl_monthlyRevenue', JSON.stringify(monthlyRevenue)); } catch {} }, [monthlyRevenue]);
  useEffect(() => { try { localStorage.setItem('gl_purchaseOrders', JSON.stringify(purchaseOrders)); } catch {} }, [purchaseOrders]);
  useEffect(() => { try { localStorage.setItem('gl_lostFound', JSON.stringify(lostFoundItems)); } catch {} }, [lostFoundItems]);
  useEffect(() => { try { localStorage.setItem('gl_shifts', JSON.stringify(shifts)); } catch {} }, [shifts]);
  useEffect(() => { try { localStorage.setItem('gl_guestFeedback', JSON.stringify(guestFeedback)); } catch {} }, [guestFeedback]);
  useEffect(() => { try { localStorage.setItem('gl_staffAnnouncements', JSON.stringify(staffAnnouncements)); } catch {} }, [staffAnnouncements]);
  useEffect(() => { try { localStorage.setItem('gl_corporateAccounts', JSON.stringify(corporateAccounts)); } catch {} }, [corporateAccounts]);
  useEffect(() => { try { localStorage.setItem('gl_roleDefinitions', JSON.stringify(roleDefinitions)); } catch {} }, [roleDefinitions]);
  useEffect(() => { try { localStorage.setItem('gl_currency', JSON.stringify(currency)); } catch {} }, [currency]);

  const notifIdRef = useRef(200);

  const addAuditEntry = useCallback((entry: Omit<AuditEntry, 'id' | 'timestamp' | 'ip'>) => {
    const newEntry: AuditEntry = {
      ...entry,
      id: `ae-${Date.now()}`,
      timestamp: new Date().toISOString(),
      ip: `192.168.1.${Math.floor(Math.random() * 200) + 10}`,
    };
    setAuditLog(prev => [newEntry, ...prev].slice(0, 500));
  }, []);

  const dispatchAutoNotification = useCallback((event: AutoNotifEvent) => {
    const cfg = AUTO_NOTIF_CONFIG[event.type];
    if (!cfg) return;
    const notif: SystemNotification = {
      id: `sn-${++notifIdRef.current}-${Date.now()}`,
      title: cfg.title,
      message: event.detail,
      type: cfg.type,
      target_roles: cfg.roles,
      created_by: 'System',
      created_at: new Date().toISOString(),
      read_by: [],
    };
    setSysNotifications(prev => [notif, ...prev]);
  }, []);

  const getOccupiedRooms = useCallback(() => rooms.filter(r => r.status === 'occupied'), [rooms]);

  return (
    <DatabaseContext.Provider value={{
      rooms, setRooms, tables, setTables, inventory, setInventory,
      categories, setCategories, units, setUnits, suppliers, setSuppliers,
      departments, setDepartments, guests, setGuests, bookings, setBookings,
      orders, setOrders, transactions, setTransactions, laundryItems, setLaundryItems,
      recreationSessions, setRecreationSessions, conferenceHalls, setConferenceHalls,
      conferenceBookings, setConferenceBookings, stadiumVenues, setStadiumVenues,
      stadiumEvents, setStadiumEvents, tourPackages, setTourPackages,
      tourBookings, setTourBookings, supermarketProducts, setSupermarketProducts,
      messages, setMessages, sysNotifications, setSysNotifications,
      websiteContent, setWebsiteContent, auditLog, addAuditEntry,
      clientBookings, setClientBookings, menuItems, setMenuItems,
      monthlyRevenue, setMonthlyRevenue,
      purchaseOrders, setPurchaseOrders, lostFoundItems, setLostFoundItems,
      shifts, setShifts, guestFeedback, setGuestFeedback,
      staffAnnouncements, setStaffAnnouncements, corporateAccounts, setCorporateAccounts,
      roleDefinitions, setRoleDefinitions,
      currency, setCurrency,
      dispatchAutoNotification, getOccupiedRooms,
    }}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDB() {
  const ctx = useContext(DatabaseContext);
  if (!ctx) throw new Error('useDB must be used within DatabaseProvider');
  return ctx;
}
