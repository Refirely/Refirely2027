# Five private v1.0 editions

These scripts capture the December 27 private build. Copy this directory into /workspace/NextFive/Approval with the five lowercase atlas JSON exports. The separate tenwork renderer, V1 notices, project artwork and font environment are required. The reviewed planning entries are stored in ref/src/data/fiveEditions.json. Create ready/{Brazil,Croatia,Cyprus,Mauritius,Uruguay} and run bash run there. Do not publish from the build folder.

Check the five validation logs, run python match.py (56 entries each, empty error arrays), python core.py (no missing facts) and python scenes.py for visual inspection. Build the private app into site and run python pages.py for rendered overview comparisons. These are editorial checks, separate from publishing and entitlement changes.
