# Rule engine eval report

Cases: 13 fictional contracts. Fully correct: 10/13.

| Metric | Precision | Recall | F1 |
|---|---|---|---|
| Fact extraction | 97% | 94% | 95% |
| Alerts | 91% | 83% | 87% |

## Known problems

- **increase-wording-not-covered** (Hard case: unlimited change without the word "verhogen"): fact `uncappedIncrease`: expected true, got none; alert `unlimited-rent-increase` was missed
- **service-costs-trap** (Trap: "naar eigen inzicht" about service-cost advances, not rent): fact `uncappedIncrease`: expected none, got true; alert `unlimited-rent-increase` is a false alarm
- **term-one-year-wording** (Hard case: term written as "één jaar"): fact `termMonths`: expected 12, got none; alert `fixed-term-contract` was missed
