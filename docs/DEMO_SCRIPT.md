# FoodWise AI — 5-minute demonstration

## Before the demo

- Start the FastAPI backend and React frontend using the steps in the repository [README](../README.md).
- Open the app in a browser.
- Be clear that the bundled canteen records are computer-generated examples, not real collected data. Forecast results show the workflow and are not proof of real-world accuracy.
- Gemini is optional; local numerical forecasts do not require an API key.

## 1. Introduction (30 seconds)

**Say:** “FoodWise AI is a canteen meal-planning and food-waste tracking prototype. It uses expected attendance and past records to estimate meals served, then suggests how many meals to prepare. The manager makes the final decision.”

## 2. Overview (45 seconds)

Open **Overview** and point out the latest plan, expected attendance, estimated meals served, suggested preparation quantity, and recorded waste charts.

**Say:** “These figures summarize the latest plan and the records entered into the app. The waste charts compare meals prepared with meals served.”

## 3. Plan meals (90 seconds)

Open **Plan Meals** and enter:

- Expected attendance: `900`
- Day: `Monday`
- Planned menu: `Rice, Sambar, Chicken Curry, Veg Subzi`
- Extra meals buffer: `5%`
- Special event: `No Event`

Select **Estimate meals**. With the original 100 demo records, this example returns **801 estimated servings**, **841 meals to prepare**, and **40 buffer meals**. Adding records can change the estimate.

**Say:** “The forecast estimates meals likely to be served. The preparation suggestion adds the selected buffer. Meals served are the model’s estimate; extra meals are the difference created by the buffer, not a promise that this amount will be wasted.”

Show the planning note and the manager actions. Use **Use this plan**, or demonstrate modifying or rejecting the suggestion.

## 4. Records and waste (75 seconds)

Open **Canteen Records** to show where past attendance, menu, prepared meals, and served meals are recorded or imported.

Open **Waste & Trends** and point out the recorded waste totals and daily patterns.

**Say:** “Waste is tracked separately from the forecast, using meals prepared and served. The model can improve only when representative canteen records are entered.”

## 5. Weekly summary and close (60 seconds)

Open **Weekly Report** and show the Monday-to-Sunday dates for the latest recorded week; select **Print / Export PDF** if useful.

**Say:** “The report summarizes recorded weekly performance. The included records are synthetic, so we would replace them with actual canteen records and evaluate forecasts on future dates before using this for real preparation decisions.”

## Questions to be ready for

- **What does the model predict?** Meals expected to be served, based on historical attendance, day, menu, and special-event records.
- **Does it predict food waste directly?** No. Recorded waste is calculated separately from meals prepared minus meals served.
- **Is Gemini required?** No. It is optional for text-generation features; numerical forecasting runs locally.
- **Is the model ready for real operations?** No. The bundled dataset is synthetic and is suitable for demonstrating the prototype only.
