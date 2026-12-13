# DIGITAL BOX — Aqua Cloud

Private and independent project repository. Official visual identity: Aqua Splash (#82CDD2 reference), cloud-inspired storefront. Existing public RC5 preview (reported, not verified here): https://gleeful-marshmallow-687573.netlify.app/

## Current source
The complete RC6 local staging source and 12 private product archives are under `DIGITAL-BOX-AQUA-RC6/`. The import commit is a358c58b51b04845b8490325afc9cb1555cce7a9; verified quality changes are in 7c15f74c374b25a83459506c6f7eb03268cf7747. Earlier reports that say the repository is empty are historical.

## Production transition
The separate `database/postgres-foundation.sql` is an initial PostgreSQL schema for a new dedicated database, not yet connected to the application. It denies default public access and keeps products inactive by default. The `digital-box-regression.yml` workflow checks the existing local commerce flows and the schema in disposable CI PostgreSQL. Review the actual workflow results before relying on the changes.

RC6 is private loopback-only staging, not a commercial launch. Do not bypass its startup guard or upload the entire repository to a static host. Keep all paid archives, credentials, customer data and backups private.

Remaining: dedicated persistent database and private storage, application adapter and production authentication/authorization, completed admin features, verified merchant/payment provider available in Yemen, deployment and end-to-end security tests. Payment remains disabled. Do not use or modify any other project's database or services.
