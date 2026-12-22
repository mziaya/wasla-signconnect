import struct
import json
from collections import defaultdict

CD_PATH = "C:/Users/aya/.gemini/antigravity/scratch/wasla-signconnect-dz/backend/ai/data/cd.bin"

with open(CD_PATH, "rb") as f:
    cd_data = f.read()

offset = 0
files = []
cd_magic = b"\x50\x4b\x01\x02"

while offset < len(cd_data):
    if cd_data[offset:offset+4] != cd_magic:
        break
    method = struct.unpack_from("<H", cd_data, offset + 10)[0]
    comp_size = struct.unpack_from("<I", cd_data, offset + 20)[0]
    uncomp_size = struct.unpack_from("<I", cd_data, offset + 24)[0]
    fname_len = struct.unpack_from("<H", cd_data, offset + 28)[0]
    extra_len = struct.unpack_from("<H", cd_data, offset + 30)[0]
    comment_len = struct.unpack_from("<H", cd_data, offset + 32)[0]
    local_offset = struct.unpack_from("<I", cd_data, offset + 42)[0]

    fname_bytes = cd_data[offset + 46 : offset + 46 + fname_len]
    try:
        fname = fname_bytes.decode('utf-8')
    except:
        fname = fname_bytes.decode('latin1', errors='replace')

    files.append({
        "name": fname,
        "comp_size": comp_size,
        "uncomp_size": uncomp_size,
        "method": method,
        "local_offset": local_offset
    })

    offset += 46 + fname_len + extra_len + comment_len

print(f"Total entries in VDzSL Central Directory: {len(files)}")

# Group by category / sign
signs_map = defaultdict(list)
for f in files:
    parts = f["name"].replace("\\", "/").split("/")
    if len(parts) >= 2:
        category_or_sign = parts[1] if parts[0] == "VDzSL" or parts[0] == "" else parts[0]
        signs_map[category_or_sign].append(f)

print(f"Unique signs / subdirectories: {len(signs_map)}")

# List the first 40 sign names
sign_names = sorted(signs_map.keys())
print("\nFirst 40 sign classes in VDzSL:")
for s in sign_names[:40]:
    sample = signs_map[s][0]["name"]
    print(f" - {s} ({len(signs_map[s])} videos, e.g. {sample})")

with open("C:/Users/aya/.gemini/antigravity/scratch/wasla-signconnect-dz/backend/ai/data/vdzsl_inventory.json", "w", encoding="utf-8") as out:
    json.dump({
        "total_files": len(files),
        "total_classes": len(signs_map),
        "classes": {k: [item["name"] for item in v] for k, v in signs_map.items()},
        "file_details": files
    }, out, ensure_ascii=False, indent=2)

print("\nSaved inventory to backend/ai/data/vdzsl_inventory.json")
