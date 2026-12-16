create table customer
(
    customer_id int generated always as identity primary key,
    first_name  varchar(50),
    last_name   varchar(50),
    email       varchar(50) unique
);

create table appointment
(
    appointment_id int generated always as identity primary key,
    date           date,
    time           time,
    note           varchar(500),
    customer_id    int not null references customer (customer_id)
);

create table customer_phone
(
    phone_number varchar(10),
    customer_id  int references customer (customer_id),
    primary key (phone_number, customer_id)
);

create table employee
(
    employee_id int generated always as identity primary key,
    first_name  varchar(50),
    last_name   varchar(50),
    email       varchar(50) unique
);

create table manager
(
    manager_id int primary key references employee (employee_id),
    department varchar(50)
);

create table salesperson
(
    salesperson_id  int primary key references employee (employee_id),
    commission_rate numeric(10, 2),
    sales_target    int
);

create table mechanic
(
    mechanic_id int primary key references employee (employee_id),
    cert_level  varchar(50),
    hourly_rate numeric(10, 2)
);

create table service_advisor
(
    service_advisor_id int primary key references employee (employee_id),
    specialty          varchar(50),
    shift              varchar(25),
    spend_limit        numeric(10, 2)
);

create table parts_specialist
(
    parts_specialist_id int primary key references employee (employee_id),
    certification       varchar(50),
    shift               varchar(25),
    spend_limit         numeric(10, 2)
);

create table employee_phone
(
    phone_number varchar(10),
    employee_id  int references employee (employee_id),
    primary key (phone_number, employee_id)
);

create table vehicle_model
(
    model_year    int,
    make          varchar(50),
    model         varchar(50),
    body_type     varchar(25),
    seats         int,
    cylinders     int,
    gears         int,
    transmission  varchar(25),
    drivetrain    varchar(25),
    engine_layout varchar(25),
    fuel          varchar(25),
    mpg           numeric(5, 1),
    primary key (model_year, make, model)
);

create table model_trim
(
    model_year int,
    make       varchar(50),
    model      varchar(50),
    trim       varchar(50),
    primary key (model_year, make, model, trim),
    foreign key (model_year, make, model) references vehicle_model (model_year, make, model)
);

create table vehicle
(
    vin            varchar(17) primary key,
    model_year     int,
    make           varchar(50),
    model          varchar(50),
    trim           varchar(50),
    mileage        int,
    vehicle_status varchar(50),
    price          numeric(10, 2),
    paint_color    varchar(50),
    horsepower     int,
    torque         int,
    roof_type      varchar(25),
    constraint fk_vehicle_trim foreign key (model_year, make, model, trim)
        references model_trim (model_year, make, model, trim)
);

create table vehicle_history
(
    vin                varchar(17) not null references vehicle (vin),
    vehicle_history_id int         not null,
    mileage            int,
    service_msg        varchar(500),
    date_entered       date,
    primary key (vin, vehicle_history_id)
);

create table lead
(
    lead_id        int generated always as identity primary key,
    lead_date      date,
    lead_status    varchar(25),
    customer_id    int not null references customer (customer_id),
    salesperson_id int not null references salesperson (salesperson_id)
);

create table vehicle_lead
(
    lead_id int references lead (lead_id),
    vin     varchar(17) not null references vehicle (vin),
    primary key (lead_id, vin)
);

create table work_order
(
    work_order_id      int generated always as identity primary key,
    open_date          date,
    close_date         date,
    status             varchar(50),
    labor_hours        numeric(10, 2),
    vin                varchar(17) not null references vehicle (vin),
    mechanic_id        int         not null references mechanic (mechanic_id),
    service_advisor_id int         not null references service_advisor (service_advisor_id)
);

create table part
(
    part_number   int generated always as identity primary key,
    part_quantity int,
    part_name     varchar(255),
    part_price    numeric(10, 2)
);

create table line_order
(
    work_order_id int references work_order (work_order_id),
    part_number   int references part (part_number),
    primary key (work_order_id, part_number)
);

create table purchase_order
(
    purchase_order_id   int generated always as identity primary key,
    supplier            varchar(50),
    status              varchar(50),
    parts_specialist_id int not null references parts_specialist (parts_specialist_id)
);

create table purchase_order_line
(
    purchase_order_id int not null references purchase_order (purchase_order_id),
    part_number       int references part (part_number),
    qty_requested     int,
    primary key (purchase_order_id, part_number)
);

create table service_type
(
    service_type_id int generated always as identity primary key,
    service_name    varchar(50),
    hours           numeric(4, 1)
);

create table vehicle_service
(
    appointment_id int primary key references appointment (appointment_id),
    vin            varchar(17) not null references vehicle (vin),
    issue          varchar(255),
    status         varchar(50)
);

create table vehicle_service_type
(
    appointment_id  int references vehicle_service (appointment_id),
    service_type_id int references service_type (service_type_id),
    primary key (appointment_id, service_type_id)
);

create table test_drive
(
    appointment_id int primary key references appointment (appointment_id),
    route          varchar(255),
    salesperson_id int not null references salesperson (salesperson_id)
);

create table deal
(
    deal_id        int generated always as identity primary key,
    lead_id        int         not null unique references lead (lead_id),
    vin            varchar(17) not null references vehicle (vin),
    deal_price     numeric(10, 2),
    status         varchar(50),
    trade_vin      varchar(17) references vehicle (vin),
    trade_in_value numeric(10, 2)
);

create table sale
(
    sale_id        int generated always as identity primary key,
    deal_id        int not null unique references deal (deal_id),
    salesperson_id int not null references salesperson (salesperson_id),
    sale_date      date,
    tax            numeric(10, 2)
);

create table finance
(
    finance_id    int generated always as identity primary key,
    sale_id       int not null unique references sale (sale_id),
    loan_amount   numeric(10, 2),
    interest_rate numeric(5, 2),
    month_term    int,
    lender        varchar(50)
);

create table commission
(
    commission_id int generated always as identity primary key,
    sale_id       int not null references sale (sale_id),
    amount        numeric(10, 2),
    rate          numeric(5, 2),
    date_paid     date
);

alter table vehicle
    add constraint verify_vin_length check (character_length(vin) = 17);

alter table vehicle
    add constraint verify_vehicle_status check (vehicle_status in ('IN_SERVICE', 'SOLD', 'RESERVED', 'AVAILABLE'));

alter table deal
    add constraint verify_trade_in_value check (trade_in_value >= 0 and trade_in_value <= deal_price);

alter table finance
    add constraint verify_loan_amount check (loan_amount > 0),
    add constraint verify_interest_rate check (interest_rate >= 0);

alter table deal
    add constraint verify_deal_status check (status in ('REJECTED', 'PENDING', 'ACCEPTED'));

alter table lead
    add constraint verify_lead_status
        check (lead_status in ('NEW', 'CONTACTED', 'TEST_DRIVE', 'NEGOTIATING', 'CLOSED'));

alter table work_order
    add constraint verify_work_order_status
        check (status in ('OPEN', 'IN_PROGRESS', 'CLOSED'));

alter table vehicle_service
    add constraint verify_service_status
        check (status in ('SCHEDULED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'));

alter table purchase_order
    add constraint verify_po_status
        check (status in ('PENDING', 'ORDERED', 'RECEIVED', 'CANCELLED'));

alter table customer
    alter column first_name set not null,
    alter column last_name set not null,
    alter column email set not null;

alter table customer
    add constraint verify_customer_email
        check (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$');


alter table employee
    alter column first_name set not null,
    alter column last_name set not null,
    alter column email set not null;

alter table employee
    alter column email set not null,
    add constraint verify_employee_email
        check (email ~* '^[A-Za-z0-9._%+-]+@highlinemotors\.com$');

select count(*)
from employee
where email is null;

alter table customer_phone
    add constraint verify_customer_phone_format check (phone_number ~ '^[0-9]{10}$');

alter table employee_phone
    add constraint verify_employee_phone_format check (phone_number ~ '^[0-9]{10}$');

insert into employee_phone(phone_number, employee_id)
VALUES ('abc', 15);

alter table commission
    add constraint verify_commission_rate check (rate >= 0 and rate <= 100);

alter table salesperson
    add constraint verify_salesperson_commission_rate check (commission_rate >= 0 and commission_rate <= 100);

alter table mechanic
    add constraint verify_workhours check (hourly_rate > 0);

alter table vehicle
    add constraint verify_vehicle_mileage check (mileage >= 0);

alter table vehicle
    add constraint verify_vehicle_price check (price > 0);

alter table work_order
    add constraint verify_work_hours check (labor_hours > 0);
alter table work_order
    add constraint verify_work_date check (close_date >= open_date);

-- alter table vehicle drop constraint verify_status;
-- alter table vehicle drop constraint vin;
-- alter table vehicle drop constraint vin_char_length;
alter table mechanic
    rename constraint verify_workhours to verify_mechanic_hourly_rate;

ALTER TABLE employee
    ADD COLUMN firebase_uid VARCHAR(128) UNIQUE;