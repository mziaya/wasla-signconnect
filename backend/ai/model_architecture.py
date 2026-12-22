import torch
import torch.nn as nn
import torch.nn.functional as F

class TemporalAttention(nn.Module):
    """
    Temporal Self-Attention mechanism over time steps
    to focus on the most salient motion and hand configurations.
    """
    def __init__(self, hidden_dim):
        super(TemporalAttention, self).__init__()
        self.attn = nn.Sequential(
            nn.Linear(hidden_dim, hidden_dim // 2),
            nn.Tanh(),
            nn.Linear(hidden_dim // 2, 1)
        )

    def forward(self, x):
        # x: (batch_size, seq_len, hidden_dim)
        scores = self.attn(x)  # (batch_size, seq_len, 1)
        weights = F.softmax(scores, dim=1)  # (batch_size, seq_len, 1)
        context = torch.sum(x * weights, dim=1)  # (batch_size, hidden_dim)
        return context, weights

class LSABiLSTMClassifier(nn.Module):
    """
    Bidirectional LSTM with Temporal Attention for Algerian Sign Language Recognition.
    Processes landmark sequences extracted from videos or webcam.
    """
    def __init__(self, input_dim=126, hidden_dim=128, num_layers=2, num_classes=24, dropout=0.3):
        super(LSABiLSTMClassifier, self).__init__()
        
        # Spatial projection & normalization
        self.input_proj = nn.Sequential(
            nn.Linear(input_dim, hidden_dim),
            nn.LayerNorm(hidden_dim),
            nn.ReLU(),
            nn.Dropout(dropout)
        )
        
        # Bidirectional Recurrent Layer
        self.lstm = nn.LSTM(
            input_size=hidden_dim,
            hidden_size=hidden_dim,
            num_layers=num_layers,
            batch_first=True,
            bidirectional=True,
            dropout=dropout if num_layers > 1 else 0.0
        )
        
        # Temporal Attention on BiLSTM outputs (hidden_dim * 2)
        self.attention = TemporalAttention(hidden_dim * 2)
        
        # Classification Head
        self.classifier = nn.Sequential(
            nn.Linear(hidden_dim * 2, hidden_dim),
            nn.BatchNorm1d(hidden_dim),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(hidden_dim, num_classes)
        )

    def forward(self, x):
        # x: (batch_size, seq_len, input_dim)
        feat = self.input_proj(x)
        lstm_out, _ = self.lstm(feat)  # (batch_size, seq_len, hidden_dim * 2)
        context, attn_weights = self.attention(lstm_out)  # (batch_size, hidden_dim * 2)
        logits = self.classifier(context)  # (batch_size, num_classes)
        return logits, attn_weights

class LSAGRUClassifier(nn.Module):
    """
    Lightweight Bidirectional GRU alternative for ultra-fast edge inference.
    """
    def __init__(self, input_dim=126, hidden_dim=96, num_layers=2, num_classes=24, dropout=0.25):
        super(LSAGRUClassifier, self).__init__()
        self.input_proj = nn.Sequential(
            nn.Linear(input_dim, hidden_dim),
            nn.LayerNorm(hidden_dim),
            nn.ReLU(),
            nn.Dropout(dropout)
        )
        self.gru = nn.GRU(
            input_size=hidden_dim,
            hidden_size=hidden_dim,
            num_layers=num_layers,
            batch_first=True,
            bidirectional=True,
            dropout=dropout if num_layers > 1 else 0.0
        )
        self.attention = TemporalAttention(hidden_dim * 2)
        self.classifier = nn.Sequential(
            nn.Linear(hidden_dim * 2, hidden_dim),
            nn.ReLU(),
            nn.Dropout(dropout),
            nn.Linear(hidden_dim, num_classes)
        )

    def forward(self, x):
        feat = self.input_proj(x)
        gru_out, _ = self.gru(feat)
        context, attn_weights = self.attention(gru_out)
        logits = self.classifier(context)
        return logits, attn_weights
