import urllib.request
import struct
import io
import zipfile

URL = "https://zenodo.org/records/18209839/files/VDzSL.zip"
TOTAL_SIZE = 1230069152

def fetch_range(start, end):
    headers = {
        "Range": f"bytes={start}-{end}",
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
    }
    req = urllib.request.Request(URL, headers=headers)
    with urllib.request.urlopen(req) as resp:
        return resp.read()

print("Fetching last 128KB of VDzSL.zip from Zenodo...")
tail_size = 128 * 1024
tail_data = fetch_range(TOTAL_SIZE - tail_size, TOTAL_SIZE - 1)

# Find End of Central Directory (EOCD) magic 0x06054b50
eocd_magic = b"\x50\x4b\x05\x06"
eocd_pos = tail_data.rfind(eocd_magic)
if eocd_pos == -1:
    print("EOCD not found in last 128KB, trying 1MB...")
    tail_size = 1024 * 1024
    tail_data = fetch_range(TOTAL_SIZE - tail_size, TOTAL_SIZE - 1)
    eocd_pos = tail_data.rfind(eocd_magic)

if eocd_pos == -1:
    # Check for Zip64 EOCD locator 0x07064b50
    zip64_loc = tail_data.rfind(b"\x50\x4b\x06\x07")
    print(f"Zip64 locator: {zip64_loc}")
    print("Could not find standard EOCD. Printing sample tail bytes...")
    print(tail_data[-200:])
else:
    print(f"Found EOCD at offset {eocd_pos} from tail!")
    # Parse EOCD:
    # offset 10: 2 bytes total entries in CD on this disk
    # offset 12: 2 bytes total entries in CD
    # offset 14: 4 bytes size of CD
    # offset 16: 4 bytes offset of start of CD
    num_entries = struct.unpack_from("<H", tail_data, eocd_pos + 10)[0]
    cd_size = struct.unpack_from("<I", tail_data, eocd_pos + 14)[0]
    cd_offset = struct.unpack_from("<I", tail_data, eocd_pos + 16)[0]
    print(f"Total entries: {num_entries}, CD Size: {cd_size} bytes, CD Offset: {cd_offset}")

    # Fetch Central Directory
    print(f"Fetching Central Directory from byte {cd_offset} to {cd_offset + cd_size - 1}...")
    cd_data = fetch_range(cd_offset, cd_offset + cd_size - 1)

    # Parse central directory entries
    # Magic: 0x02014b50
    cd_magic = b"\x50\x4b\x01\x02"
    offset = 0
    files = []
    while offset < len(cd_data):
        if cd_data[offset:offset+4] != cd_magic:
            break
        flags = struct.unpack_from("<H", cd_data, offset + 8)[0]
        method = struct.unpack_from("<H", cd_data, offset + 10)[0]
        comp_size = struct.unpack_from("<I", cd_data, offset + 20)[0]
        uncomp_size = struct.unpack_from("<I", cd_data, offset + 24)[0]
        fname_len = struct.unpack_from("<H", cd_data, offset + 28)[0]
        extra_len = struct.unpack_from("<H", cd_data, offset + 30)[0]
        comment_len = struct.unpack_from("<H", cd_data, offset + 32)[0]
        local_header_offset = struct.unpack_from("<I", cd_data, offset + 42)[0]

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
            "offset": local_header_offset
        })

        offset += 46 + fname_len + extra_len + comment_len

    print(f"Successfully parsed {len(files)} files in ZIP archive!")
    
    # Save file list
    import json
    with open("backend/ai/data/zenodo_files.json", "w", encoding="utf-8") as f:
        json.dump(files, f, ensure_ascii=False, indent=2)
    print("Saved file list to backend/ai/data/zenodo_files.json")

    # Sample top directories / classes
    dirs = set()
    for f in files:
        parts = f["name"].split("/")
        if len(parts) > 1:
            dirs.add(parts[0] if len(parts) == 2 else parts[1])
    print(f"Discovered sign classes / folders: {len(dirs)}")
    print("Sample entries:")
    for f in files[:20]:
        print(f"  {f['name']} ({f['comp_size']} bytes)")
