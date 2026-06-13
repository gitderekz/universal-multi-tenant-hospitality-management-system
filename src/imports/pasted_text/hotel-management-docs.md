Review these (raw documentation and improved documentation)technical project documentation implementation guide below and make it more perfect by add any missing details and improve it to the maximum production level

Then build the whole project ;

-->RAW IDEA DOCUMENTTION
Centralized micro-service system 
(I) INTRODUCTION 
1. Firstly visitors should meet beautiful pictured interactive Welcome website(frontend/welcome) with[home,about,services(bar,restaurant,rooms,recreations[gym,swimming,playgrounds,arcade,massage]conference-halls,supermarket,laundry,stadium,outing-tour),menu,rooms,gallery,contacts,login]
where client can do the following if they login 
- book rooms from /rooms page(if user click services/rooms should redirect to /rooms page)
- book conference hall from services/conference-hall page
- book stadium from services/stadium page
- book outing-tour from services/outing-tour page
- book recreations from services/recreations page
If client login they should be able to see their orders,bookings and payments

2. Secondly staff side(frontend/dashboard) 
After login to the main system user should meet role based [dashboard,side-menus,activities]



(II)MAIN SYSTEM BREAK DOWN
Universal hotel,lodge,bar and restaurant management system(micro-services)

-HOTEL/LODGE SERVICES SEGMENTS
bar
restaurant
rooms
recreations[gym,swimming,playgrounds,arcade,massage]
conference-halls
supermarket
laundry
stadium
outing-tour

-ROLES
receptionist
cashier
waiter&waitress
accountant
stock-manager
cook
cleaner[inside,outside,kitchen,laundry,general]
DJ
IT
security
manager
supermarket-seller
gym-trainer
masseuse
swimming-guider
tour-guider
client
admin-owner
system-developer-super-admin

-TYPES OF CLIENTS
in-client[the one who stays in the rooms and get other short services like (bar,restaurant,room,recreation,conference,supermarket,laundry,stadium-shows & out-tour)]
out-client[the one  who only comes for short services (bar,restaurant,recreation,conference,supermarket,laundry & stadium-shows) and leave]

-CORE MODULES (side navs)
1. Reception[
- receives clients
- process payments for [rooms,recreations,conference-hall,conference-entry-individual-coupon,stadium-hall,stadium-entry-individual-coupon,tour]
- printing receipt and coupons then handing out receipts and [coupon for conference and stadium entry]
- for recreations payment it should be under time constraint by capturing start-date-time and end-date-time which can be minutes,hours,days,weeks,months,year there should be service/job running to update status when the recreation end-time and reaches

]
2. Cashier[
- receives clients
- process payments for [rooms,recreations,conference-hall,conference-entry-individual-coupon,stadium-hall,stadium-entry-individual-coupon,tour]
- printing receipt and coupons then handing out receipts and [coupon for conference and stadium entry]
- 
]
3. Accountant[
- manage all accounting & finances.. [capital,income,expenditure/spending,profits] for overall company, each module and drill-down by time filter [start-end]
]
4. Stock-manager[
- manages all stock-in, stock-out,stock-remain
- manages all resources,goods,items,food,drinks,e.t.c throughout the entire system from resources used by reception,cashier,accountant,stock,restaurant,kitchen,bar,rooms,recreations,conference,stadiums,laundry,supermarket,outings to client. 
]
5. Restaurant[
- waiter&waitress receive/register orders of food and their table and pass/queue the food order to the kitchen module in real-time web-socket
- waiter&waitress deliver food order to the designated table
- waiter&waitress update ready food order from kitchen as delivered
- waiter&waitress receive/register orders of drinks and their table and pass/queue the drinks order to the bar module in real-time web-socket
- waiter&waitress deliver drinks order to the designated table
- waiter&waitress update ready drinks order from bar as delivered

]
6. Bar[
- the bar-maid/bar-clerk receives and process the pending restaurant drinks orders registered by waiter&waitress in queue
- the bar-maid/bar-clerk receives and process the pending room-service drinks orders registered by room-service in queue
- update processed drinks order as ready

]
7. Kitchen[
- the cook/chefs receives and process the pending restaurant food orders registered by waiter&waitress in queue
- the cook/chefs receives and process the pending room-service food orders registered by room-service in queue
- update processed food order as ready

]
8. Room-Service[
- manages all rooms with all status occupied and vacant(CRUD Operations)
- manage room food and drinks orders and updates for each room(CRUD)
- manage room cleanness status for each room daily (CRUD)
- manage room laundry status for each room daily(CRUD)
- manage room attributes status daily like soap,toothbrush,toothpaste,sleepers,towels,tissue,toilet-papers,e.t.c(CRUD)
]
9. Recreations management[
- Oversees each recreational segments
- Each recreational segment should be managed independently
- Oversee full records of each recreational segments filtered by time(start-end), status
- Monitor/Manage people currently participating in each recreational segment and their status

]
10. conference-halls management[
- Manage list of all conference halls whether they are occupied,booked or vacant
- Manage list of all occupations ever happened to a conference hall
- Manage list of all participants in conference halls for each occupation
]
12. laundry management[
- Manage list of all dirty laundries sent to laundry module tracked by which room they're from
- Update their statuses after cleaned&dried to clean
]
11. supermarket management[
- seller manage sells of items/goods registered by stock-manager towards supermarket module
- system should support (bulk checkout)multiple items checkout for single customer so that one receipt should include all items bought by single customer
- printing receipts for each customer after each single sales
- automatic updating stock item counts by deducting sold items
]
13. stadium management[
- Manage list of all stadiums whether they are occupied,booked or vacant
- Manage list of all occupations ever happened to a stadium
- Manage list of all participants in stadium for each occupation
]
14. outing-tour management[
- manage all tours considering transport,tour-guider,clients,places-of-visit,time-from-time-to,resources used and costs
]

**For any forgotten module and functionalities implement them 

-TECHNICAL STACK
common javascript
backend
nodejs
multer
sequelize
websocket
cors
jwt
mysql databse


frontend/welcome
frontend/dashboard
reactjs
axios
three.js
maplibre-gl

Features
light&dark mode
localization swahili,english,chinese,russian,french,spanish,portuggese
responsiveness&adaptaability across all screen devices

Due to growing&expansion of companies the system should support multiple hotels by single owner  

*END OF RAW DOCUMENTATION & REQUIREMENTS

----------------------------------------------------------

-->*IMPROVED DOCUMENTATION REQUIREMENTS GUIDE


The current document is a good business overview, but it is **not yet production-grade enough for an AI coding assistant to build the entire platform without making architectural assumptions**.

What's missing:

* Complete microservice boundaries
* Domain-driven data model
* API contracts
* Event architecture
* Authentication/authorization design
* Multi-tenancy architecture
* Payment architecture
* Booking workflow definitions
* Notification architecture
* Inventory architecture
* Accounting architecture
* Database standards
* Deployment architecture
* Logging/auditing
* Security requirements
* Reporting requirements
* Non-functional requirements
* Acceptance criteria

Below is the upgraded specification structure I would recommend.

---

# ENTERPRISE HOTEL, LODGE, BAR & RESTAURANT MANAGEMENT PLATFORM

## VERSION

v1.0 Enterprise Production Specification

---

# 1. PROJECT OVERVIEW

Develop a centralized multi-tenant hospitality management platform capable of managing:

* Hotels
* Lodges
* Resorts
* Bars
* Restaurants
* Conference Centers
* Recreational Facilities
* Stadiums
* Supermarkets
* Laundry Services
* Tour Operations

The system must support:

* Single Owner → Multiple Hotels
* Multiple Branches
* Multiple Buildings
* Multiple Departments
* Multiple User Roles

The platform should be designed as a scalable microservice architecture.

---

# 2. ARCHITECTURE

## Backend Architecture

Node.js Microservices

### Core Services

```text
API Gateway

Auth Service
User Service
Tenant Service
Hotel Service
Booking Service
Room Service
Restaurant Service
Kitchen Service
Bar Service
Conference Service
Recreation Service
Laundry Service
Stadium Service
Tour Service
Inventory Service
Procurement Service
Accounting Service
Payment Service
Notification Service
Reporting Service
Audit Service
File Service
Settings Service
```

---

## Communication

### Synchronous

```text
REST APIs
```

### Asynchronous

```text
WebSocket
Event Bus
```

Events:

```text
BOOKING_CREATED
BOOKING_CONFIRMED
PAYMENT_COMPLETED
ROOM_OCCUPIED
ROOM_VACATED
ORDER_CREATED
ORDER_PREPARING
ORDER_READY
ORDER_DELIVERED
STOCK_IN
STOCK_OUT
TOUR_BOOKED
CONFERENCE_BOOKED
RECREATION_STARTED
RECREATION_EXPIRED
```

---

# 3. MULTI TENANCY

The system must support:

```text
Owner
 ├─ Hotel A
 │   ├─ Branch A1
 │   ├─ Branch A2
 │
 ├─ Hotel B
 │   ├─ Branch B1
 │
 └─ Hotel C
```

Every record must contain:

```sql
tenant_id
hotel_id
branch_id
created_by
updated_by
```

Data isolation must be enforced.

No hotel can access another hotel's data.

---

# 4. USER ROLES

## System Level

```text
Super Admin
System Developer
Owner
```

---

## Hotel Level

```text
Manager
Receptionist
Cashier
Accountant
Stock Manager
Waiter
Waitress
Cook
Chef
Bartender
Cleaner
Laundry Staff
Security
DJ
Gym Trainer
Masseuse
Swimming Guide
Tour Guide
Supermarket Seller
Room Service Staff
```

---

## Customer Roles

```text
Guest
Registered Client
VIP Client
Corporate Client
```

---

# 5. AUTHENTICATION

Authentication:

```text
JWT Access Token
JWT Refresh Token
```

Security:

```text
Password Hashing (bcrypt)
Rate Limiting
Device Tracking
Login History
Session Management
2FA Optional
```

---

# 6. ROLE PERMISSION SYSTEM

RBAC

Example:

```text
Receptionist
  create booking
  check in guest
  print receipt

Cashier
  receive payment
  print receipt

Manager
  view all reports

Owner
  access all branches
```

Permissions stored in database.

Dynamic permission assignment.

---

# 7. PUBLIC WEBSITE

Frontend:

```text
frontend/welcome
```

Technology:

```text
React
Three.js
Axios
```

---

## Navigation

```text
Home
About
Services
Menu
Rooms
Gallery
Contact
Login
Register
```

---

## Services

```text
Bar
Restaurant
Rooms
Recreations
Conference Hall
Supermarket
Laundry
Stadium
Outing Tour
```

---

## Customer Features

```text
Create Account
Login
Book Room
Book Conference Hall
Book Recreation
Book Stadium
Book Tour

View:

Bookings
Invoices
Payments
Receipts
Profile
```

---

# 8. DASHBOARD

```text
frontend/dashboard
```

Features:

```text
Role Based Menus
Real Time Notifications
Activity Feed
Reports
Analytics
```

---

# 9. ROOM MANAGEMENT

Room Types:

```text
Standard
Deluxe
Executive
VIP
Family
Suite
Presidential
```

Room Status:

```text
Vacant
Reserved
Occupied
Cleaning
Maintenance
OutOfService
```

Features:

```text
Check In
Check Out
Reservation
Room Transfer
Room Extension
Room Service
Guest History
```

---

# 10. RESTAURANT MANAGEMENT

Tables

```text
Table Number
Capacity
Status
```

Status

```text
Available
Reserved
Occupied
```

Order Lifecycle

```text
Pending
Preparing
Ready
Delivered
Cancelled
```

Real-time updates required.

---

# 11. KITCHEN MANAGEMENT

Kitchen Queue:

```text
Pending
Preparing
Ready
```

Cook receives orders instantly via websocket.

---

# 12. BAR MANAGEMENT

Drink Queue:

```text
Pending
Preparing
Ready
Delivered
```

Real-time processing.

---

# 13. CONFERENCE MANAGEMENT

Conference Halls

Attributes:

```text
Capacity
Price
Equipment
Status
```

Booking Types:

```text
Full Hall Booking
Individual Entry Ticket
```

Generate:

```text
QR Ticket
Barcode Ticket
Coupon Code
```

---

# 14. STADIUM MANAGEMENT

Same structure as conference module.

Support:

```text
Matches
Events
Concerts
Shows
```

---

# 15. RECREATION MANAGEMENT

Modules:

```text
Gym
Swimming
Playground
Arcade
Massage
```

Track:

```text
Start Time
End Time
Duration
Assigned Staff
```

Background Scheduler automatically expires sessions.

---

# 16. TOUR MANAGEMENT

Manage:

```text
Vehicles
Drivers
Tour Guides
Destinations
Packages
Tour Costs
Participants
```

Status:

```text
Planned
Scheduled
Ongoing
Completed
Cancelled
```

---

# 17. LAUNDRY MANAGEMENT

Track:

```text
Received
Washing
Drying
Ironing
Completed
Delivered
```

Track room source.

---

# 18. SUPERMARKET MANAGEMENT

Support:

```text
Barcode Scanner
Bulk Checkout
Multiple Items
Returns
Discounts
```

Automatic stock deduction.

---

# 19. INVENTORY MANAGEMENT

Inventory Categories:

```text
Food
Drinks
Cleaning Materials
Room Supplies
Office Supplies
Laundry Supplies
Equipment
Assets
```

Operations:

```text
Stock In
Stock Out
Transfer
Adjustment
Spoilage
Returns
```

Inventory Valuation:

```text
FIFO
LIFO
Weighted Average
```

---

# 20. PROCUREMENT MODULE

Purchase Requests

Purchase Orders

Supplier Management

Goods Receiving

Invoice Matching

---

# 21. ACCOUNTING SYSTEM

General Ledger

Chart of Accounts

Accounts Payable

Accounts Receivable

Cash Flow

Profit & Loss

Balance Sheet

Trial Balance

Budgeting

Tax Reports

---

# 22. PAYMENT SYSTEM

Methods:

```text
Cash
Card
Bank
Mobile Money
Wallet
Credit Account
```

Support:

```text
Partial Payments
Split Payments
Refunds
```

Invoice Status:

```text
Pending
Partially Paid
Paid
Refunded
Cancelled
```

---

# 23. CUSTOMER MANAGEMENT

Customer Profile

Store:

```text
Personal Details
Passport
National ID
Photo
Visit History
Preferences
```

---

# 24. NOTIFICATION SYSTEM

Channels:

```text
Email
SMS
WhatsApp
Push Notification
In-App Notification
```

Events trigger notifications automatically.

---

# 25. REPORTING

Filters:

```text
Today
Yesterday
This Week
This Month
Custom Range
```

Reports:

```text
Occupancy
Revenue
Expenses
Profit
Sales
Inventory
Tours
Recreation
Laundry
Restaurant
Bar
Conference
Stadium
```

Export:

```text
PDF
Excel
CSV
```

---

# 26. AUDIT SYSTEM

Track every action.

Example:

```text
Who
When
IP Address
Old Value
New Value
```

Immutable audit logs.

---

# 27. FILE MANAGEMENT

Upload:

```text
Images
Receipts
Invoices
Documents
Contracts
```

Storage:

```text
Local Storage
AWS S3 Compatible
MinIO
```

---

# 28. DATABASE

MySQL

ORM:

```text
Sequelize
```

Migration System Required.

Seeders Required.

Soft Deletes Required.

Timestamps Required.

---

# 29. FRONTEND REQUIREMENTS

React

State Management:

```text
Redux Toolkit
React Query
```

Features:

```text
Dark Mode
Light Mode
PWA
Offline Support
Responsive Design
```

---

# 30. INTERNATIONALIZATION

Languages:

```text
English
Swahili
French
Spanish
Portuguese
Russian
Chinese
```

Use i18next.

---

# 31. REAL-TIME FEATURES

WebSocket

Live:

```text
Orders
Bookings
Payments
Kitchen Queue
Bar Queue
Notifications
Dashboard Metrics
```

---

# 32. SECURITY

```text
JWT
RBAC
HTTPS
CSRF Protection
Rate Limiting
Input Validation
XSS Protection
SQL Injection Protection
Audit Logs
Encrypted Sensitive Data
```

---

# 33. SYSTEM SETTINGS

Manage:

```text
Currencies
Taxes
Branches
Departments
Roles
Permissions
Receipt Templates
Invoice Templates
Language Settings
Theme Settings
```

---

# 34. DEPLOYMENT

Docker

Docker Compose

Production Ready

Services:

```text
Nginx
API Gateway
Microservices
MySQL
Redis
MinIO
```

---

# 35. MONITORING

Logging:

```text
Winston
```

Monitoring:

```text
Prometheus
Grafana
```

Error Tracking:

```text
Sentry
```

---

# 36. NON-FUNCTIONAL REQUIREMENTS

Performance:

```text
< 2 seconds average response time
```

Availability:

```text
99.9%
```

Scalability:

```text
Horizontal Scaling
```

Backup:

```text
Automatic Daily Backups
```

---

# 37. AI CODING ASSISTANT IMPLEMENTATION RULES

The generated system must:

1. Follow Domain Driven Design (DDD).
2. Follow Clean Architecture.
3. Follow SOLID Principles.
4. Use Repository Pattern.
5. Use Service Layer Pattern.
6. Use Event-Driven Architecture.
7. Use OpenAPI/Swagger Documentation.
8. Generate complete database migrations.
9. Generate complete seeders.
10. Generate complete test suites.
11. Generate Docker deployment files.
12. Generate CI/CD pipelines.
13. Generate API documentation.
14. Generate ERD diagrams.
15. Generate Postman collections.
16. Generate role permissions matrix.
17. Generate production-grade logging and auditing.
18. Generate complete RBAC middleware.
19. Generate websocket infrastructure.
20. Generate a fully working enterprise-ready system with no placeholder implementations.

This version is sufficiently detailed for an AI coding assistant to produce a near-production enterprise hospitality management platform rather than merely a collection of CRUD modules.
