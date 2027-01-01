# Account deletion and accessibility review

## Scope
Review candidate only. No production data was accessed or deleted. This is not a legal certification or a complete accessibility audit.

## Account deletion
- The authenticated endpoint checks each existing cleanup operation, including certificate passes and direct-message media. Failures return a retryable error instead of a false success.
- The player row is removed last. If identity removal fails after that, an authenticated retry can finish it. The client no longer treats a 404 as successful deletion.
- Tests use synthetic database and identity failures only. A disposable signed-in test account and isolated storage/database are still needed to verify real behavior end to end.
- Check financial retention before release: wallet ledger foreign keys and payment records may require a documented retention or pseudonymisation policy and a migration. Do not purge financial records blindly. Check all other linked tables, backups, caches, concurrent writes, provider deletion and public credential withdrawal. This implementation is not a transactional erasure system.
- On-chain attestations and third-party copies cannot be erased by deleting a game account. Explain this accurately in the notice.

## Accessibility
- Check entry, age choice, Campus, Profile and account controls with keyboard only, screen reader, zoom, reduced motion and both themes. Verify focus returns to the opener and never escapes an open modal.
- Test the 3D city with non-pointer alternatives and accessible text routes. Verify touch target sizes and contrast on real Android hardware. Automated checks alone do not establish WCAG conformance.
- Reference: https://www.w3.org/TR/WCAG22/

## Privacy release gate
- The public notice describes guest storage, optional analytics, public credentials and deletion. Before publishing a revised legal notice, confirm the controller contact, processor list, purposes and lawful bases, retention, transfer safeguards and rights-request procedure with the owner and qualified counsel.
- Review age assurance and children’s data separately. Confirm whether NDPC registration, a DPO or a DPIA is applicable; do not equate browser sessions with individual people.
- Reference: https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf
- Reference: https://ndpc.gov.ng/wp-content/uploads/2025/03/NDP-ACT-GAID-2025-MARCH-20TH.pdf
