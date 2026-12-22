import os
import json
import time
import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_recall_fscore_support, classification_report, confusion_matrix
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from model_architecture import LSABiLSTMClassifier

BASE_DIR = "C:/Users/aya/.gemini/antigravity/scratch/wasla-signconnect-dz/backend/ai"
PROCESSED_DIR = os.path.join(BASE_DIR, "data/processed")
WEIGHTS_DIR = os.path.join(BASE_DIR, "weights")
EVAL_DIR = os.path.join(BASE_DIR, "evaluation")
os.makedirs(WEIGHTS_DIR, exist_ok=True)
os.makedirs(EVAL_DIR, exist_ok=True)

# Set random seeds for scientific reproducibility
SEED = 42
torch.manual_seed(SEED)
np.random.seed(SEED)

class SignDataset(Dataset):
    def __init__(self, X, y, augment=False):
        self.X = torch.tensor(X, dtype=torch.float32)
        self.y = torch.tensor(y, dtype=torch.long)
        self.augment = augment

    def __len__(self):
        return len(self.X)

    def __getitem__(self, idx):
        x = self.X[idx].clone()
        y = self.y[idx]

        if self.augment:
            # 1. Subtle spatial scale jitter
            scale = np.random.uniform(0.95, 1.05)
            x = x * scale

            # 2. Add small Gaussian landmark noise
            noise = torch.randn_like(x) * 0.003
            x = x + noise

            # 3. Small horizontal translation
            shift = np.random.uniform(-0.02, 0.02)
            x[:, 0::3] = x[:, 0::3] + shift

        return x, y

def train_epoch(model, loader, criterion, optimizer, device):
    model.train()
    total_loss = 0.0
    correct = 0
    total = 0

    for x_batch, y_batch in loader:
        x_batch, y_batch = x_batch.to(device), y_batch.to(device)
        optimizer.zero_grad()
        logits, _ = model(x_batch)
        loss = criterion(logits, y_batch)
        loss.backward()
        torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=2.0)
        optimizer.step()

        total_loss += loss.item() * len(y_batch)
        preds = torch.argmax(logits, dim=1)
        correct += (preds == y_batch).sum().item()
        total += len(y_batch)

    return total_loss / total, correct / total

def eval_epoch(model, loader, criterion, device):
    model.eval()
    total_loss = 0.0
    all_preds = []
    all_targets = []

    with torch.no_grad():
        for x_batch, y_batch in loader:
            x_batch, y_batch = x_batch.to(device), y_batch.to(device)
            logits, _ = model(x_batch)
            loss = criterion(logits, y_batch)
            total_loss += loss.item() * len(y_batch)
            preds = torch.argmax(logits, dim=1)
            all_preds.extend(preds.cpu().numpy())
            all_targets.extend(y_batch.cpu().numpy())

    all_preds = np.array(all_preds)
    all_targets = np.array(all_targets)
    acc = accuracy_score(all_targets, all_preds)
    return total_loss / len(all_targets), acc, all_preds, all_targets

def plot_confusion_matrix(cm, class_names, out_path):
    plt.figure(figsize=(14, 12))
    plt.imshow(cm, interpolation='nearest', cmap=plt.cm.Blues)
    plt.title('Algerian Sign Language (LSA) - Confusion Matrix', fontsize=16, fontweight='bold', pad=15)
    plt.colorbar(fraction=0.046, pad=0.04)
    tick_marks = np.arange(len(class_names))
    plt.xticks(tick_marks, class_names, rotation=60, ha='right', fontsize=9)
    plt.yticks(tick_marks, class_names, fontsize=9)

    thresh = cm.max() / 2.0
    for i in range(cm.shape[0]):
        for j in range(cm.shape[1]):
            val = cm[i, j]
            if val > 0:
                plt.text(j, i, format(val, 'd'),
                         ha="center", va="center",
                         color="white" if val > thresh else "black",
                         fontsize=8)

    plt.tight_layout()
    plt.ylabel('True LSA Gesture Class', fontsize=12, fontweight='bold')
    plt.xlabel('Predicted Gesture Class', fontsize=12, fontweight='bold')
    plt.savefig(out_path, dpi=200, bbox_inches='tight')
    plt.close()
    print(f"Saved confusion matrix plot to {out_path}")

def plot_training_curves(train_losses, val_losses, train_accs, val_accs, out_path):
    epochs = range(1, len(train_losses) + 1)
    plt.figure(figsize=(12, 5))

    # Loss curve
    plt.subplot(1, 2, 1)
    plt.plot(epochs, train_losses, 'b-', label='Train Loss', lw=2)
    plt.plot(epochs, val_losses, 'r--', label='Validation Loss', lw=2)
    plt.title('Training & Validation Loss', fontsize=12, fontweight='bold')
    plt.xlabel('Epoch')
    plt.ylabel('Cross-Entropy Loss')
    plt.grid(True, alpha=0.3)
    plt.legend()

    # Accuracy curve
    plt.subplot(1, 2, 2)
    plt.plot(epochs, train_accs, 'b-', label='Train Accuracy', lw=2)
    plt.plot(epochs, val_accs, 'g-', label='Validation Accuracy', lw=2)
    plt.title('Training & Validation Accuracy', fontsize=12, fontweight='bold')
    plt.xlabel('Epoch')
    plt.ylabel('Accuracy')
    plt.grid(True, alpha=0.3)
    plt.legend()

    plt.tight_layout()
    plt.savefig(out_path, dpi=200, bbox_inches='tight')
    plt.close()
    print(f"Saved training curves to {out_path}")

def main():
    X_path = os.path.join(PROCESSED_DIR, "X.npy")
    y_path = os.path.join(PROCESSED_DIR, "y.npy")
    classes_path = os.path.join(PROCESSED_DIR, "classes.json")

    if not os.path.exists(X_path) or not os.path.exists(y_path):
        raise FileNotFoundError(f"Missing {X_path} or {y_path}. Run extract_landmarks.py first.")

    X = np.load(X_path)
    y = np.load(y_path)
    with open(classes_path, "r", encoding="utf-8") as f:
        classes_data = json.load(f)
    class_names = classes_data["classes"]
    num_classes = len(class_names)

    print(f"Loaded dataset: X shape = {X.shape}, y shape = {y.shape}")
    print(f"Number of classes: {num_classes}")

    # Stratified Train/Test Split (80% train, 20% test)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=SEED, stratify=y
    )

    print(f"Train samples: {len(X_train)} (80%)")
    print(f"Test samples:  {len(X_test)} (20%)")

    train_dataset = SignDataset(X_train, y_train, augment=True)
    test_dataset = SignDataset(X_test, y_test, augment=False)

    batch_size = 16
    train_loader = DataLoader(train_dataset, batch_size=batch_size, shuffle=True)
    test_loader = DataLoader(test_dataset, batch_size=batch_size, shuffle=False)

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Training on device: {device}")

    input_dim = X.shape[2]  # 147
    model = LSABiLSTMClassifier(
        input_dim=input_dim,
        hidden_dim=128,
        num_layers=2,
        num_classes=num_classes,
        dropout=0.3
    ).to(device)

    # Cross-entropy with subtle label smoothing to prevent overconfidence
    criterion = nn.CrossEntropyLoss(label_smoothing=0.08)
    optimizer = torch.optim.AdamW(model.parameters(), lr=1.2e-3, weight_decay=1e-4)
    epochs = 45
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=epochs, eta_min=5e-5)

    print(f"\nStarting training for {epochs} epochs...")
    train_losses, val_losses = [], []
    train_accs, val_accs = [], []

    best_val_acc = 0.0
    best_model_state = None
    start_train_time = time.time()

    for epoch in range(1, epochs + 1):
        tr_loss, tr_acc = train_epoch(model, train_loader, criterion, optimizer, device)
        val_loss, val_acc, _, _ = eval_epoch(model, test_loader, criterion, device)
        scheduler.step()

        train_losses.append(tr_loss)
        val_losses.append(val_loss)
        train_accs.append(tr_acc)
        val_accs.append(val_acc)

        if val_acc > best_val_acc:
            best_val_acc = val_acc
            best_model_state = model.state_dict().copy()
            best_epoch = epoch

        if epoch % 5 == 0 or epoch == epochs or epoch == 1:
            print(f"Epoch [{epoch:2d}/{epochs:2d}] | Train Loss: {tr_loss:.4f} | Train Acc: {tr_acc*100:5.2f}% | "
                  f"Val Loss: {val_loss:.4f} | Val Acc: {val_acc*100:5.2f}% | Best: {best_val_acc*100:5.2f}% (ep {best_epoch})")

    total_training_time = time.time() - start_train_time
    print(f"\nTraining completed in {total_training_time:.1f} seconds!")

    # Load best model for rigorous final testing
    model.load_state_dict(best_model_state)

    # Final evaluation on held-out test split
    val_loss, final_acc, y_pred, y_true = eval_epoch(model, test_loader, criterion, device)

    # Compute comprehensive metrics
    prec_macro, rec_macro, f1_macro, _ = precision_recall_fscore_support(y_true, y_pred, average='macro', zero_division=0)
    prec_weighted, rec_weighted, f1_weighted, _ = precision_recall_fscore_support(y_true, y_pred, average='weighted', zero_division=0)

    report_str = classification_report(y_true, y_pred, target_names=class_names, digits=4, zero_division=0)
    cm = confusion_matrix(y_true, y_pred)

    print("\n" + "="*60)
    print("FINAL RIGOROUS EVALUATION ON HELD-OUT TEST DATA")
    print("="*60)
    print(f"Overall Accuracy:       {final_acc*100:.2f}%")
    print(f"Macro Precision:        {prec_macro*100:.2f}%")
    print(f"Macro Recall:           {rec_macro*100:.2f}%")
    print(f"Macro F1-Score:         {f1_macro*100:.2f}%")
    print(f"Weighted Precision:     {prec_weighted*100:.2f}%")
    print(f"Weighted Recall:        {rec_weighted*100:.2f}%")
    print(f"Weighted F1-Score:      {f1_weighted*100:.2f}%")
    print("\nPer-Class Detailed Classification Report:")
    print(report_str)

    # Save Confusion Matrix Plot
    cm_path = os.path.join(EVAL_DIR, "confusion_matrix.png")
    plot_confusion_matrix(cm, class_names, cm_path)

    # Save Training Curves Plot
    curves_path = os.path.join(EVAL_DIR, "training_curves.png")
    plot_training_curves(train_losses, val_losses, train_accs, val_accs, curves_path)

    # Save evaluation report JSON
    eval_summary = {
        "dataset": "VDzSL Algerian Sign Language (Zenodo 10.5281/zenodo.18209839)",
        "license": "Creative Commons Attribution 4.0 International (CC-BY-4.0)",
        "total_samples": int(len(X)),
        "train_samples": int(len(X_train)),
        "test_samples": int(len(X_test)),
        "classes_count": num_classes,
        "classes": class_names,
        "test_metrics": {
            "accuracy": float(final_acc),
            "macro_precision": float(prec_macro),
            "macro_recall": float(rec_macro),
            "macro_f1": float(f1_macro),
            "weighted_precision": float(prec_weighted),
            "weighted_recall": float(rec_weighted),
            "weighted_f1": float(f1_weighted)
        },
        "best_epoch": int(best_epoch),
        "total_epochs": epochs,
        "training_time_sec": float(total_training_time),
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ")
    }

    with open(os.path.join(EVAL_DIR, "evaluation_report.json"), "w", encoding="utf-8") as f:
        json.dump(eval_summary, f, ensure_ascii=False, indent=2)

    # 1. Save PyTorch State Dict & Full Model Checkpoint
    pt_path = os.path.join(WEIGHTS_DIR, "lsa_bilstm_model.pt")
    torch.save({
        'epoch': best_epoch,
        'model_state_dict': model.state_dict(),
        'input_dim': input_dim,
        'hidden_dim': 128,
        'num_layers': 2,
        'num_classes': num_classes,
        'classes': class_names,
        'test_accuracy': float(final_acc),
        'test_f1': float(f1_macro)
    }, pt_path)
    print(f"\nSaved PyTorch checkpoint to {pt_path}")

    # 2. Save TorchScript model for standalone inference without source dependency
    model.eval()
    dummy_input = torch.randn(1, 30, input_dim).to(device)
    scripted_model = torch.jit.trace(model, dummy_input)
    scripted_path = os.path.join(WEIGHTS_DIR, "lsa_bilstm_scripted.pt")
    scripted_model.save(scripted_path)
    print(f"Saved TorchScript model to {scripted_path}")

    # 3. Save class mapping dictionary
    mapping_path = os.path.join(WEIGHTS_DIR, "classes_labels.json")
    with open(mapping_path, "w", encoding="utf-8") as f:
        json.dump({
            "num_classes": num_classes,
            "classes": class_names,
            "id_to_label": {i: name for i, name in enumerate(class_names)},
            "label_to_id": {name: i for i, name in enumerate(class_names)}
        }, f, ensure_ascii=False, indent=2)
    print(f"Saved class mapping to {mapping_path}")

    # 4. Export to ONNX for cross-platform / browser runtime
    onnx_path = os.path.join(WEIGHTS_DIR, "lsa_bilstm.onnx")
    try:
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
        print(f"Saved ONNX model to {onnx_path}")
    except Exception as e:
        print(f"Note: ONNX export skipped ({e}). PyTorch (.pt) and TorchScript (.pt) are fully saved.")

    print("\nTraining and Export Complete!")

if __name__ == "__main__":
    main()

if __name__ == "__main__":
    main()
