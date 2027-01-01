"""Write the trained forest to docs/model.json, so the web page can run it in the browser.

Run from the project root, after training:
    python -m src.export
"""

import json
from pathlib import Path

import numpy as np
from sklearn.model_selection import train_test_split

from src.predict import load_model
from src.preprocessing import (BINARY_CATEGORICAL, FEATURE_COLUMNS, MULTI_CATEGORICAL,
                               NUMERIC, build_features, load_data)
from src.train import RANDOM_STATE

OUT = Path("docs") / "model.json"
PARITY = Path("tests") / "expected.json"


def columns(pipeline) -> list:
    """What each input of the forest means: a number, or "is this answer equal to that value"."""
    encoder = pipeline.named_steps["preprocess"].named_transformers_["cat"].named_steps["onehot"]
    out = [[name] for name in NUMERIC]
    for name, values, drop in zip(BINARY_CATEGORICAL + MULTI_CATEGORICAL, encoder.categories_, encoder.drop_idx_):
        out += [[name, str(v)] for i, v in enumerate(values) if i != drop]
    return out


def tree(estimator) -> list:
    t = estimator.tree_
    votes = np.rint(t.value[:, 0, :] * t.weighted_n_node_samples[:, None]).astype(int)
    leaf = t.children_left < 0
    # One list per node: [feature, threshold, left, right] or, at the end of a branch, the votes.
    return [votes[i].tolist() if leaf[i] else [int(t.feature[i]), round(float(t.threshold[i]), 4), int(t.children_left[i]), int(t.children_right[i])]
            for i in range(t.node_count)]


def main() -> None:
    model = load_model()
    forest = model.named_steps["model"]
    if not hasattr(forest, "estimators_"):
        raise SystemExit("Only the random forest can be exported. Logistic regression won this time.")

    df = load_data()
    X, y = build_features(df)
    _, X_test, _, y_test = train_test_split(X, y, test_size=0.2, random_state=RANDOM_STATE, stratify=y)
    plain = lambda row: {k: (int(v) if isinstance(v, (int, np.integer)) else str(v)) for k, v in row.items()}
    unseen = [{"answers": plain(X_test.loc[i]), "grade": int(df.loc[i, "G3"]), "group": y_test.loc[i]} for i in X_test.index]

    OUT.write_text(json.dumps({"classes": list(forest.classes_), "columns": columns(model), "trees": [tree(t) for t in forest.estimators_],
                               "unseen": unseen, "correct": int((model.predict(X_test) == y_test).sum())}, separators=(",", ":")))
    PARITY.write_text(json.dumps([[round(float(p), 6) for p in row] for row in model.predict_proba(X_test[FEATURE_COLUMNS])]))
    print(f"Saved {OUT} ({OUT.stat().st_size // 1024} KB) with {len(forest.estimators_)} trees and {len(unseen)} unseen students")


if __name__ == "__main__":
    main()
