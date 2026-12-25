"""Run at the end of a source research batch. Only stage private editions on explicit request."""
import argparse,json,pathlib,subprocess
p=argparse.ArgumentParser()
p.add_argument('output',type=pathlib.Path)
p.add_argument('countries',nargs='+',help='Destination IDs approved for this review batch')
p.add_argument('--stage',action='store_true',help='Use authenticated gcloud to back up privately')
args=p.parse_args()
subprocess.run(['npm','run','editions'],check=True)
history=json.loads(pathlib.Path('src/data/editionHistory.json').read_text())
if set(args.countries)-history.keys():p.error('Unknown country ID')
subprocess.run(['python3','tools/editions.py',str(args.output),*args.countries],check=True)
if args.stage:
 for key in args.countries:
  entry=history[key]
  matches=list((args.output/key).glob('v2.'+str(4+entry['revision'])+'-'+entry['hash'][:12]+'/*/manifest.json'))
  manifest=max(matches,key=lambda f:f.stat().st_mtime_ns)
  if json.loads(manifest.read_text())['research']!=entry:raise ValueError('Stale file')
  subprocess.run(['python3','tools/stage-editions.py',str(manifest.parent)],check=True)
