import os
import sys
import torch

BASE_DIR = "C:/Users/aya/.gemini/antigravity/scratch/wasla-signconnect-dz/backend/ai"
sys.path.insert(0, BASE_DIR)

from model_architecture import LSABiLSTMClassifier

WEIGHTS_DIR = os.path.join(BASE_DIR, "weights")
pt_path = os.path.join(WEIGHTS_DIR, "lsa_bilstm_model.pt")
onnx_path = os.path.join(WEIGHTS_DIR, "lsa_bilstm.onnx")

ckpt = torch.load(pt_path, map_location="cpu", weights_only=False)
model = LSABiLSTMClassifier(
    input_dim=ckpt["input_dim"],
    hidden_dim=ckpt["hidden_dim"],
    num_layers=ckpt["num_layers"],
    num_classes=ckpt["num_classes"]
)
model.load_state_dict(ckpt["model_state_dict"])
model.eval()

dummy_input = torch.randn(1, 30, ckpt["input_dim"])
torch.onnx.export(
    model,
    dummy_input,
    onnx_path,
    export_params=True,
    opset_version=14,
    do_constant_folding=True,
    input_names=['landmarks_sequence'],
    output_names=['logits', 'attention_weights'],
    dynamic_axes={'landmarks_sequence': {0: 'batch_size'}, 'logits': {0: 'batch_size'}}
)

print(f"Successfully exported ONNX model to {onnx_path} ({os.path.getsize(onnx_path)} bytes)!")
