# ReFIREly search notifications

After publishing to Firebase and verifying production, notify IndexNow of new or substantially updated public pages. Include their exact canonical paths from the sitemap. For example, following a Portugal editorial release, run

    python3 scripts/indexnow.py /country/portugal /dossier/portugal --submit

Omit --submit to check the published key, sitemap and selection without notifying the search engines. The script needs Python 3 and curl. Keep the public verification file in the hosting root. Run --initial --submit only for initial site registration. Do not resubmit every page for routine builds. This script handles pages still present in the sitemap. Removed URLs need a separate removal notification.

Log the HTTP response in LAUNCH.md. HTTP 200 acknowledges receipt and 202 means key validation is pending. Neither guarantees indexing. If throttled, defer further submissions.
