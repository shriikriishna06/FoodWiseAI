import hashlib
import json
import logging
import os
import pickle
import tempfile
import threading
from pathlib import Path
from typing import Any, Dict, Sequence

from sklearn.feature_extraction import DictVectorizer
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import GridSearchCV, TimeSeriesSplit
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor

from app.models import CanteenRecord

MIN_TRAINING_RECORDS = 20
MODEL_PATH = Path(__file__).resolve().parent.parent / "model_artifacts" / "demand_model.pkl"
logger = logging.getLogger("foodwise.demand_model")
_model_lock = threading.Lock()


def _record_features(record: CanteenRecord) -> Dict[str, Any]:
    return {
        "attendance": record.attendance,
        "day_of_week": record.day_of_week.strip().lower(),
        "menu": record.menu.strip().lower(),
        "special_event": record.special_event.strip().lower(),
    }


def _dataset_fingerprint(records: Sequence[CanteenRecord]) -> str:
    rows = [
        {
            "date": record.date,
            "attendance": record.attendance,
            "meals_served": record.meals_served,
            "day_of_week": record.day_of_week,
            "menu": record.menu,
            "special_event": record.special_event,
            "is_demo": record.is_demo,
        }
        for record in sorted(records, key=lambda item: (item.date, item.id or 0))
    ]
    payload = json.dumps(rows, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def _new_pipeline() -> Pipeline:
    return Pipeline(
        [
            ("features", DictVectorizer()),
            (
                "model",
                RandomForestRegressor(
                    random_state=42,
                    n_jobs=1,
                ),
            ),
        ]
    )


def _train_model(records: Sequence[CanteenRecord]) -> Dict[str, Any]:
    ordered_records = sorted(records, key=lambda record: record.date)
    features = [_record_features(record) for record in ordered_records]
    targets = [record.meals_served for record in ordered_records]
    attendance = [record.attendance for record in ordered_records]

    split_at = max(1, int(len(ordered_records) * 0.8))
    train_features, test_features = features[:split_at], features[split_at:]
    train_targets, test_targets = targets[:split_at], targets[split_at:]
    train_attendance, test_attendance = attendance[:split_at], attendance[split_at:]

    search = GridSearchCV(
        estimator=_new_pipeline(),
        param_grid={
            "model__n_estimators": [100, 200],
            "model__min_samples_leaf": [1, 3],
            "model__max_features": [0.8, 1.0],
        },
        scoring="neg_mean_absolute_error",
        cv=TimeSeriesSplit(n_splits=3),
        n_jobs=1,
        refit=True,
    )
    search.fit(train_features, train_targets)
    validation_predictions = search.predict(test_features)
    validation_mae = float(mean_absolute_error(test_targets, validation_predictions))

    baseline_rate = (
        sum(train_targets) / sum(train_attendance)
        if sum(train_attendance) > 0
        else 0.0
    )
    baseline_predictions = [
        max(0, min(expected_attendance, expected_attendance * baseline_rate))
        for expected_attendance in test_attendance
    ]
    baseline_mae = float(mean_absolute_error(test_targets, baseline_predictions))

    model = _new_pipeline()
    model.set_params(**search.best_params_)
    model.fit(features, targets)

    return {
        "model": model,
        "training_records": len(records),
        "validation_mae": round(validation_mae, 2),
        "baseline_mae": round(baseline_mae, 2),
        "trained_on_synthetic_data": all(record.is_demo for record in records),
        "best_parameters": search.best_params_,
    }


def _save_model(model_data: Dict[str, Any], fingerprint: str) -> None:
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    temporary_path = None
    try:
        with tempfile.NamedTemporaryFile(
            dir=MODEL_PATH.parent,
            prefix="demand_model_",
            suffix=".tmp",
            delete=False,
        ) as temporary_file:
            temporary_path = Path(temporary_file.name)
        with temporary_path.open("wb") as model_file:
            pickle.dump(
                {"fingerprint": fingerprint, **model_data},
                model_file,
                protocol=pickle.HIGHEST_PROTOCOL,
            )
        os.replace(temporary_path, MODEL_PATH)
    finally:
        if temporary_path is not None and temporary_path.exists():
            temporary_path.unlink()


def _load_or_train(records: Sequence[CanteenRecord]) -> tuple[Dict[str, Any], bool]:
    fingerprint = _dataset_fingerprint(records)
    with _model_lock:
        if MODEL_PATH.exists():
            try:
                with MODEL_PATH.open("rb") as model_file:
                    cached = pickle.load(model_file)
            except (AttributeError, EOFError, ImportError, IndexError, OSError, pickle.UnpicklingError, ValueError) as error:
                logger.warning("Cannot load saved demand model; retraining: %s", error)
            else:
                if (
                    isinstance(cached, dict)
                    and cached.get("fingerprint") == fingerprint
                    and isinstance(cached.get("model"), Pipeline)
                ):
                    return cached, True
                logger.info("Saved demand model is stale or invalid; retraining.")

        model_data = _train_model(records)
        model_data["fingerprint"] = fingerprint
        _save_model(model_data, fingerprint)
        logger.info(
            "Trained and saved the demand model using %d records (holdout MAE %.2f meals; baseline MAE %.2f meals).",
            model_data["training_records"],
            model_data["validation_mae"],
            model_data["baseline_mae"],
        )
        return model_data, False


def initialize_demand_model(records: Sequence[CanteenRecord]) -> Dict[str, Any]:
    """Train and save the model on startup, or reuse it if records are unchanged."""
    if len(records) < MIN_TRAINING_RECORDS:
        return {
            "trained": False,
            "training_records": len(records),
            "message": f"At least {MIN_TRAINING_RECORDS} records are required to train the model.",
        }

    model_data, reused = _load_or_train(records)
    return {
        "trained": True,
        "model_reused": reused,
        "training_records": model_data["training_records"],
        "validation_mae": model_data["validation_mae"],
        "baseline_mae": model_data["baseline_mae"],
        "trained_on_synthetic_data": model_data["trained_on_synthetic_data"],
    }


def predict_served_meals(
    records: Sequence[CanteenRecord],
    expected_attendance: int,
    day_of_week: str,
    menu: str,
    special_event: str,
) -> Dict[str, Any]:
    """Predict meals served with the saved model, training it if records changed."""
    if len(records) < MIN_TRAINING_RECORDS:
        raise ValueError(
            f"At least {MIN_TRAINING_RECORDS} records are required to train the demand model."
        )

    model_data, model_reused = _load_or_train(records)
    prediction_features = {
        "attendance": expected_attendance,
        "day_of_week": day_of_week.strip().lower(),
        "menu": menu.strip().lower(),
        "special_event": special_event.strip().lower(),
    }
    prediction = float(model_data["model"].predict([prediction_features])[0])

    return {
        "estimated_consumption": max(
            0,
            min(expected_attendance, int(round(prediction))),
        ),
        "prediction_model": "Random Forest Regressor",
        "training_records": model_data["training_records"],
        "validation_mae": model_data["validation_mae"],
        "baseline_mae": model_data["baseline_mae"],
        "trained_on_synthetic_data": model_data["trained_on_synthetic_data"],
        "model_reused": model_reused,
    }
