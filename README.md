# Student Performance Predictor

Predicts whether a student's final maths result will be low, medium or high, using study habits, family background and lifestyle. Built with scikit-learn and Streamlit.

## How it works

```mermaid
flowchart LR
    D[Student data: 395 rows] --> P[Clean and encode]
    P --> S[Split 80% train, 20% test]
    S --> L[Logistic regression]
    S --> F[Random forest]
    L --> C[Compare F1 scores]
    F --> C
    C --> M[models/model.joblib]
    M --> A[Streamlit app]
    U[Student details] --> A
    A --> R[Low, medium or high]
```

## Libraries

Listed in `requirements.txt`:

| Library | Used for |
| :-- | :-- |
| pandas, numpy | Working with the data |
| scikit-learn | Training the models |
| streamlit | The web app |
| joblib | Saving the trained model |
| matplotlib, seaborn | Charts in the notebook |
| jupyter | Opening the notebook |

## Start the project

You need Python 3.9 or newer.

```bash
git clone https://github.com/malharshah04/student-performance-predictor.git
cd student-performance-predictor
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m src.train
streamlit run app.py
```

On Mac or Linux, activate with `source .venv/bin/activate`.

Run `python -m src.train` once before the app, because it creates the model the app needs. The app opens at http://localhost:8501. There is no database: the data is in `data/student-mat.csv`.

## Results

| Model | Accuracy | F1 score |
| :-- | :-- | :-- |
| Logistic regression | 0.481 | 0.481 |
| **Random forest (used)** | **0.494** | **0.484** |

The model is right about half the time across three groups. It leaves out the two earlier grades, G1 and G2, because they nearly give away the final grade.

## Project structure

```
app.py          Streamlit app
src/            Data preparation, training and prediction
data/           Dataset and its description
notebooks/      Data exploration
```

This is a learning project and shouldn't be used to judge a real student.

## Credits

Data: Cortez, P. (2008). [Student Performance](https://doi.org/10.24432/C5TG7T), UCI Machine Learning Repository, CC BY 4.0.

---

<p align="center">Made with love ❤️ by <a href="https://github.com/malharshah04">Malhar Shah</a></p>
