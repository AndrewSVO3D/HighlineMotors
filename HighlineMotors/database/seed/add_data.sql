-- =====================================================================
-- Highline Motors: data top-up (run ONCE, after highline_seed.sql)
-- Brings the database up to the capstone data thresholds:
--   * vehicle_history (temporal / transactional)  ->  100,000+ rows
--   * employee (reference)                          ->  1,000+ rows
--   * part (reference)                              ->  1,000+ rows
--
-- Works on the database as it is now:
--   * categorical values (shift, cert_level, department, ...) are copied
--     from rows already in your tables, so they match your casing and
--     your CHECK constraints
--   * new employee ids come from the identity column, whatever its
--     current value is
--   * vehicle_history numbers continue per VIN (max id + 1, + 2, ...)
-- Runs inside one transaction: if anything fails, nothing is kept.
-- =====================================================================

begin;

select setseed(0.441);

-- ---------------------------------------------------------------------
-- Helper lookup data (temp tables are dropped at commit)
-- ---------------------------------------------------------------------
create temp table first_names(n serial, name text) on commit drop;
insert into first_names(name)
select unnest(array[
    'James','Mary','Robert','Patricia','John','Jennifer','Michael','Linda','David','Elizabeth',
    'William','Barbara','Richard','Susan','Joseph','Jessica','Thomas','Sarah','Daniel','Karen',
    'Matthew','Lisa','Anthony','Nancy','Mark','Sandra','Steven','Ashley','Andrew','Emily',
    'Joshua','Michelle','Kevin','Amanda','Brian','Melissa','Ryan','Stephanie','Jacob','Rebecca',
    'Gary','Laura','Eric','Sofia','Jonathan','Olivia','Carlos','Maria','Luis','Ana',
    'Wei','Mei','Hiroshi','Yuki','Arjun','Priya','Omar','Fatima','Diego','Camila']);

create temp table last_names(n serial, name text) on commit drop;
insert into last_names(name)
select unnest(array[
    'Smith','Johnson','Williams','Brown','Jones','Garcia','Miller','Davis','Rodriguez','Martinez',
    'Hernandez','Lopez','Gonzalez','Wilson','Anderson','Thomas','Taylor','Moore','Jackson','Martin',
    'Lee','Perez','Thompson','White','Harris','Sanchez','Clark','Ramirez','Lewis','Robinson',
    'Walker','Young','Allen','King','Wright','Scott','Torres','Nguyen','Hill','Flores',
    'Green','Adams','Nelson','Baker','Hall','Rivera','Campbell','Mitchell','Carter','Roberts',
    'Chen','Kim','Park','Patel','Shah','Tanaka','Mueller','Schmidt','Fischer','Weber']);

-- Existing categorical values, read from your own tables
create temp table pick on commit drop as
select (select array_agg(distinct department)    from manager)          as department,
       (select array_agg(distinct cert_level)    from mechanic)         as cert_level,
       (select array_agg(distinct specialty)     from service_advisor)  as specialty,
       (select array_agg(distinct shift)         from service_advisor)  as sa_shift,
       (select array_agg(distinct spend_limit)   from service_advisor)  as sa_limit,
       (select array_agg(distinct certification) from parts_specialist) as certification,
       (select array_agg(distinct shift)         from parts_specialist) as ps_shift,
       (select array_agg(distinct spend_limit)   from parts_specialist) as ps_limit;

-- ---------------------------------------------------------------------
-- 1. Employees: 850 more (multi-location group), split over the subtypes
--    offset   1- 30 manager          (30)
--    offset  31-330 salesperson     (300)
--    offset 331-580 mechanic        (250)
--    offset 581-730 service advisor (150)
--    offset 731-850 parts specialist(120)
--    Every new employee gets exactly one subtype (disjoint, total).
-- ---------------------------------------------------------------------
create temp table new_emp (k int, employee_id int) on commit drop;

with ins as (
    insert into employee (first_name, last_name, email)
        select f.name, l.name,
               lower(f.name || '.' || l.name || (1000 + g)) || '@highlinemotors.com'
        from (select g,
                     1 + floor(random() * 60)::int as fi,
                     1 + floor(random() * 60)::int as li
              from generate_series(1, 850) g) x
                 join first_names f on f.n = x.fi
                 join last_names  l on l.n = x.li
        order by g
        returning employee_id
)
insert into new_emp (k, employee_id)
select row_number() over (order by employee_id), employee_id from ins;

insert into manager (manager_id, department)
select e.employee_id, p.department[1 + floor(random() * array_length(p.department, 1))::int]
from new_emp e, pick p where e.k between 1 and 30;

insert into salesperson (salesperson_id, commission_rate, sales_target)
select e.employee_id, round((1.5 + random() * 2.0)::numeric, 2), 8 + floor(random() * 13)::int
from new_emp e where e.k between 31 and 330;

insert into mechanic (mechanic_id, cert_level, hourly_rate)
select e.employee_id,
       p.cert_level[1 + floor(random() * array_length(p.cert_level, 1))::int],
       round((28 + random() * 32)::numeric, 2)
from new_emp e, pick p where e.k between 331 and 580;

insert into service_advisor (service_advisor_id, specialty, shift, spend_limit)
select e.employee_id,
       p.specialty[1 + floor(random() * array_length(p.specialty, 1))::int],
       p.sa_shift[1 + floor(random() * array_length(p.sa_shift, 1))::int],
       p.sa_limit[1 + floor(random() * array_length(p.sa_limit, 1))::int]
from new_emp e, pick p where e.k between 581 and 730;

insert into parts_specialist (parts_specialist_id, certification, shift, spend_limit)
select e.employee_id,
       p.certification[1 + floor(random() * array_length(p.certification, 1))::int],
       p.ps_shift[1 + floor(random() * array_length(p.ps_shift, 1))::int],
       p.ps_limit[1 + floor(random() * array_length(p.ps_limit, 1))::int]
from new_emp e, pick p where e.k between 731 and 850;

-- one work phone each (10 digits), some get a second one
insert into employee_phone (phone_number, employee_id)
select (array['818','213','310','323','626','661','747','562','424','805'])[1 + floor(random() * 10)::int]
           || lpad((1000000 + floor(random() * 8999999))::int::text, 7, '0'),
       e.employee_id
from new_emp e
         cross join generate_series(1, 2) n
where n = 1 or random() + 0 * e.employee_id < 0.3
on conflict do nothing;

-- ---------------------------------------------------------------------
-- 2. Parts catalog: model-specific parts, OEM and aftermarket
--    30 part types x 27 models x 2 grades = 1,620 new parts
-- ---------------------------------------------------------------------
insert into part (part_quantity, part_name, part_price)
select floor(random() * 200)::int,
       c.name || ' - ' || m.make || ' ' || m.model || ' (' || gr.grade || ')',
       round((c.base * m.factor * gr.factor * (0.9 + random() * 0.2))::numeric, 2)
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
         cross join (values ('Volkswagen','Jetta',1.0), ('Volkswagen','Jetta GLI',1.1), ('Volkswagen','Golf GTI',1.1),
                            ('Volkswagen','Golf R',1.25), ('Volkswagen','Taos',1.0), ('Volkswagen','Tiguan',1.05),
                            ('Volkswagen','Atlas',1.15), ('Volkswagen','Atlas Cross Sport',1.15), ('Volkswagen','ID.4',1.2),
                            ('Volkswagen','Arteon',1.2), ('Audi','A3',1.3), ('Audi','A4',1.35),
                            ('Audi','A5 Sportback',1.4), ('Audi','A6',1.5), ('Audi','Q3',1.3),
                            ('Audi','Q5',1.4), ('Audi','Q7',1.6), ('Audi','Q8 e-tron',1.8),
                            ('Audi','RS 5',1.9), ('Audi','R8',2.6), ('Porsche','911',2.3),
                            ('Porsche','718 Cayman',2.0), ('Porsche','718 Boxster',2.0), ('Porsche','Macan',1.9),
                            ('Porsche','Cayenne',2.1), ('Porsche','Panamera',2.3), ('Porsche','Taycan',2.4)) m(make, model, factor)
         cross join (values ('OEM', 1.0), ('Aftermarket', 0.7)) gr(grade, factor)
order by m.make, m.model, c.name, gr.grade;

-- ---------------------------------------------------------------------
-- 3. Vehicle history (temporal log): 3-6 more lot events per vehicle
--    Numbers continue per VIN after the current max vehicle_history_id.
--    Each event is 10-35 days after the one before (never past today),
--    and mileage creeps up a little (lot moves, test drives, service).
--    A few older entries were dated in the future by the first seed;
--    those are pulled back to today first.
-- ---------------------------------------------------------------------
update vehicle_history set date_entered = current_date
where date_entered > current_date;

create temp table vh_last on commit drop as
select vin,
       max(vehicle_history_id) as last_id,
       max(mileage)            as last_mileage,
       max(date_entered)       as last_date
from vehicle_history
group by vin;

create temp table vh_new on commit drop as
select v.vin,
       v.last_id + k                                       as vehicle_history_id,
       v.last_mileage, v.last_date,
       sum(5 + floor(random() * 60)::int)
       over (partition by v.vin order by k)            as add_miles,
       sum(10 + floor(random() * 26)::int)
       over (partition by v.vin order by k)            as add_days,
       1 + floor(random() * 15)::int                       as msg
from vh_last v
         cross join lateral generate_series(1, 3 + floor(random() * 4 + 0 * length(v.vin))::int) k;

insert into vehicle_history (vin, vehicle_history_id, mileage, service_msg, date_entered)
select vin,
       vehicle_history_id,
       last_mileage + add_miles,
       (array['Lot inventory audit','Multi-point inspection passed','Detailing and reconditioning',
           'Tire pressure check','12V battery maintenance charge','Software update applied',
           'Recall campaign completed','Customer test drive','Photographed for online listing',
           'Moved to showroom floor','Moved to overflow lot','Price adjustment review',
           'Pre-sale safety inspection','Wash and vacuum','Fluid top-off'])[msg],
       least(current_date, last_date + add_days::int)
from vh_new
order by vin, vehicle_history_id;

-- keep the car's odometer equal to its latest history entry
update vehicle v
set mileage = h.max_mileage
from (select vin, max(mileage) as max_mileage from vehicle_history group by vin) h
where h.vin = v.vin and h.max_mileage > coalesce(v.mileage, 0);

commit;

-- ---------------------------------------------------------------------
-- Row counts after the top-up
-- ---------------------------------------------------------------------
select 'vehicle_history' as table_name, count(*) from vehicle_history union all
select 'employee', count(*) from employee union all
select 'manager', count(*) from manager union all
select 'salesperson', count(*) from salesperson union all
select 'mechanic', count(*) from mechanic union all
select 'service_advisor', count(*) from service_advisor union all
select 'parts_specialist', count(*) from parts_specialist union all
select 'employee_phone', count(*) from employee_phone union all
select 'part', count(*) from part;

UPDATE employee SET firebase_uid = 'Smft5UYhSQbOrp0EF4YLrNOrcCc2' WHERE employee_id = 1;
