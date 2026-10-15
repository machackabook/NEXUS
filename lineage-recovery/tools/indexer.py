#!/usr/bin/env python3
"""Private-source hash scanner and optional ChatGPT message-parent branch ranker."""
import argparse, hashlib, json, pathlib, re, zipfile
INDICATORS={
  'install_on_start':r'\bnpm\s+install\b|\bnpx\s+--yes\b',
  'unsafe_shell':r'\brm\s+-rf\b|\bdd\s+if=',
  'cdn':r'https?://(?:cdn\.|cdnjs\.|unpkg\.|fonts\.googleapis)',
  'synthetic_metric':r'\bMath\.random\s*\(',
  'dynamic_eval':r'\beval\s*\(|new\s+Function\s*\(',
  'credential_ref':r'\b(?:api[_-]?key|client_secret|password|access_token)\b',
  'credential_shape':r'AIza[\w-]{30,}|github_pat_[\w]{40,}|sk-(?:proj-)?[\w-]{28,}',
}
EXT={'.md','.txt','.py','.js','.ts','.html','.json','.css','.sh','.yml','.yaml'}
def digest(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for b in iter(lambda:f.read(1024*1024),b''):h.update(b)
 return h.hexdigest()
def scan(root):
 output=[]
 for p in sorted(root.rglob('*')):
  if not p.is_file() or p.is_symlink():continue
  rel=p.relative_to(root).as_posix(); rec={'path':rel,'size_bytes':p.stat().st_size,'sha256':digest(p),'indicators':{}}
  if p.suffix.lower() in EXT and p.stat().st_size < 12_000_000:
   for line_no,line in enumerate(p.read_text('utf-8',errors='replace').splitlines(),1):
    for name,pattern in INDICATORS.items():
     if re.search(pattern,line,re.I):rec['indicators'].setdefault(name,[]).append(line_no)
  if p.suffix.lower()=='.zip':
   try:
    with zipfile.ZipFile(p) as z:
     rec['zip_members']=len(z.namelist())
     rec['unsafe_zip_paths']=sum(n.startswith('/') or '..' in pathlib.PurePosixPath(n).parts for n in z.namelist())
   except zipfile.BadZipFile:rec['error']='INVALID_ZIP'
  output.append(rec)
 return output
def chats(source):
 data=json.loads(source.read_text('utf-8'))
 if isinstance(data,dict):data=data.get('conversations',[])
 ranks=[]
 for c in data:
  nodes=c.get('mapping') or {};cache={};visiting=set()
  def depth(node):
   if node in cache:return cache[node]
   if node in visiting:return 0
   visiting.add(node)
   parent=(nodes.get(node) or {}).get('parent')
   value=1+depth(parent) if parent in nodes else 1
   visiting.remove(node);cache[node]=value;return value
  link=next((c[k] for k in ('share_url','conversation_url','url') if isinstance(c.get(k),str) and c[k].startswith('https://')),None)
  ranks.append({'title':c.get('title'),'conversation_id':c.get('id'),'max_parent_depth':max((depth(k) for k in nodes),default=0),'link_from_export':link,'link_needs_verification':link is None})
 return sorted(ranks,key=lambda x:-x['max_parent_depth'])
def main():
 a=argparse.ArgumentParser();a.add_argument('--root',type=pathlib.Path,required=True);a.add_argument('--out',type=pathlib.Path,required=True);a.add_argument('--chat-json',type=pathlib.Path)
 x=a.parse_args()
 if not x.root.is_dir():a.error('source root missing')
 x.out.mkdir(parents=True,exist_ok=True)
 files=scan(x.root)
 (x.out/'file_index.json').write_text(json.dumps(files,indent=2,ensure_ascii=False)+'\n')
 if x.chat_json:(x.out/'chat_depth.json').write_text(json.dumps(chats(x.chat_json),indent=2,ensure_ascii=False)+'\n')
 print('Indexed:',len(files),'files; flagged:',sum(bool(y['indicators']) or 'error' in y for y in files))
 print('Read-only. No artifact execution, secret values or GitHub writes.')
if __name__=='__main__':main()
