# Private review editions

Use Python 3.12, PyMuPDF 1.26.6, Open Sans and Noto Serif on Linux. In a private working directory, put the 30 original editions in Originals/<id>.pdf and run render.py followed by qa.py with the same list of country IDs as arguments. The render step validates the source SHA-256 in ops/renew30-review.json, adds route and cost pages from src/data/dossierCorrections.json and writes Masters/<id>.pdf. The validation temporarily fills the workbook in memory and tests its persistence. The review hashes identify the owner review files. A fresh build may have a different PDF identifier.

Do not commit the source files or generated documents. These tools do not publish, change the catalogue, update free excerpts or change access to purchased files. Before a release, review the unresolved source items, recheck time-sensitive rules, reconcile page numbers in the preview and public contents, and verify delivery against the approved hash.
