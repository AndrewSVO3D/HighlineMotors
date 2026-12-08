create or replace procedure finalize_vehicle_sale(p_deal_id int, p_discount numeric default 0)
    language plpgsql as $$
begin
    raise notice 'Finalizing deal % with discount %', p_deal_id, p_discount;
    if (select status from deal where deal_id = p_deal_id) <> 'PENDING' then
        raise exception 'Deal % is not pending', p_deal_id;
    end if;
    update deal set deal_price=deal_price-p_discount, status = 'ACCEPTED' where deal_id=p_deal_id;
end;
$$;
call finalize_vehicle_sale(2,500);
call finalize_vehicle_sale(10307, 0);