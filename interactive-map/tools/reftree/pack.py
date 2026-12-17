"""Pack rebuilt reference trees (build.py .npz files) into data/trees.bin.

Same layout as ez.bin (see ../ez_to_bin.py): uint32 header length, JSON header, then
4-byte aligned arrays. Positions are int16 / 16000, x and z divided by the crown radius (97th percentile of the leaves)
and y by the height, so the map can scale each tree to its own size. Leaves also carry
`c`, a uint8 crown-shading value per vertex (0..255).

    python3 -I tools/reftree/pack.py out/trees.bin T139.npz T314.npz ...
"""
import sys, json, struct, pathlib, gzip
import numpy as np

HERE = pathlib.Path(__file__).resolve().parent
SPECS = json.load(open(HERE / 'specs.json'))


def main():
    out, files = sys.argv[1], sys.argv[2:]
    blob, header = bytearray(), []

    def put(arr):
        while len(blob) % 4:
            blob.append(0)
        off = len(blob)
        blob.extend(arr.tobytes())
        t = {np.dtype('int16'): 'i16', np.dtype('uint16'): 'u16', np.dtype('int8'): 'i8', np.dtype('uint8'): 'u8'}[arr.dtype]
        return [off, arr.size, t]

    for f in files:
        key = pathlib.Path(f).stem
        sp = SPECS['trees'][key]
        d = np.load(f)
        bp, lp = d['bp'], d['lp']
        allp = np.concatenate([bp, lp])
        # crown radius: 97th percentile of the leaves, so one long limb doesn't shrink the crown on the map
        rmax = np.percentile(np.hypot(lp[:, 0], lp[:, 2]), 97)
        ymax = allp[:, 1].max()
        q = lambda p: np.round(np.stack([p[:, 0] / rmax, p[:, 1] / ymax, p[:, 2] / rmax], 1) * 16000).astype(np.int16).ravel()
        h = {'name': sp['species'], 'tag': key, 'leaf': sp['leaf'], 'asp': float(ymax / rmax),
             'b': {'p': put(q(bp)), 'n': put(np.round(d['bn'] * 127).astype(np.int8).ravel()), 'i': put(d['bi'].astype(np.uint16))},
             'l': {'p': put(q(lp)), 'uv': put(np.round(np.clip(d['luv'], 0, 1) * 65535).astype(np.uint16).ravel()),
                   'i': put(d['li'].astype(np.uint16)), 'c': put(np.round(np.clip(d['lc'], 0, 1) * 255).astype(np.uint8))}}
        assert len(bp) < 65536 and len(lp) < 65536, (key, len(bp), len(lp))
        header.append(h)
    hj = json.dumps(header, separators=(',', ':')).encode()
    hj += b' ' * ((4 - (4 + len(hj)) % 4) % 4)
    data = struct.pack('<I', len(hj)) + hj + bytes(blob)
    open(out, 'wb').write(data)
    open(str(out) + '.gz', 'wb').write(gzip.compress(data, 9, mtime=0))  # what the map loads
    print(len(header), 'trees,', len(data), 'bytes')


if __name__ == '__main__':
    main()
