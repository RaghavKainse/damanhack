# Offline shadow learning protocol v1

This isolated simulation fits a mixture of five existing forecasting experts. Every prediction uses only prefix observations. Expert weights follow cumulative digit log loss, exponential rate 0.05, with 20% total equal-weight regularization. Existing inputs, model selection and reports are unchanged. Warmup is the 2,326-row checkpoint ending at 20261209100050401; none of it is scored. Each supplied batch must follow the cutoff and be non-overlapping. Both the seeded random and expanding-frequency baseline stay in the report.

Lock your collection boundaries and provenance **before** inspecting future outcomes. Require at least 300 eligible rounds across multiple dates in each batch, and independently verify both are truly prospective; date alone is not evidence. Do not run the study while only one batch or incomplete coverage is available. Save failures and do not retry with changed cutoffs. A successful CLI invocation does not establish an accuracy gain; comparisons must account for serial dependence and multiple looks outside this software, and it never promotes a model.

Each input is an offline JSON array of sorted `["issue", digit]` pairs. Check the warmup canonical hash against the independent checkpoint report. The output path must be new.

```sh
python3 research/shadow_learning.py --warmup warmup.json --warmup-sha256 VERIFIED_CANONICAL_SHA256 --first batch-1.json --second batch-2.json --output shadow-v1.json
python3 -m unittest discover -s research -p 'test_shadow_learning.py'
```
