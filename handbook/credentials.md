# CV, certificates and verification

Profile and CV record learning progress. Eligible section credentials require the applicable assessments, not just attendance. The server grades the certificate exam; optional minting is a separate consented network operation. A certificate records learning completion, not accreditation, employment readiness or monetary value.

## Verify a record

Use the serial printed on an intentionally shared certificate:

```https
GET https://www.grinddistrict.app/verify/{serial}.json
```

Serials have the form `GD-XXXX-XXXX`. A successful response reports record scope, course, issuer, issuance information where available, requirements and on-chain confirmation status. Historical assessment version may be unknown.

| Status | Meaning |
| --- | --- |
| 200 | One record found |
| 400 | Invalid serial format |
| 404 | Record not found |
| 409 | Ambiguous serial; no identity asserted |
| 503 | Verification unavailable; retry later |

On-chain status is distinct from a stored record. Do not infer a mint from the existence of a certificate. Never request a learner's recovery phrase or private key.
