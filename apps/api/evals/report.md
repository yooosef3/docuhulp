# Rule engine eval report

Cases: 19 fictional contracts. Fully correct: 18/19.

| Metric | Precision | Recall | F1 |
|---|---|---|---|
| Fact extraction | 100% | 95% | 98% |
| Alerts | 100% | 94% | 97% |

## Known problems

- **english-contract** (Known limitation: contracts written in English are not supported yet): fact `rent`: expected 1450, got none; fact `uncappedIncrease`: expected true, got none; alert `unlimited-rent-increase` was missed
