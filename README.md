# Neural Lab
Make intelligence visible.

## Start offline

Extract the ZIP to a permanent folder. Open **Portable.html** in a recent Chrome, Edge or Firefox browser. Everything it needs, including the Excel workbook, is embedded. You can copy just this one file to another computer.

For development open **index.html** with its neighboring files intact. Both editions run entirely in the browser without package installation, model downloads or an account. On browsers that block local scripts, use the portable edition. If local storage is unavailable the footer shows Session only. Use one tab at a time to avoid overlapping edits. Browser storage can be specific to the browser, profile and exact file location. Export JSON before moving the file or clearing browsing data.

## First experiment

1. Select **ML Playground**. The initial experiment uses logistic regression on the Twin moons dataset.
2. Use **Step** for one full training pass. Choose **Run** and then **Pause**. Hover over the chart to inspect predictions.
3. Select **Save experiment**, give it a name and save the snapshot. Duplicating a saved run in **Experiments** lets you keep the original.
4. Change the algorithm to **Decision tree**, choose a depth and click **Fit model**. Compare the shapes of the two decision regions. All accuracy values refer to the training rows.
5. To work on a fresh model, use **New experiment**. Opening a starter example also resets that lab’s current workspace. Save any work you want to keep first.

## Controls

| Key | Action |
| --- | --- |
| Ctrl / Cmd + K | Find a lab, lesson or snapshot |
| Alt + 1 through 8 | Follow sidebar order from Dashboard to Earth Academy |
| Ctrl / Cmd + S | Save a lab snapshot |
| Space | Run, pause, fit or propagate when focus is outside a control |
| ? | View shortcuts |
| Escape | Dismiss dialog or mobile sidebar |

- **Neural Network** — Select a circle and edit its incoming weights below the diagram. Bias and inputs are adjustable. Add layer inserts a hidden layer before the output. Remove deletes the selected hidden layer. Changing a layer's size keeps compatible weights by index. New connections receive random local weights. The output layer is editable too.
- **Activation Functions** — Click a graph or drag the input. Softmax displays the first component against its own logit with two companion sliders. Read all three probabilities below the graph.
- **Gradient Descent** — Click the loss surface to choose an initial point. Switch optimizers to restart from that same point. The history chart uses the full objective even when the update uses a sample or mini-batch.
- **Dataset Lab** — Generate new rows after adjusting settings. The supplied workbook has one sheet per starter dataset. To bring an edited sheet back into the app, save the sheet as UTF-8 comma-separated CSV. Two columns are x and y. An optional third is a class, with no missing fields. An optional header can contain x,y,class. Decimal points and scientific notation are supported. Fields must fit on one line without embedded commas. Use 2–1,000 rows, up to 500 KB. Numeric classes 0–11 are preserved. Other class labels are encoded in first-seen order. Exports contain the numeric IDs. Classifiers use labels 0 and 1. K-means ignores labels.
- **Experiments** — Click a name to restore it. The icons rename, duplicate, export JSON and delete. Import JSON adds a new copy. Snapshots contain the dataset, parameters and current results. Treat exported files as copies of your input data.
- **Earth Learning Academy** — Each correct answer earns a lesson credit once. Revisit any lesson to repeat its exercise.

## Verification and code

Open **tests/browser.html** in a browser with local storage enabled. It exercises the UI using its own test storage key and prevents automated downloads. If Node.js is installed, run `node tests/math.cjs` in this folder to repeat the numerical checks. Node.js is optional and is used only for that test.

See **Project-report.html** for the design, measured results, formulas, file map and limitations. The modular source is the editable edition. Run `node build.cjs` after editing to regenerate Portable.html with new inline script integrity hashes.
