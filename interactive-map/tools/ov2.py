import pyarrow.dataset as ds, pyarrow.fs as pfs, pyarrow.compute as pc, json
fs=pfs.S3FileSystem(anonymous=True,region='us-west-2')
d=ds.dataset('overturemaps-us-west-2/release/2026-11-18.0/theme=buildings/type=building/',filesystem=fs,format='parquet')
F=lambda k:pc.field(('bbox',k))
f=(F('xmin')>-79.3990)&(F('xmax')<-79.3860)&(F('ymin')>43.6585)&(F('ymax')<43.6690)
t=d.to_table(filter=f,columns=['id','names','height','num_floors','roof_shape','roof_height','facade_material','roof_material','facade_color','roof_color','class','min_height','geometry','sources'])
print(t.num_rows)
import pickle;pickle.dump(t.to_pylist(),open('ov.pkl','wb'))
