"""ホーム画面用アイコン（PNG）を つくる。追加ライブラリなし。
   python3 scripts/make-icons.py で public/ に書き出す。"""
import struct, zlib, os

ART = [
    "SSSSSSSSSSSSYYSS",
    "SSSSSSSSSSSSYYSS",
    "SSSSSSSSSSSSSSSS",
    "SSSSSSTTTTSSSSSS",
    "SSSSSSTkTTSSSSSS",
    "SSSSSSTTTTSSSSSS",
    "SSSSSTTTSSSSSSSS",
    "SSTSTTTTTSSSSSSS",
    "SSTTTTTTSSSSSSSS",
    "SSSTTTTTSSSSSSSS",
    "SSSSTSSTSSSSSSSS",
    "GGGPQPQPQPQPQGGG",
    "DDDWWWWWWWWWWDDD",
    "DDDWWwWWWWWwWDDD",
    "DDDWWWWWWWWWWDDD",
    "DDDWWWWwWWWWWDDD",
]
PAL = {
    'S': (191, 230, 255), 'Y': (255, 213, 74), 'T': (93, 187, 76), 'k': (30, 42, 20),
    'G': (108, 194, 74), 'D': (155, 107, 67), 'P': (233, 162, 59), 'Q': (244, 199, 106),
    'W': (63, 147, 214), 'w': (127, 192, 240),
}

def png(path, size):
    rows = []
    for y in range(size):
        r = bytearray([0])
        for x in range(size):
            r += bytes(PAL[ART[y * 16 // size][x * 16 // size]])
        rows.append(bytes(r))
    raw = zlib.compress(b''.join(rows), 9)
    def chunk(t, d):
        return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    data = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', size, size, 8, 2, 0, 0, 0)) + chunk(b'IDAT', raw) + chunk(b'IEND', b'')
    open(path, 'wb').write(data)

out = os.path.join(os.path.dirname(__file__), '..', 'public')
os.makedirs(out, exist_ok=True)
png(os.path.join(out, 'apple-touch-icon.png'), 180)
png(os.path.join(out, 'icon-192.png'), 192)
png(os.path.join(out, 'icon-512.png'), 512)
print('ok')
