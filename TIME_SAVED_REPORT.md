# TIME_SAVED_REPORT.md — FOUNDERMIND AI

## Methodology & Formula
FOUNDERMIND AI measures time saved **honestly** by including human review and correction time alongside AI processing time:

$$\text{Total AI-Assisted Time} = \text{AI Processing} + \text{Human Review} + \text{Correction}$$
$$\text{Time Saved} = \text{Manual Time} - \text{Total AI-Assisted Time}$$
$$\text{Time Saved \%} = \left(\frac{\text{Time Saved}}{\text{Manual Time}}\right) \times 100$$

## Baseline & Source Labeling
Every `TimeMeasurement` row distinguishes `Actual measured`, `User-reported`, and `Estimated` manual baselines:

| Module | Task | Est. Manual Baseline | Typical AI + Review + Correction | Typical Time Saved |
|---|---|---|---|---|
| Assumption Intelligence | Extract & audit assumptions + risks | 90 min | ~11 min | ~79 min (87.8%) |
| Market Intelligence | Synthesize pain points & competitor gaps | 120 min | ~14 min | ~106 min (88.3%) |
| Decision Simulator | Unit-economics pricing scenario | 45 min | ~3.6 min | ~41.4 min (92.0%) |
| Experiment Engine | Design validation experiment plan | 60 min | ~7.2 min | ~52.8 min (88.0%) |
| Founder Operations | Meeting summary & commitment register | 45 min | ~5.2 min | ~39.8 min (88.4%) |
| Investor Intelligence | Feedback breakdown & prep questions | 50 min | ~6.2 min | ~43.8 min (87.6%) |

Live measurements are persisted per startup in SQLite and visualized on the Dashboard and PDF Reports.
