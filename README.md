# Project overview

CampusDrive is a local file workspace demonstration for ABES clubs and departments.

- Student name and roll number — to be supplied by the student
- Problem chosen — 3, CampusDrive

This repository currently contains a browser-based demonstration and a small HTTP server. File contents and activity exist only in the current browser session. The required multi-tenant cloud service is incomplete.

# System parameters

The values are in `config.js`.

| Parameter | Value |
| --- | --- |
| Tenant quota | 15 MiB |
| Share expiry | 10 minutes |
| Versions retained | 3 |
| File extensions | PDF, PNG, JPG, DOCX |

The demonstration applies the quota, version limit and extension list in the browser. Share expiry is a configured value only.

# Technical architecture

The implemented interface uses HTML, CSS and JavaScript served by Node.js. The browser holds demonstration files and history in memory. `server.js` serves the interface and provides a health response.

The required cloud architecture would include a hosted frontend and API on a PaaS, a managed database for persistent records, and a cloud object storage service for file contents. These layers have not been provisioned. See `architecture.png` for the proposed layout.

# Proof of zero cost

The frontend and health function are deployed on the Vercel Hobby plan. No paid plan or external database or file storage has been configured for this prototype. No card was entered as part of this work.

# Scaling to 800 users

The local demonstration has no shared backend for files. In the proposed deployment, simultaneous uploads could saturate storage bandwidth, database connections or function concurrency first. Scaling API instances can increase request capacity, while database connection limits and storage quotas still constrain throughput. Measure load and service limits before choosing capacity.

# Setup and API

Install Node.js 20 or newer. From this directory run `npm start`, then open http://localhost:3000. Run `npm run check` for JavaScript syntax checks.

Environment variable names are listed in `.env.example`. Set them in the process environment when needed. The local server does not automatically read a .env file. The deployed health response currently reports `roll_no: "UNSET"` because the student's roll number has not been provided.

Implemented endpoint

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /health | Returns problem number, roll number and deployment commit |

Required endpoints still to implement

- POST /api/files
- GET /api/files
- POST /api/files/{id}/share
- GET /s/{token}
- GET /api/tenants/{id}/usage

Tenant signup, invitations, roles, tenant isolation, persistent cloud storage, expiring links and server-side activity records remain outstanding. Browser checks are for demonstration only.

# Important links

| Item | Link |
| --- | --- |
| Live demo | https://campusdrive-kamrankhan4ku-5499.vercel.app/ |
| Health | https://campusdrive-kamrankhan4ku-5499.vercel.app/health |
| GitHub | https://github.com/kamran123405/campusdrive |
| Demo video | Pending |

# Declaration

AI assistance was used to draft the local interface, server and documentation. The student must review the work and provide an accurate personal declaration before submission.
