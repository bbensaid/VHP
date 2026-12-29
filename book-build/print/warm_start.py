# Carry a settled print layout from one book version to the next (used v45 -> v46, 2026-12-28).
# Usage: warm_start.py OLD_state.json NEW_state.json   (edit the two .docx names below first)
import sys,json,re,zipfile
sys.path.insert(0,'book-build/print')
import print_copy as pc
def load(p):
    h,b,t=pc.split_body(zipfile.ZipFile(p).read('word/document.xml').decode());g=pc.find_groups(b);s=pc.segment_of(b);return b,g,s
o=load('HTR_Book_v45.docx');n=load('HTR_Book_v46.docx')
print('blocks',len(o[0]),len(n[0]),'groups',len(o[1]),len(n[1]),'segs',o[2][-1]+1,n[2][-1]+1)
st=json.load(open(sys.argv[1]));print({k:(len(v) if hasattr(v,'__len__') else v) for k,v in st.items()})
def segs(x):
    d={}
    for i,s in enumerate(x[2]): d.setdefault(s,[]).append(i)
    return d
grid=re.compile(r'<w:gridCol w:w="(\d+)"')
def sig(x,ids): return tuple(pc.kind(x[0][i])+pc.text(x[0][i])+('|'.join(grid.findall(x[0][i])) if pc.kind(x[0][i])=='tbl' else '') for i in ids)
so,sn=segs(o),segs(n);inv={sig(o,v):v for v in so.values()}
bm={};soft=set();chg=[]
for k,v in sn.items():
    m=inv.get(sig(n,v))
    if m: bm.update(zip(m,v))
    else:
        c=so.get(k,[]); same=len(c)==len(v) and all(pc.kind(o[0][i])==pc.kind(n[0][j]) for i,j in zip(c,v))
        if same: bm.update(zip(c,v)); soft.update(v)
        chg.append(('warm' if same else 'FRESH',k,next((pc.text(n[0][i])[:40] for i in v if pc.text(n[0][i]).strip()),''),sum(g['start'] in v for g in n[1])))
print('changed',chg)
ngs={g['start']:g['id'] for g in n[1]};gm={g['id']:ngs[bm[g['start']]] for g in o[1] if g['start'] in bm}
new={'round':0}
for k in('moves','done','hist','banned'): new[k]={str(gm[int(a)]):v for a,v in st.get(k,{}).items() if int(a) in gm}
softg={str(g['id']) for g in n[1] if g['start'] in soft}
for k in('done','hist','banned'): new[k]={a:v for a,v in new[k].items() if a not in softg}
new['breaks']=sorted(str(gm[int(a)]) for a in st['breaks'] if int(a) in gm)
for k in('hbreaks','hkeep'): new[k]=sorted(bm[j] for j in st.get(k,[]) if j in bm)
json.dump(new,open(sys.argv[2],'w'),indent=1,sort_keys=True)
print({k:(len(v) if hasattr(v,'__len__') else v) for k,v in new.items()})
