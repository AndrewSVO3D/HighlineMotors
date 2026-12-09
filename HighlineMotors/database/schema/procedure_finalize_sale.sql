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
    if p_discount < 0 or p_discount >
                         (select deal_price from deal where deal_id = p_deal_id) then -- check if discount is less than 0 or greater than the sale price of the vehicle
        raise exception 'Invalid discount amount: % off',p_discount; -- throw exception that discount amount is invalid
    end if;
    update deal
    set deal_price=deal_price - p_discount,
        status    = 'ACCEPTED'
    where deal_id = p_deal_id; -- otherwise update the deal as accepted
    insert into sale (deal_id, salesperson_id, sale_date) -- once customer accepts deal we place it into the sale table
    values (p_deal_id, (select lead.salesperson_id
                        from lead -- get the leadID, the salesperson, and join it on the lead table
                                 join deal on lead.lead_id = deal.lead_id
                        where deal.deal_id = p_deal_id), -- set deal equal to each other with a join
            current_date);

    insert into commission (sale_id, amount, rate) -- calculate commission for salesperson 
    values ((select sale_id from sale where deal_id = p_deal_id), -- select sale from deal,
            (select deal.deal_price * salesperson.commission_rate / 100 -- get the deal price and salesperson commission rate 
             from deal
                      join lead on lead.lead_id = deal.lead_id -- combine lead column 
                      join salesperson on salesperson.salesperson_id = lead.salesperson_id -- combine salesperson column 
             where deal.deal_id = p_deal_id), -- combine deal ID
            (select salesperson.commission_rate -- select the commission rate from deal 
             from deal
                      join lead on lead.lead_id = deal.lead_id -- combine lead and deal lead ID
                      join salesperson on salesperson.salesperson_id = lead.salesperson_id -- combine salesperson ID 
             where deal.deal_id = p_deal_id)); -- where the deal ID matches 
    if (select status from deal where deal_id = p_deal_id) <> 'ACCEPTED' then -- check status to see if deal is not equal to accepted 
        rollback;
        raise exception 'Sale for deal % failed, database will rollback',p_deal_id; -- throw exception that the sale did not go through and DB will rollback. 
    end if;
    raise notice 'Deal % sold for $%, tax: $%, commission: $%',p_deal_id,(select deal_price from deal where deal_id = p_deal_id), -- once vehicle is sold, output to console a notice 
        (select tax from sale where deal_id = p_deal_id),
        (select amount from commission where sale_id = (select sale_id from sale where deal_id = p_deal_id));
    commit; -- commit transaction to database 
end;
$$;