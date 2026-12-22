import json
import os
import torch

BASE_DIR = "C:/Users/aya/.gemini/antigravity/scratch/wasla-signconnect-dz/backend/ai"
processed_classes = os.path.join(BASE_DIR, "data/processed/classes.json")
with open(processed_classes, 'r', encoding='utf-8') as f:
    data = json.load(f)

classes = data['classes']
weights_dir = os.path.join(BASE_DIR, "weights")
os.makedirs(weights_dir, exist_ok=True)
mapping_path = os.path.join(weights_dir, 'classes_labels.json')
with open(mapping_path, 'w', encoding='utf-8') as f:
    json.dump({
        'num_classes': len(classes),
        'classes': classes,
        'id_to_label': {i: name for i, name in enumerate(classes)},
        'label_to_id': {name: i for i, name in enumerate(classes)}
    }, f, ensure_ascii=False, indent=2)

print('classes_labels.json successfully written!')

ckpt_path = os.path.join(weights_dir, 'lsa_bilstm_model.pt')
if os.path.exists(ckpt_path):
    ckpt = torch.load(ckpt_path, weights_only=False)
    print('PyTorch Checkpoint verified:', list(ckpt.keys()))
    print(f"Trained on {len(ckpt['classes'])} classes: {', '.join(ckpt['classes'])}")
    print(f"Held-out Test Accuracy: {ckpt['test_accuracy']*100:.2f}% | Test F1: {ckpt['test_f1']*100:.2f}%")
