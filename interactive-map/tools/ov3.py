import pyarrow.dataset as ds, pyarrow.fs as pfs, pyarrow.compute as pc, pickle
fs=pfs.S3FileSystem(anonymous=True,region='us-west-2')
d=ds.dataset('overturemaps-us-west-2/release/2026-11-18.0/theme=transportation/type=segment/',filesystem=fs,format='parquet')
F=lambda k:pc.field(('bbox',k))
f=(F('xmin')>-79.3990)&(F('xmax')<-79.3860)&(F('ymin')>43.6585)&(F('ymax')<43.6690)
t=d.to_table(filter=f,columns=['names','class','subtype','geometry'])
print(t.num_rows);pickle.dump(t.to_pylist(),open('ovr.pkl','wb'))
