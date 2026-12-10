# Emad master v2 · asset licences and provenance

All third-party data used to build the Emad digital human is CC0 (public domain dedication) from the MakeHuman community. No paid service was used. **No photograph of the owner was uploaded anywhere**; the photographs were only looked at by the author to hand-tune morph values.

| Asset | Source | Licence | Evidence |
|---|---|---|---|
| Base body mesh `base.obj` (13,380 body vertices, UVs) | github.com/makehumancommunity/makehuman `makehuman/data/3dobjs/base.obj` (raw.githubusercontent.com) | CC0 | file header: "explicitly released as CC0 in september 2020" |
| 2,500+ morph targets (macro, head, nose, eyes, mouth, ears, chin, cheek, neck, expression units) | PyPI `makehuman==1.3.2` wheel, `data/targets.npz` | CC0 | `targets/targets.license`: "author MakeHuman Team, license CC0" |
| Skeleton `default.mhskel` (163 bones, finger and toe bones, face bones) and `default_weights.mhw` | same repository `makehuman/data/rigs/` | CC0 | `"license": "CC0 (c) 2020/2021 Data Collection AB, Joel Palmius, Jonas Hauquier"` |
| Eye proxy `high-poly` (fitted to the body through the `.mhclo` map) | same repository `makehuman/data/eyes/high-poly/` | CC0 | file header |
| Code (MakeHuman application, AGPL) | **not used**; only the CC0 data files above are read by `blender/mh_base.py` | n/a | |

Everything else is generated procedurally in Blender 5.3 (`bpy` from PyPI, GPL): skin shader, eye shader, strand hair / beard / eyebrows (Curves objects), clothing shells, lighting.

Not downloadable in this environment (host blocked): `static.makehumancommunity.org` (MPFB asset packs, hair and clothing meshes), `extensions.blender.org`, `download.blender.org`. MPFB itself was therefore not installed; the MakeHuman data was read directly instead.
