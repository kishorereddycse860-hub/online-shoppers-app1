# export_model.py
# Run this as a NEW CELL at the bottom of your Colab notebook,
# after the cell where you did pd.get_dummies(df, drop_first=True).
# It trains a better model and creates model.json for the website.

import json
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report, roc_auc_score

# 1. Input and output (same as your notebook)
X = df.drop('Revenue', axis=1).astype(float)
y = df['Revenue']

# 2. Split (stratify keeps the same buyer ratio in train and test)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# 3. Scale the features (fixes the ConvergenceWarning)
scaler = StandardScaler()
X_train_s = scaler.fit_transform(X_train)
X_test_s = scaler.transform(X_test)

# 4. Train (class_weight='balanced' helps the model catch more buyers)
model = LogisticRegression(max_iter=1000, class_weight='balanced')
model.fit(X_train_s, y_train)

# 5. Evaluate
y_pred = model.predict(X_test_s)
y_prob = model.predict_proba(X_test_s)[:, 1]
report = classification_report(y_test, y_pred, output_dict=True)

print("Accuracy:", accuracy_score(y_test, y_pred))
print("ROC-AUC:", roc_auc_score(y_test, y_prob))
print("Confusion Matrix:\n", confusion_matrix(y_test, y_pred))
print(classification_report(y_test, y_pred))

# 6. Pick 3 example customers from the test data for the viva demo
test_df = X_test.copy()
test_df['prob'] = y_prob
test_df['actual'] = y_test.values

buyer = test_df[test_df['actual'] == 1].sort_values('prob', ascending=False).iloc[0]
non_buyer = test_df[test_df['actual'] == 0].sort_values('prob').iloc[0]
border_idx = (test_df['prob'] - 0.5).abs().idxmin()
border = test_df.loc[border_idx]

def to_values(row):
    return {c: round(float(row[c]), 4) for c in X.columns}

presets = [
    {"name": "Customer A - Likely Buyer", "values": to_values(buyer)},
    {"name": "Customer B - Unlikely Buyer", "values": to_values(non_buyer)},
    {"name": "Customer C - Borderline", "values": to_values(border)},
]

# 7. Min / max / mean of every feature (used for the form limits)
feature_ranges = {
    c: {"min": float(X[c].min()), "max": float(X[c].max()), "mean": float(X[c].mean())}
    for c in X.columns
}

# 8. Everything the website needs
export = {
    "columns": list(X.columns),
    "mean": scaler.mean_.tolist(),
    "scale": scaler.scale_.tolist(),
    "coef": model.coef_[0].tolist(),
    "intercept": float(model.intercept_[0]),
    "threshold": 0.5,
    "metrics": {
        "accuracy": float(accuracy_score(y_test, y_pred)),
        "roc_auc": float(roc_auc_score(y_test, y_prob)),
        "precision_buy": float(report['1']['precision']),
        "recall_buy": float(report['1']['recall']),
        "f1_buy": float(report['1']['f1-score']),
        "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
        "total_records": int(len(df)),
    },
    "feature_ranges": feature_ranges,
    "presets": presets,
}

with open("model.json", "w") as f:
    json.dump(export, f, indent=2)

# 9. Check: manual calculation (what JavaScript will do) must match sklearn
row = X_test.iloc[0].values
z = (row - np.array(export["mean"])) / np.array(export["scale"])
manual = 1 / (1 + np.exp(-(np.dot(z, export["coef"]) + export["intercept"])))
print("sklearn probability:", y_prob[0])
print("manual probability :", manual)
print("Match:", abs(manual - y_prob[0]) < 1e-9)

# 10. Download model.json to your computer
from google.colab import files
files.download("model.json")
