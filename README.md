# Student Performance Predictor

Fill in an exam answer sheet about a student, and 200 decision trees vote on the maths result: strong, pass or fail. The model is trained in Python with scikit-learn and runs in your browser, so the result changes with every bubble you shade.

## Features

- **An answer sheet with 30 questions**, shaded with a pencil that follows your mouse.
- **The vote.** Each of the 200 squares is one tree, coloured by what it voted for.
- **What changes it?** Every empty bubble shows how many points it would move the chance of passing.
- **Real students.** Load one of 79 real answers that the model has never seen, and check its guess against the real grade.
- **No server needed.** The trained model is one small file, `docs/model.json`.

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
    M -->|src.export| J[docs/model.json]
    J --> W[Web page: forest.js]
    U[Shaded bubbles] --> W
    W --> R[Strong, pass or fail]
```

## Libraries

Listed in `requirements.txt`:

| Library | Used for |
| :-- | :-- |
| pandas, numpy | Working with the data |
| scikit-learn | Training the models |
| joblib | Saving the trained model |
| matplotlib, seaborn | Charts in the notebook |
| jupyter | Opening the notebook |

The web page itself uses no libraries.

## Before you run it

- **The page needs no setup.** The trained model is already in `docs/`.
- **Want it live for free?** On GitHub open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/docs`, and save.

## Start the project

You need Python 3.9 or newer.

```bash
git clone https://github.com/malharshah04/student-performance-predictor.git
cd student-performance-predictor
python app.py
```

Your browser opens http://localhost:8000. Nothing needs installing, because the trained model is included.

### Train it yourself

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m src.train
python -m src.export
```

On Mac or Linux, activate with `source .venv/bin/activate`. To check that the browser gives the same answers as scikit-learn, run `node tests/parity.mjs`. It needs [Node.js](https://nodejs.org).

### Put it online

In the repository on GitHub, open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/docs`, and press **Save**.

### What to put where

| To do this | Change this |
| :-- | :-- |
| Use other data | `data/student-mat.csv`, then train and export again |
| Change the model | `src/train.py` |
| Change the questions or the first answers | `docs/questions.js` |
| Change colours | The `:root` line in `docs/style.css` |

There is no database and there are no keys.

## Results

| Model | Accuracy | F1 score |
| :-- | :-- | :-- |
| Logistic regression | 0.481 | 0.481 |
| **Random forest (used)** | **0.494** | **0.484** |

The model is right about half the time across three groups. It leaves out the two earlier grades, G1 and G2, because they nearly give away the final grade.

## Project structure

```
app.py          Opens the web page
docs/           The web page and the trained model
src/            Data preparation, training, prediction and export
tests/          Checks the browser version against scikit-learn
data/           Dataset and its description
notebooks/      Data exploration
```

This is a learning project and shouldn't be used to judge a real student.

## Credits

**Designed and built by [Malhar Shah](https://github.com/malharshah04).**

Data: Cortez, P. (2008). [Student Performance](https://doi.org/10.24432/C5TG7T), UCI Machine Learning Repository, CC BY 4.0. Fonts: Zilla Slab and Reenie Beanie, under the SIL Open Font License.

---

<p align="center">Made with love ❤️ by <a href="https://github.com/malharshah04">Malhar Shah</a></p>
