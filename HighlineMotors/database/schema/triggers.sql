create or replace function fn_validate_sale() returns trigger
    language plpgsql as $$
begin
    raise notice 'Sale trigger fired for deal %', new.deal_id;

    if (select vehicle_status from vehicle
        where vin = (select vin from deal where deal_id = new.deal_id)) = 'SOLD' then -- if vehicle has already been sold, it cannot be sold again.
        raise exception 'Vehicle for deal #% is already sold', new.deal_id; -- raise exception
    end if;

    update vehicle
    set vehicle_status = 'SOLD' -- set status from reserved to sold
    where vin = (select vin from deal where deal_id = new.deal_id); -- get vin from deal and match it to sale
    new.tax := (select deal_price from deal where deal_id = new.deal_id) * 0.095; -- calculate tax for deal
    return new;
end;
$$;

create or replace trigger trg_sale_before_insert before insert on sale for each row execute function fn_validate_sale();

select count(*) from sale where deal_id in (2, 1657);