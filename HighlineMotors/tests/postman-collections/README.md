# Postman collections

Exported API test collections for the HighlineMotors backend.

- `HighlineMotors_Customer_Tests.postman_collection.json`
- `HighlineMotors_Employee_Tests.postman_collection.json`
- `HighlineMotors_Tests.postman_collection.json`

To use one: in Postman choose Import and select the file. Start the API (and the Postgres database, see `../../database/README.md`) before running the requests.

Postman's local workspace folders (`postman/`, `.postman/`) are gitignored. Re-export a collection into this folder when you change it so the repo copy stays current.
