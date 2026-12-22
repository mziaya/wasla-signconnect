import os
import json
import struct
import zlib
import subprocess
import time
from concurrent.futures import ThreadPoolExecutor, as_completed

BASE_DIR = "C:/Users/aya/.gemini/antigravity/scratch/wasla-signconnect-dz/backend/ai"
INVENTORY_FILE = os.path.join(BASE_DIR, "data/vdzsl_inventory.json")
OUTPUT_DIR = os.path.join(BASE_DIR, "data/dataset_videos")
URL = "https://zenodo.org/records/18209839/files/VDzSL.zip"

TARGET_SIGNS = [
    # Greetings & Courtesies
    "مرحبا",
    "شكرا",
    "من فضلك",
    "صباح",
    # Administrative & Public Counter
    "دائرة",
    "عمل",
    "قانون",
    "محكمة",
    # Confirmation & Status
    "نعم",
    "لا",
    "لا أعلم",
    "جديد",
    "اليوم",
    # Administrative Inquiries
    "أين",
    "متى",
    "كم",
    "كيف",
    # Counter Interaction Pronouns
    "أنا",
    "أنت",
    # Numbers (Queue, Counter, Form Steps)
    "1",
    "2",
    "3",
    "4",
    "5"
]

def load_target_files():
    with open(INVENTORY_FILE, "r", encoding="utf-8") as f:
        inv = json.load(f)

    target_files = []
    for item in inv["file_details"]:
        name = item["name"].replace("\\", "/")
        if not name.endswith(".mp4"):
            continue
        sign_name = name.split("/")[-1].replace(".mp4", "")
        if sign_name in TARGET_SIGNS:
            target_files.append((sign_name, item))

    print(f"Total target sign classes: {len(TARGET_SIGNS)}")
    print(f"Total matching video files to download: {len(target_files)}")
    return target_files

def download_and_extract_file(sign_name, item, temp_dir):
    try:
        offset = item["local_offset"]
        comp_size = item["comp_size"]
        # Allow extra buffer for local header (30 + fname_len + extra_len)
        fetch_len = 30 + len(item["name"].encode("utf-8")) + 256 + comp_size
        start_byte = offset
        end_byte = offset + fetch_len

        # Unique temp chunk name
        temp_chunk = os.path.join(temp_dir, f"chunk_{item['local_offset']}.bin")
        curl_cmd = [
            "curl.exe", "-s",
            "-H", f"Range: bytes={start_byte}-{end_byte}",
            "-o", temp_chunk,
            URL
        ]
        res = subprocess.run(curl_cmd, capture_output=True, timeout=30)
        if res.returncode != 0 or not os.path.exists(temp_chunk):
            return False, item["name"], "curl failed"

        with open(temp_chunk, "rb") as f:
            chunk = f.read()

        try:
            os.remove(temp_chunk)
        except:
            pass

        if len(chunk) < 30:
            return False, item["name"], "chunk too small"

        # Parse local file header
        fn_len = struct.unpack_from("<H", chunk, 26)[0]
        extra_len = struct.unpack_from("<H", chunk, 28)[0]
        header_len = 30 + fn_len + extra_len

        comp_data = chunk[header_len : header_len + comp_size]

        if item["method"] == 8:
            video_bytes = zlib.decompress(comp_data, -15)
        else:
            video_bytes = comp_data

        # Determine target path: e.g. dataset_videos/مرحبا/signer0_cam3.mp4
        parts = item["name"].replace("\\", "/").split("/")
        signer = parts[1] if len(parts) > 2 else "signer0"
        cam = parts[2] if len(parts) > 3 else "cam0"

        sign_dir = os.path.join(OUTPUT_DIR, sign_name)
        os.makedirs(sign_dir, exist_ok=True)
        final_filename = f"{signer}_{cam}.mp4"
        final_path = os.path.join(sign_dir, final_filename)

        with open(final_path, "wb") as f:
            f.write(video_bytes)

        return True, item["name"], len(video_bytes)
    except Exception as e:
        return False, item["name"], str(e)

def main():
    target_files = load_target_files()
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    temp_dir = os.path.join(BASE_DIR, "data/temp_chunks")
    os.makedirs(temp_dir, exist_ok=True)

    success_count = 0
    fail_count = 0
    total_bytes = 0
    start_time = time.time()

    print(f"Starting parallel download of {len(target_files)} videos using 6 workers...")

    with ThreadPoolExecutor(max_workers=6) as executor:
        futures = {executor.submit(download_and_extract_file, s, item, temp_dir): item for s, item in target_files}
        for future in as_completed(futures):
            ok, name, res = future.result()
            if ok:
                success_count += 1
                total_bytes += res
                if success_count % 25 == 0 or success_count == len(target_files):
                    elapsed = time.time() - start_time
                    mb = total_bytes / (1024 * 1024)
                    print(f"Progress: [{success_count}/{len(target_files)}] videos ({mb:.1f} MB downloaded, {elapsed:.1f}s)")
            else:
                fail_count += 1
                print(f"Failed {name}: {res}")

    print("\nDownload finished!")
    print(f"Successfully downloaded: {success_count} videos ({total_bytes / (1024*1024):.2f} MB)")
    print(f"Failed: {fail_count} videos")
    print(f"Time taken: {time.time() - start_time:.1f} seconds")

if __name__ == "__main__":
    main()
