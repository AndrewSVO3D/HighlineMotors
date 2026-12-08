-- =====================================================================
-- Highline Motors seed data (clean version, Nov 30)
-- Run AFTER the table script. No password columns (Firebase handles auth).
-- All status/enum values are written UPPERCASE to match the C# enums.
-- =====================================================================

select setseed(0.440);

-- ---------------------------------------------------------------------
-- Helper lookup data (temp tables disappear when the session ends)
-- ---------------------------------------------------------------------
create temp table first_names(n serial, name text);
insert into first_names(name)
select unnest(array[
    'James','Mary','Robert','Patricia','John','Jennifer','Michael','Linda','David','Elizabeth',
    'William','Barbara','Richard','Susan','Joseph','Jessica','Thomas','Sarah','Daniel','Karen',
    'Matthew','Lisa','Anthony','Nancy','Mark','Sandra','Steven','Ashley','Andrew','Emily',
    'Joshua','Michelle','Kevin','Amanda','Brian','Melissa','Ryan','Stephanie','Jacob','Rebecca',
    'Gary','Laura','Eric','Sofia','Jonathan','Olivia','Carlos','Maria','Luis','Ana',
    'Wei','Mei','Hiroshi','Yuki','Arjun','Priya','Omar','Fatima','Diego','Camila']);

create temp table last_names(n serial, name text);
insert into last_names(name)
select unnest(array[
    'Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Rodriguez','Martinez',
    'Hernandez','Lopez','Gonzalez','Wilson','Anderson','Thomas','Taylor','Moore','Jackson','Martin',
    'Lee','Perez','Thompson','White','Harris','Sanchez','Clark','Ramirez','Lewis','Robinson',
    'Walker','Young','Allen','King','Wright','Scott','Torres','Nguyen','Hill','Flores',
    'Green','Adams','Nelson','Baker','Hall','Rivera','Campbell','Mitchell','Carter','Roberts',
    'Chen','Kim','Park','Patel','Shah','Tanaka','Mueller','Schmidt','Fischer','Weber']);

create temp table area_codes(n serial, code text);
insert into area_codes(code) select unnest(array['818','213','310','323','626','661','747','562','424','805']);

-- make, model, body, seats, base price, hp, torque, cylinders, gears, transmission,
-- drivetrain, engine layout, fuel, mpg, trims
create temp table model_ref
(
    n             serial,
    make          text,
    model         text,
    body_type     text,
    seats         int,
    base_price    numeric,
    horsepower    int,
    torque        int,
    cylinders     int,
    gears         int,
    transmission  text,
    drivetrain    text,
    engine_layout text,
    fuel          text,
    mpg           numeric,
    trims         text[]
);
insert into model_ref(make, model, body_type, seats, base_price, horsepower, torque, cylinders, gears,
                      transmission, drivetrain, engine_layout, fuel, mpg, trims)
values
    ('Volkswagen','Jetta',      'sedan',    5, 22000, 158, 184, 4, 8,'automatic','fwd','inline','gas',     35, array['S','Sport','SE','SEL']),
    ('Volkswagen','Jetta GLI',  'sedan',    5, 32000, 228, 258, 4, 7,'dct',      'fwd','inline','gas',     29, array['S','Autobahn']),
    ('Volkswagen','Golf GTI',   'hatchback',5, 32000, 241, 273, 4, 7,'dct',      'fwd','inline','gas',     28, array['S','SE','Autobahn']),
    ('Volkswagen','Golf R',     'hatchback',5, 45000, 315, 295, 4, 7,'dct',      'awd','inline','gas',     25, array['Base','20th Anniversary']),
    ('Volkswagen','Taos',       'suv',      5, 24000, 158, 184, 4, 8,'automatic','fwd','inline','gas',     31, array['S','SE','SEL']),
    ('Volkswagen','Tiguan',     'suv',      5, 29000, 184, 221, 4, 8,'automatic','awd','inline','gas',     26, array['S','SE','SE R-Line Black','SEL R-Line']),
    ('Volkswagen','Atlas',      'suv',      7, 38000, 269, 273, 4, 8,'automatic','awd','inline','gas',     23, array['SE','SE with Technology','Peak Edition','SEL Premium R-Line']),
    ('Volkswagen','Atlas Cross Sport','suv',5, 36000, 269, 273, 4, 8,'automatic','awd','inline','gas',     23, array['SE','SEL','SEL R-Line']),
    ('Volkswagen','ID.4',       'suv',      5, 40000, 295, 339, 0, 1,'automatic','awd','electric','electric',107, array['Standard','Pro','Pro S']),
    ('Volkswagen','Arteon',     'sedan',    5, 43000, 300, 280, 4, 7,'dct',      'awd','inline','gas',     25, array['SE R-Line','SEL R-Line']),
    ('Audi',      'A3',         'sedan',    5, 36000, 201, 221, 4, 7,'dct',      'fwd','inline','gas',     32, array['Premium','Premium Plus','Prestige']),
    ('Audi',      'A4',         'sedan',    5, 42000, 201, 236, 4, 7,'dct',      'awd','inline','gas',     29, array['Premium','Premium Plus','Prestige']),
    ('Audi',      'A5 Sportback','hatchback',5,47000, 261, 273, 4, 7,'dct',      'awd','inline','gas',     27, array['Premium','Premium Plus','Prestige']),
    ('Audi',      'A6',         'sedan',    5, 57000, 261, 273, 4, 7,'dct',      'awd','inline','gas',     27, array['Premium','Premium Plus','Prestige']),
    ('Audi',      'Q3',         'suv',      5, 38000, 228, 258, 4, 8,'automatic','awd','inline','gas',     25, array['Premium','Premium Plus','S line']),
    ('Audi',      'Q5',         'suv',      5, 46000, 261, 273, 4, 7,'dct',      'awd','inline','gas',     25, array['Premium','Premium Plus','Prestige']),
    ('Audi',      'Q7',         'suv',      7, 60000, 335, 369, 6, 8,'automatic','awd','v',     'gas',     21, array['Premium','Premium Plus','Prestige']),
    ('Audi',      'Q8 e-tron',  'suv',      5, 75000, 402, 490, 0, 1,'automatic','awd','electric','electric',85, array['Premium','Premium Plus','Prestige']),
    ('Audi',      'RS 5',       'coupe',    4, 78000, 444, 443, 6, 8,'automatic','awd','v',     'gas',     21, array['Coupe','Sportback','Competition']),
    ('Audi',      'R8',         'coupe',    2,160000, 562, 406,10, 7,'dct',      'awd','v',     'gas',     17, array['V10 performance','GT']),
    ('Porsche',   '911',        'coupe',    4,115000, 379, 331, 6, 8,'dct',      'rwd','flat',  'gas',     20, array['Carrera','Carrera S','Carrera 4S','Turbo S']),
    ('Porsche',   '718 Cayman', 'coupe',    2, 70000, 300, 280, 4, 7,'dct',      'rwd','flat',  'gas',     22, array['Base','S','GTS 4.0']),
    ('Porsche',   '718 Boxster','convertible',2,72000,300, 280, 4, 7,'dct',      'rwd','flat',  'gas',     22, array['Base','S','GTS 4.0']),
    ('Porsche',   'Macan',      'suv',      5, 62000, 261, 295, 4, 7,'dct',      'awd','inline','gas',     21, array['Base','S','GTS']),
    ('Porsche',   'Cayenne',    'suv',      5, 82000, 348, 369, 6, 8,'automatic','awd','v',     'gas',     19, array['Base','S','E-Hybrid','Turbo']),
    ('Porsche',   'Panamera',   'sedan',    4,100000, 348, 368, 6, 8,'dct',      'awd','v',     'gas',     21, array['Base','4','4S','Turbo E-Hybrid']),
    ('Porsche',   'Taycan',     'sedan',    4, 92000, 402, 254, 0, 2,'automatic','rwd','electric','electric',84, array['Base','4S','Turbo','Turbo S']);

-- ---------------------------------------------------------------------
-- 1. Employees (150) and their subtypes
--    ids 1-10 manager, 11-50 salesperson, 51-100 mechanic,
--    101-130 service advisor, 131-150 parts specialist
-- ---------------------------------------------------------------------
insert into employee (first_name, last_name, email)
select f.name, l.name,
       lower(f.name || '.' || l.name || g) || '@highlinemotors.com'
from (select g,
             1 + floor(random() * 60)::int as fi,
             1 + floor(random() * 60)::int as li
      from generate_series(1, 150) g) x
         join first_names f on f.n = x.fi
         join last_names  l on l.n = x.li
order by g;

insert into manager (manager_id, department)
select employee_id,
       (array['General Management','Sales','Service','Parts','Finance & Insurance',
           'Sales','Service','Pre-Owned','Fleet','Marketing'])[employee_id]
from employee where employee_id between 1 and 10;

insert into salesperson (salesperson_id, commission_rate, sales_target)
select employee_id, round((1.5 + random() * 2.0)::numeric, 2), 8 + floor(random() * 13)::int
from employee where employee_id between 11 and 50;

insert into mechanic (mechanic_id, cert_level, hourly_rate)
select employee_id,
       (array['Apprentice','VW Certified','Audi Certified','Porsche Certified','Master Technician'])[1 + floor(random() * 5)::int],
       round((28 + random() * 32)::numeric, 2)
from employee where employee_id between 51 and 100;

insert into service_advisor (service_advisor_id, specialty, shift, spend_limit)
select employee_id,
       (array['Volkswagen','Audi','Porsche','Warranty','Express Service'])[1 + floor(random() * 5)::int],
       (array['Morning','Afternoon','Weekend'])[1 + floor(random() * 3)::int],
       (array[1500, 2500, 5000])[1 + floor(random() * 3)::int]
from employee where employee_id between 101 and 130;

insert into parts_specialist (parts_specialist_id, certification, shift, spend_limit)
select employee_id,
       (array['ASE P2','VW Parts Pro','Audi Parts Pro','Porsche Parts Pro'])[1 + floor(random() * 4)::int],
       (array['Morning','Afternoon','Weekend'])[1 + floor(random() * 3)::int],
       (array[5000, 10000, 25000])[1 + floor(random() * 3)::int]
from employee where employee_id between 131 and 150;

insert into employee_phone (phone_number, employee_id)
select a.code || lpad((1000000 + floor(random() * 8999999))::int::text, 7, '0'), x.employee_id
from (select employee_id, 1 + floor(random() * 10)::int as ai
      from employee, generate_series(1, 2) k
      where k = 1 or random() + 0 * employee_id < 0.3) x
         join area_codes a on a.n = x.ai
on conflict do nothing;

-- ---------------------------------------------------------------------
-- 2. Customers (20,000) and phones
-- ---------------------------------------------------------------------
insert into customer (first_name, last_name, email)
select f.name, l.name,
       lower(f.name || '.' || l.name || g) || '@' ||
       (array['gmail.com','yahoo.com','outlook.com','icloud.com','hotmail.com'])[1 + floor(random() * 5)::int]
from (select g,
             1 + floor(random() * 60)::int as fi,
             1 + floor(random() * 60)::int as li
      from generate_series(1, 20000) g) x
         join first_names f on f.n = x.fi
         join last_names  l on l.n = x.li
order by g;

insert into customer_phone (phone_number, customer_id)
select a.code || lpad((1000000 + floor(random() * 8999999))::int::text, 7, '0'), x.customer_id
from (select customer_id, 1 + floor(random() * 10)::int as ai
      from customer, generate_series(1, 2) k
      where k = 1 or random() + 0 * customer_id < 0.25) x
         join area_codes a on a.n = x.ai
on conflict do nothing;

-- ---------------------------------------------------------------------
-- 3. Vehicles (15,000)
-- ---------------------------------------------------------------------
insert into vehicle (vin, model_year, make, model, trim, mileage, price, paint_color, cylinders, gears, horsepower,
                     torque, seats, mpg, transmission, drivetrain, engine_layout, fuel, body_type,
                     roof_type, vehicle_status)
select
    (case m.make when 'Volkswagen' then 'WVW' when 'Audi' then 'WAU' else 'WP0' end)
        || upper(substr(md5(x.g::text), 1, 8)) || lpad(x.g::text, 6, '0'),
    x.yr,
    m.make,
    m.model,
    m.trims[t.ti],
    case when x.yr >= 2026 then floor(random() * 50)::int
         else floor((2026 - x.yr) * (6000 + random() * 9000))::int end,
    round(m.base_price * (1 + (t.ti - 1) * 0.12)
              * greatest(0.35, 1 - (2026 - x.yr) * 0.08) / 100) * 100 - 1,
    case m.make
        when 'Volkswagen' then (array['Pure White','Deep Black Pearl','Platinum Gray','Reflex Silver',
            'Kings Red','Atlantic Blue','Lapiz Blue','Pure Gray'])[1 + floor(x.cr * 8)::int]
        when 'Audi'       then (array['Glacier White','Mythos Black','Daytona Gray','Navarra Blue',
            'Florett Silver','Tango Red','Manhattan Gray','District Green'])[1 + floor(x.cr * 8)::int]
        else                   (array['White','Jet Black Metallic','GT Silver Metallic','Guards Red',
            'Gentian Blue Metallic','Chalk','Python Green','Carmine Red'])[1 + floor(x.cr * 8)::int]
        end,
    m.cylinders,
    m.gears,
    m.horsepower + (t.ti - 1) * 20,
    m.torque + (t.ti - 1) * 15,
    m.seats,
    m.mpg,
    -- values are written as the C# enum names (TransmissionType, Drivetrain, ...)
    case when m.transmission = 'dct' then 'AUTOMATIC' else upper(m.transmission) end,
    upper(m.drivetrain),
    case when m.engine_layout = 'electric' and m.drivetrain = 'awd' then 'DUAL_MOTOR'
         when m.engine_layout = 'electric' then 'SINGLE_MOTOR'
         else upper(m.engine_layout) end,
    upper(m.fuel),
    upper(m.body_type),
    case when m.body_type = 'convertible' then 'SOFTTOP'
         else (array['SLICKTOP','SUNROOF','PANORAMIC'])[1 + floor(random() * 3)::int] end,
    'AVAILABLE'
from (select g,
             1 + floor(random() * 27)::int                as mi,
             2015 + floor(power(random(), 0.6) * 12)::int as yr,
             random()                                     as tr,
             random()                                     as cr
      from generate_series(1, 15000) g) x
         join model_ref m on m.n = x.mi
         cross join lateral (select 1 + floor(x.tr * array_length(m.trims, 1))::int as ti) t
order by x.g;

-- numbered list of VINs so we can pick vehicles "at random" by number
create temp table vin_idx as
select row_number() over (order by vin) as n, vin, price, mileage, model_year from vehicle;
create index on vin_idx (n);

-- ---------------------------------------------------------------------
-- 4. Vehicle history (weak entity): 1-4 entries per car, numbered per VIN
-- ---------------------------------------------------------------------
insert into vehicle_history (vin, vehicle_history_id, mileage, service_msg, date_entered)
select v.vin,
       k,
       greatest(0, v.mileage - (cnt - k) * (3000 + floor(random() * 5000))::int),
       case when k = 1 then 'Vehicle received into Highline Motors inventory'
            else (array['Multi-point inspection passed','Oil and filter change','Tire rotation and balance',
                'Brake pads replaced','Detailing and reconditioning','Software update applied',
                'Recall campaign completed','Battery replaced','Alignment performed',
                'Pre-sale safety inspection'])[1 + floor(random() * 10)::int] end,
       make_date(greatest(v.model_year, 2015), 1, 1)
           + ((k - 1) * 120 + floor(random() * 90))::int
from vin_idx v
         cross join lateral (select 1 + floor(random() * 4 + 0 * v.n)::int as cnt) c
         cross join lateral generate_series(1, c.cnt) k;

-- ---------------------------------------------------------------------
-- 5. Leads (25,000) and the vehicles each lead is interested in
-- ---------------------------------------------------------------------
insert into lead (lead_date, lead_status, customer_id, salesperson_id)
select date '2023-01-01' + floor(random() * (date '2026-11-01' - date '2023-01-01'))::int,
       case when r < 0.15 then 'NEW'
            when r < 0.35 then 'CONTACTED'
            when r < 0.50 then 'TEST_DRIVE'
            when r < 0.65 then 'NEGOTIATING'
            else 'CLOSED' end,
       1 + floor(random() * 20000)::int,
       11 + floor(random() * 40)::int
from (select g, random() as r from generate_series(1, 25000) g) x
order by g;

insert into vehicle_lead (lead_id, vin)
select x.lead_id, v.vin
from (select l.lead_id, 1 + floor(random() * 15000)::int as vn
      from lead l
               cross join lateral generate_series(1, 1 + (l.lead_id % 3)) k) x
         join vin_idx v on v.n = x.vn
on conflict do nothing;

-- ---------------------------------------------------------------------
-- 6. Deals: closed leads -> accepted/rejected, negotiating -> pending
--    Accepted deals each get a DIFFERENT car (a car can only be sold once)
-- ---------------------------------------------------------------------
create temp table deal_src as
select l.lead_id,
       l.lead_date,
       l.salesperson_id,
       case when l.lead_status = 'NEGOTIATING' then 'PENDING'
            when random() < 0.82 then 'ACCEPTED'
            else 'REJECTED' end as status
from lead l
where l.lead_status in ('NEGOTIATING', 'CLOSED');

create temp table deal_pick as
select d.*,
       case when d.status = 'ACCEPTED'
                then row_number() over (partition by d.status = 'ACCEPTED' order by d.lead_id)
            else 9001 + floor(random() * 3000)::int end as vn,
       case when random() < 0.25 then 12001 + floor(random() * 3000)::int end as trade_vn
from deal_src d;

insert into deal (lead_id, vin, deal_price, status, trade_vin, trade_in_value)
select p.lead_id,
       v.vin,
       round(v.price * (0.92 + random() * 0.08)::numeric, 2),
       p.status,
       tv.vin,
       -- BR2: a trade-in can't be worth more than the car
       case when tv.vin is not null
                then least(round(tv.price * (0.70 + random() * 0.15)::numeric, 2),
                           round(v.price * 0.92, 2)) end
from deal_pick p
         join vin_idx v on v.n = p.vn
         left join vin_idx tv on tv.n = p.trade_vn and tv.vin <> v.vin
order by p.lead_id;

-- make sure the deal's car is also listed as a car the lead was interested in
insert into vehicle_lead (lead_id, vin)
select lead_id, vin from deal
on conflict do nothing;

-- ---------------------------------------------------------------------
-- 7. Sales, finance, commission (accepted deals only)
-- ---------------------------------------------------------------------
insert into sale (deal_id, salesperson_id, sale_date, tax)
select d.deal_id,
       l.salesperson_id,
       least(date '2026-11-08', l.lead_date + 3 + floor(random() * 40)::int),
       round(d.deal_price * 0.0950, 2)
from deal d
         join lead l on l.lead_id = d.lead_id
where d.status = 'ACCEPTED'
order by d.deal_id;

-- BR3: only finance sales where the trade-in didn't cover the whole price
insert into finance (sale_id, loan_amount, interest_rate, month_term, lender)
select s.sale_id,
       round((d.deal_price - coalesce(d.trade_in_value, 0)) * (0.50 + random() * 0.40)::numeric, 2),
       round((2.9 + random() * 7.0)::numeric, 2),
       (array[36, 48, 60, 72])[1 + floor(random() * 4)::int],
       (array['VW Credit','Audi Financial Services','Porsche Financial Services',
           'Chase Auto','Bank of America','Wells Fargo Auto','Golden 1 Credit Union'])[1 + floor(random() * 7)::int]
from sale s
         join deal d on d.deal_id = s.deal_id
where random() < 0.65
  and d.deal_price > coalesce(d.trade_in_value, 0)
order by s.sale_id;

insert into commission (sale_id, amount, rate, date_paid)
select s.sale_id,
       round(d.deal_price * sp.commission_rate / 100, 2),
       sp.commission_rate,
       case when s.sale_date + 15 <= date '2026-11-08' then s.sale_date + 15 end
from sale s
         join deal d on d.deal_id = s.deal_id
         join salesperson sp on sp.salesperson_id = s.salesperson_id
order by s.sale_id;

-- vehicle status follows the deals
update vehicle v set vehicle_status = 'SOLD'
from deal d where d.vin = v.vin and d.status = 'ACCEPTED';

update vehicle v set vehicle_status = 'RESERVED'
from deal d where d.vin = v.vin and d.status = 'PENDING' and v.vehicle_status = 'AVAILABLE';

-- ---------------------------------------------------------------------
-- 8. Service catalog and parts
-- ---------------------------------------------------------------------
insert into service_type (service_name, hours)
values ('Oil and Filter Change', 1.0), ('Tire Rotation', 0.5), ('Brake Service', 2.5),
       ('Multi-Point Inspection', 1.0), ('Wheel Alignment', 1.5), ('Battery Replacement', 0.5),
       ('Transmission Service', 3.0), ('Coolant Flush', 1.5), ('Spark Plug Replacement', 2.0),
       ('Air Conditioning Service', 2.0), ('Diagnostic Check', 1.0), ('Recall Repair', 2.0),
       ('Timing Belt Replacement', 5.0), ('EV Battery Health Check', 1.0), ('Detailing', 3.0);

insert into part (part_quantity, part_name, part_price)
select floor(random() * 200)::int,
       c.name || ' - ' || mk.make,
       round((c.base * mk.factor * (0.9 + random() * 0.2))::numeric, 2)
from (values ('Oil Filter', 18), ('Engine Air Filter', 35), ('Cabin Air Filter', 30),
             ('Front Brake Pads', 120), ('Rear Brake Pads', 95), ('Front Brake Rotor', 180),
             ('Rear Brake Rotor', 150), ('Spark Plug', 22), ('Ignition Coil', 85),
             ('12V Battery', 220), ('Wiper Blade Set', 45), ('Serpentine Belt', 60),
             ('Timing Belt Kit', 380), ('Water Pump', 290), ('Thermostat', 75),
             ('Coolant 1 Gal', 32), ('Synthetic Oil 5W-40 1 Qt', 12), ('ATF Fluid 1 L', 28),
             ('Brake Fluid 1 L', 20), ('O2 Sensor', 140), ('Headlight Bulb', 65),
             ('Tail Light Assembly', 310), ('Side Mirror Glass', 95), ('Control Arm', 260),
             ('Tie Rod End', 110), ('Wheel Bearing', 175), ('Strut Assembly', 420),
             ('A/C Compressor', 950), ('Fuel Pump', 510), ('Floor Mat Set', 160)) c(name, base)
         cross join (values ('Volkswagen', 1.0), ('Audi', 1.35), ('Porsche', 2.1)) mk(make, factor)
order by mk.make, c.name;

-- ---------------------------------------------------------------------
-- 9. Appointments (20,000): 12,000 service visits + 8,000 test drives
-- ---------------------------------------------------------------------
insert into appointment (date, time, note, customer_id)
select date '2023-01-02' + floor(random() * (date '2026-12-15' - date '2023-01-02'))::int,
       time '08:00' + (floor(random() * 18) * interval '30 minutes'),
       case when g <= 12000 then 'Service visit' else 'Test drive' end,
       1 + floor(random() * 20000)::int
from generate_series(1, 20000) g
order by g;

insert into vehicle_service (appointment_id, vin, issue, status)
select a.appointment_id,
       v.vin,
       (array['Check engine light on','Scheduled maintenance','Brakes squeaking','Vibration at highway speed',
           'A/C not cold','Oil leak','Battery not holding charge','Infotainment screen freezing',
           'Tire pressure warning','Recall notice received','Pulling to one side',
           'Strange noise from suspension'])[1 + floor(random() * 12)::int],
       case when a.date < date '2026-11-09' then 'COMPLETED' else 'SCHEDULED' end
from (select appointment_id, date, 1 + floor(random() * 15000)::int as vn
      from appointment where note = 'Service visit') a
         join vin_idx v on v.n = a.vn;

insert into vehicle_service_type (appointment_id, service_type_id)
select vs.appointment_id, 1 + floor(random() * 15)::int
from vehicle_service vs
         cross join lateral generate_series(1, 1 + floor(random() * 3 + 0 * vs.appointment_id)::int) k
on conflict do nothing;

insert into test_drive (appointment_id, route, salesperson_id)
select a.appointment_id,
       (array['City loop - Ventura Blvd','Freeway - US-101 to I-405','Canyon - Mulholland Dr',
           'Suburban - Calabasas loop','Highway - PCH to Malibu'])[1 + floor(random() * 5)::int],
       11 + floor(random() * 40)::int
from appointment a
where a.note = 'Test drive';

-- ---------------------------------------------------------------------
-- 10. Work orders (one per completed service visit) and parts used
-- ---------------------------------------------------------------------
insert into work_order (open_date, close_date, status, labor_hours, vin, mechanic_id, service_advisor_id)
select a.date,
       a.date + floor(random() * 5)::int,
       'CLOSED',
       coalesce((select sum(st.hours) from vehicle_service_type vst
                                               join service_type st on st.service_type_id = vst.service_type_id
                 where vst.appointment_id = vs.appointment_id), 1.0),
       vs.vin,
       51 + floor(random() * 50)::int,
       101 + floor(random() * 30)::int
from vehicle_service vs
         join appointment a on a.appointment_id = vs.appointment_id
where vs.status = 'COMPLETED'
order by a.date;

insert into line_order (work_order_id, part_number)
select w.work_order_id, 1 + floor(random() * 90)::int
from work_order w
         cross join lateral generate_series(1, 1 + floor(random() * 4 + 0 * w.work_order_id)::int) k
on conflict do nothing;

-- ---------------------------------------------------------------------
-- 11. Purchase orders (2,000) and their lines
-- ---------------------------------------------------------------------
insert into purchase_order (supplier, status, parts_specialist_id)
select (array['Volkswagen Group of America Parts','Audi Genuine Parts','Porsche Cars North America',
    'Bosch Automotive','Mahle Aftermarket','Brembo North America','Continental Automotive'])[1 + floor(random() * 7)::int],
       case when random() < 0.85 then 'RECEIVED' when random() < 0.6 then 'PENDING' else 'CANCELLED' end,
       131 + floor(random() * 20)::int
from generate_series(1, 2000) g;

insert into purchase_order_line (purchase_order_id, part_number, qty_requested)
select po.purchase_order_id, 1 + floor(random() * 90)::int, (array[1, 2, 4, 5, 10, 20, 25])[1 + floor(random() * 7)::int]
from purchase_order po
         cross join lateral generate_series(1, 1 + floor(random() * 5 + 0 * po.purchase_order_id)::int) k
on conflict do nothing;

-- ---------------------------------------------------------------------
-- 12. A few cars are in the shop right now
-- ---------------------------------------------------------------------
update vehicle set vehicle_status = 'IN_SERVICE'
where vehicle_status = 'AVAILABLE' and random() < 0.03;

-- ---------------------------------------------------------------------
-- Row counts
-- ---------------------------------------------------------------------
select 'customer' as table_name, count(*) from customer union all
select 'customer_phone', count(*) from customer_phone union all
select 'employee', count(*) from employee union all
select 'employee_phone', count(*) from employee_phone union all
select 'manager', count(*) from manager union all
select 'salesperson', count(*) from salesperson union all
select 'mechanic', count(*) from mechanic union all
select 'service_advisor', count(*) from service_advisor union all
select 'parts_specialist', count(*) from parts_specialist union all
select 'vehicle', count(*) from vehicle union all
select 'vehicle_history', count(*) from vehicle_history union all
select 'lead', count(*) from lead union all
select 'vehicle_lead', count(*) from vehicle_lead union all
select 'deal', count(*) from deal union all
select 'sale', count(*) from sale union all
select 'finance', count(*) from finance union all
select 'commission', count(*) from commission union all
select 'appointment', count(*) from appointment union all
select 'vehicle_service', count(*) from vehicle_service union all
select 'vehicle_service_type', count(*) from vehicle_service_type union all
select 'test_drive', count(*) from test_drive union all
select 'service_type', count(*) from service_type union all
select 'work_order', count(*) from work_order union all
select 'part', count(*) from part union all
select 'line_order', count(*) from line_order union all
select 'purchase_order', count(*) from purchase_order union all
select 'purchase_order_line', count(*) from purchase_order_line;
 