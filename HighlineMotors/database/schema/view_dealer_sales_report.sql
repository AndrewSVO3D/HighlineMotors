-- view for manager reporting
create or replace view vw_dealership_sales_report as
select s.sale_id, s.sale_date, -- select all columns we want for our report
       d.deal_price, d.trade_in_value,s.tax,
       d.vin, v.model_year,v.make,v.model,v.trim,
       s.salesperson_id,e.first_name as employee_first_name,
       e.last_name as employee_last_name,
       c.first_name as customer_first_name,
       c.last_name as customer_last_name,
    f.lender,f.loan_amount, cm.amount as commission_amount,
    d.deal_price+s.tax as total_price,
    d.deal_price-coalesce(d.trade_in_value,0) as net_after_trade
from deal as d
         inner join sale as s on d.deal_id = s.deal_id
        inner join lead as l on d.lead_id = l.lead_id
        inner join customer as c on l.customer_id = c.customer_id
        inner join employee as e on s.salesperson_id = e.employee_id
        inner join vehicle as v on d.vin = v.vin
    left join finance as f on s.sale_id=f.sale_id -- left join means attach financing if it exists to a sale
    left join commission as cm on s.sale_id=cm.sale_id; -- left join means attach commission if it exists to a sale

select count(*) from finance where loan_amount<0;
select count(*) from deal where trade_in_value>deal_price;