with monthly_sales as(
    select salesperson_id, date_trunc('month',sale_date) as sale_month, -- select salesperson id and get the month the sale was in
           count(sale_id) as num_sales, -- count the number of sales in the month
           sum(deal_price) as total_sales -- add up all deals for total sales number
           from vw_dealership_sales_report group by salesperson_id, sale_month -- group by the salesperson ID and the month,
)

select salesperson_id,
       sale_month,
       num_sales,
       total_sales,
       rank() over (partition by sale_month order by total_sales desc) as sales_rank from monthly_sales order by sale_month, sales_rank;

