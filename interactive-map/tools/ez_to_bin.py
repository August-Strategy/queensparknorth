"""Pack the baked EZ-Tree models (ez.json, base64) into one binary file (data/ez.bin).

Layout: uint32 header length, a UTF-8 JSON header, then the raw arrays, each
starting on a 4-byte boundary. Header: [{name, leaf, asp, l: {p, uv, i}, b: {p, n, i}}]
where each array entry is [byteOffset, length, type] (type: i16, u16 or i8).
About 25% smaller than base64 JSON, and decoded without atob.

    python3 tools/ez_to_bin.py path/to/ez.json [--drop 'Red oak' 'White oak']

Species rebuilt from scans (tools/reftree, data/trees.bin) are dropped here.
"""
import base64, gzip, json, struct, sys, pathlib

root = pathlib.Path(__file__).resolve().parent.parent
EZ = json.load(open(sys.argv[1]))
DROP = set(sys.argv[sys.argv.index('--drop') + 1:]) if '--drop' in sys.argv else set()
EZ = [e for e in EZ if e['name'] not in DROP]
TYPES = {'p': ('i16', 2), 'uv': ('u16', 2), 'i': ('u16', 2), 'n': ('i8', 1)}
blob, header = bytearray(), []
for e in EZ:
    h = {k: v for k, v in e.items() if k not in ('l', 'b')}
    for part in ('l', 'b'):
        h[part] = {}
        for k, b64 in e[part].items():
            raw = base64.b64decode(b64)
            while len(blob) % 4: blob.append(0)
            t, size = TYPES[k]
            h[part][k] = [len(blob), len(raw) // size, t]
            blob += raw
    header.append(h)
hj = json.dumps(header, separators=(',', ':')).encode()
pad = (4 - (4 + len(hj)) % 4) % 4
hj += b' ' * pad
# array offsets in the header count from the start of the data block
out = struct.pack('<I', len(hj)) + hj + bytes(blob)
open(root / 'data/ez.bin', 'wb').write(out)
open(root / 'data/ez.bin.gz', 'wb').write(gzip.compress(out, 9, mtime=0))  # what the map loads
print(len(EZ), 'models,', len(out), 'bytes')
