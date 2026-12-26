"""Bakes the archived Rodaycian portraits (seven expressions, drawn and photographic) into one image of face cards laid
out in the front view of Head 003R, so any page that shows that head can wear the face.

  python prototype/tools/bake_face_cards.py OUT.webp      needs numpy and Pillow

Card area: x -.72 to .72, y -.95 to .85 in head units. Columns: EXPRESSIONS. Rows: drawn, photographic.
"""
import json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
EXPRESSIONS = ['neutral', 'smile', 'blink-half', 'blink-closed', 'mouth-parted', 'mouth-ah', 'mouth-oo']
W, H, X0, X1, Y0, Y1 = 320, 400, -.72, .72, -.95, .85
A = {a['id']: a['position'] for a in json.load(open(os.path.join(ROOT, 'heads/Head_003R_Rounded/anchors.json')))['anchors']}
# Where the same features sit in the portraits, in thousandths of the picture. Each style was framed once for all its expressions.
MARKS = {
    'authored': {'eye_in': (425, 452), 'eye_out': (290, 445), 'nose': (500, 600), 'ala': (443, 597), 'mouth': (415, 687), 'lip_top': (500, 676), 'lip_low': (500, 712), 'chin': (500, 837), 'top': (500, 13), 'side_hi': (195, 300), 'side_mid': (240, 540), 'jaw': (322, 750)},
    'photo': {'eye_in': (427, 450), 'eye_out': (295, 432), 'nose': (500, 604), 'ala': (440, 604), 'mouth': (400, 705), 'lip_top': (500, 690), 'lip_low': (500, 728), 'chin': (500, 866), 'top': (492, 10), 'side_hi': (203, 300), 'side_mid': (232, 540), 'jaw': (300, 750)},
}

def silhouette(y):  # half width of the head shell at a height
    v = np.array([[float(q) for q in l.split()[1:4]] for l in open(os.path.join(ROOT, 'heads/Head_003R_Rounded/head.obj')) if l.startswith('v ')])[:2747]
    return np.abs(v[np.abs(v[:, 1] - y) < .04][:, 0]).max()

def pairs(style):
    m, out = MARKS[style], []
    def both(k, x, y): out.extend([(m[k][0], m[k][1], -x, y), (1000 - m[k][0], m[k][1], x, y)])
    def mid(k, y): out.append((m[k][0], m[k][1], 0, y))
    both('eye_in', A['eye_L_inner'][0], A['eye_L_inner'][1]); both('eye_out', A['eye_L_outer'][0], A['eye_L_outer'][1])
    both('ala', A['ala_L'][0] + .045, A['ala_L'][1] - .01); both('mouth', A['mouth_L_corner'][0], A['mouth_L_corner'][1])
    mid('nose', A['ala_L'][1] - .02); mid('lip_top', -.53); mid('lip_low', A['lower_lip_center'][1] - .015); mid('chin', A['chin_tip'][1]); mid('top', 1.0)
    both('side_hi', silhouette(.36) * 1.03, .36); both('side_mid', silhouette(-.18) * 1.03, -.18); both('jaw', silhouette(-.68) * 1.05, -.68)
    return np.array(out, float)

def spline(src, dst):  # thin-plate spline from head position to picture position
    n = len(src); d = np.linalg.norm(src[:, None] - src[None], axis=2); K = np.where(d > 0, d * d * np.log(d + 1e-12), 0) + np.eye(n) * 2e-4
    P = np.c_[np.ones(n), src]; w = np.linalg.solve(np.block([[K, P], [P.T, np.zeros((3, 3))]]), np.r_[dst, np.zeros((3, 2))])
    def f(p):
        e = np.linalg.norm(p[:, None] - src[None], axis=2)
        return np.where(e > 0, e * e * np.log(e + 1e-12), 0) @ w[:n] + np.c_[np.ones(len(p)), p] @ w[n:]
    return f

def main(out):
    xs, ys = X0 + (np.arange(W) + .5) / W * (X1 - X0), Y1 - (np.arange(H) + .5) / H * (Y1 - Y0)
    grid = np.stack(np.meshgrid(xs, ys), -1).reshape(-1, 2); sheet = np.zeros((H * 2, W * len(EXPRESSIONS), 3)); tone = {}
    for r, style in enumerate(MARKS):
        q = pairs(style); at = spline(q[:, 2:], q[:, :2])(grid); seen = []
        for c, name in enumerate(EXPRESSIONS):
            im = np.asarray(Image.open(os.path.join(ROOT, f'reference-archive/rodaycian-portraits/female/{style}-{name}.png')).convert('RGB').resize((1000, 1000), Image.LANCZOS), float)
            x, y = np.clip(at[:, 0], 0, 998.9), np.clip(at[:, 1], 0, 998.9); i, j = x.astype(int), y.astype(int); a, b = (x - i)[:, None], (y - j)[:, None]
            s = (im[j, i] * (1 - a) + im[j, i + 1] * a) * (1 - b) + (im[j + 1, i] * (1 - a) + im[j + 1, i + 1] * a) * b
            sheet[r * H:(r + 1) * H, c * W:(c + 1) * W] = s.reshape(H, W, 3)
            seen.append(np.median(np.concatenate([im[200:300, 380:620].reshape(-1, 3), im[560:640, 280:400].reshape(-1, 3), im[560:640, 600:720].reshape(-1, 3)]), 0))
        tone[style] = np.median(seen, 0)  # the portraits of one style differ a little in colour, which would flash when an expression changes
        for c, t in enumerate(seen): sheet[r * H:(r + 1) * H, c * W:(c + 1) * W] *= tone[style] / t
    Image.fromarray(np.clip(sheet, 0, 255).astype(np.uint8)).save(out, quality=84, method=6)
    print(out, os.path.getsize(out), 'bytes; skin', {k: '#%02x%02x%02x' % tuple(int(v) for v in t) for k, t in tone.items()})

if __name__ == '__main__': main(sys.argv[1])
