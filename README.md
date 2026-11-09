```
## My system: DugoLink: Blood Donor Registry

**Developer:** Via Mae Cabactulan (BSIT-3D)

### The problem in my own words
In Sta. Lumina, when a patient needs blood, families post urgent requests on social media and wait for strangers to reply. The municipal blood program only keeps donor names on a spreadsheet that is rarely updated and does not show who can donate again. DugoLink will keep one registry of donors with their blood type, barangay and donation history, so the coordinator can quickly find donors who are eligible right now.

### Roles
| Role | What they can do |
| --- | --- |
| Donor | Register, log in, view their own donations and next eligible date, view open blood requests and respond to them  |
| Blood Program Coordinator | Log in, record donations, post blood requests, search eligible donors by blood type and barangay, view donors and responses, edit and delete donors, donations and requests |

### Resources (my database tables)
| Resource | Fields |
| --- | --- |
| User | id, full_name, email, password_hash, role |
| Donors | id, user_id, blood_type, barangay, contact_number  |
| Donations | id, donor_id, donation_date |
| Blood Requests | id, patient_name, blood_type, barangay, status |
| responses | id, request_id, donor_id |

### Key feature
The system computes each donor's next eligible donation date from their last donation date, and uses it when searching donors by blood type. It also blocks recording a donation for a donor who is not yet eligible. This has to be checked in PHP because anyone could skip the React page and send a request straight to the API.

### Rules (who can do what)
- A donor can only see their own donations and next eligible date.
- Only the coordinator can record donations, post blood requests and search donors.
-  A donation cannot be recorded before the donor's next eligible date, and the PHP API rejects it.
- Only donors can respond to a blood request, and only while it is open.
- Every API endpoint checks the user's role on the server, and passwords are stored hashed.
```
