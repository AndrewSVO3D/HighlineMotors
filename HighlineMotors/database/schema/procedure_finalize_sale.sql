create or replace procedure finalize_vehicle_sale(IN p_deal_id integer, IN p_discount numeric DEFAULT 0)
    language plpgsql
as
$$
begin
    raise notice 'Finalizing deal % with a $% discount', p_deal_id, p_discount;
    if (select status from deal where deal_id = p_deal_id) <> 'PENDING' or -- get status that is pending
       (select status from deal where deal_id = p_deal_id) is null then -- get status that is null
        raise exception 'Deal % does not exist or is not pending', p_deal_id; -- throw exception that it cannot be finalized
    end if;
    if p_discount < 0 or p_discount > (select deal_price from deal where deal_id = p_deal_id) then -- check if discount is less than 0 or greater than the sale price of the vehicle
        raise exception 'Invalid discount amount: % off',p_discount; -- throw exception that discount amount is invalid
    end if;
    update deal set deal_price=deal_price - p_discount, status = 'ACCEPTED' where deal_id = p_deal_id; -- otherwise update the deal as accepted
    insert into sale (deal_id, salesperson_id, sale_date) -- once customer accepts deal we place it into the sale table
    values (p_deal_id,  (select lead.salesperson_id from lead -- get the leadID, the salesperson, and join it on the lead table
                                                             join deal on lead.lead_id = deal.lead_id
                         where deal.deal_id = p_deal_id), -- set deal equal to eachtoher with a join
            current_date);
end;
$$;