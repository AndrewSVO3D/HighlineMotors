# Database scripts

Run against the `highline_motors` Postgres database, in this order:

1. `schema/make_tables.sql`
2. `schema/triggers.sql`
3. `schema/procedure_finalize_sale.sql`
4. `schema/view_dealer_sales_report.sql`
5. `seed/add_data.sql` (sample data)

`queries/` holds standalone report queries and is not part of setup.

These files in the repo are the source of truth. Edit them here, not in DataGrip scratch copies.
