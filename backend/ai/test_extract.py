import struct
import zlib
import subprocess
import json
import os

with open('C:/Users/aya/.gemini/antigravity/scratch/wasla-signconnect-dz/backend/ai/data/vdzsl_inventory.json', 'r', encoding='utf-8') as f:
    inv = json.load(f)

# Find sample
sample = [f for f in inv['file_details'] if f['name'] == 'VDzSL/signer0/cam3/10.mp4'][0]
offset = sample['local_offset']
fetch_len = 30 + len(sample['name'].encode('utf-8')) + 128 + sample['comp_size']
start_byte = offset
end_byte = offset + fetch_len

temp_chunk = 'C:/Users/aya/.gemini/antigravity/scratch/wasla-signconnect-dz/backend/ai/data/temp_chunk.bin'
print(f'Fetching bytes {start_byte}-{end_byte}...')
cmd = f'curl.exe -s -H "Range: bytes={start_byte}-{end_byte}" -o "{temp_chunk}" https://zenodo.org/records/18209839/files/VDzSL.zip'
subprocess.run(cmd, shell=True, check=True)

with open(temp_chunk, 'rb') as f:
    chunk = f.read()

magic = chunk[:4]
fn_len = struct.unpack_from('<H', chunk, 26)[0]
extra_len = struct.unpack_from('<H', chunk, 28)[0]
header_len = 30 + fn_len + extra_len
comp_data = chunk[header_len : header_len + sample['comp_size']]
print(f'Header len: {header_len}, Comp data len: {len(comp_data)}, Expected: {sample["comp_size"]}')

if sample['method'] == 8:
    video_bytes = zlib.decompress(comp_data, -15)
else:
    video_bytes = comp_data

print(f'Decompressed video size: {len(video_bytes)} bytes, Expected: {sample["uncomp_size"]}')
out_path = 'C:/Users/aya/.gemini/antigravity/scratch/wasla-signconnect-dz/backend/ai/data/test_10.mp4'
with open(out_path, 'wb') as f:
    f.write(video_bytes)

print('Saved video to', out_path)
