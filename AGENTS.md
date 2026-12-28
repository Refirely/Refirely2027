# ReFIREly commercial release work

For launch tasks, read LAUNCH.md on release3/portugal-pilot and check the current branch head before making changes. Record decisions, test results, deployed revision and open blockers in the tracker at meaningful milestones. Push tracker updates to the private branch when authorized and verify the remote head. Report progress to the owner during active work sessions only. Do not schedule recurring messages. Keep credentials, customer records and paid content out of reports. Track the public site separately from private tests.

## Frontend design continuity
For every new or revised frontend feature, inspect the existing destination, discovery and store pages before styling. Match the existing typography, heading hierarchy, concise text, multicolour gradients, backgrounds, card radii, iconography, spacing and subtle motion. Reuse shared controls and CommerceUi where appropriate. Check the surrounding page, including loading, error and empty states, at mobile and desktop widths. Respect reduced motion and keyboard focus. Keep the customer and admin experiences visually consistent.
Use light, distinct colour pairings for major features, dark readable text, compact responsive pricing and country flags beside dropdown names. Preserve option values independently of display labels.

## Approved PDF archive in Google Drive

As part of every approved public checkout release or revision, copy the exact unmodified Master (including worksheets), preview and contents PDFs to the owner's private [approved archive](https://drive.google.com/drive/folders/1TntpUQT1IQM2ylNIil9kBNlzhborrqHx). Keep review drafts outside this folder. Do not publish Drive links on the website or change sharing. Google Cloud remains the delivery source.

Check SHA-256 and page counts against the approved release manifest first. Use the Drive connector with folder IDs Master 1qRTGXO1SChNcBvWCfXBIP7gzJakIaw7Z, Preview 1mBBw1l0DPkBoAO_D1wtibI49OhpTxve9 and Contents 1zgny-67bftHR43PfvXLAAVTAcFSstWHI. Name files Country - Role vX.Y - rREV.pdf. Keep earlier releases. If version and revision are reused for different bytes, append the first 12 SHA-256 characters. Check existing copies before uploading to prevent duplicates. Verify filenames, byte counts and folder IDs in Drive. Record the current revision and verification result in LAUNCH.md. If Drive is unavailable, report the missing copies and retry on resumption. Never archive customer-specific exports, payment records or credentials here.
