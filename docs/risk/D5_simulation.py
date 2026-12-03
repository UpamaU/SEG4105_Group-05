"""SEG4105 D.5: retrospective planning model, not actual project measurements.
Run: python D5_simulation.py (requires numpy and matplotlib).
Durations are elapsed weeks, not labour hours. Dependencies are finish-to-start.
Independent beta-PERT samples (lambda=4); no resource levelling or correlations.
"""
from pathlib import Path
import json
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

TASKS = [
 ('A','Requirements and scope',[],1,2,3),
 ('B','Interface and system design',['A'],1,2,3),
 ('C','Build environment setup',['A'],0.5,1,2),
 ('D','React prototype implementation',['B','C'],2,3,5),
 ('E','Draft documentation and data designs',['B'],2,3,4),
 ('F','Prototype review and testing',['D'],1,2,3),
 ('G','Corrections and final reports',['E','F'],1,2,3),
 ('H','Demo and handover',['G'],0.5,1,1.5),
]
N, SEED, DEADLINE = 10000, 4105, 12
rng = np.random.default_rng(SEED)
finish, expected_finish = {}, {}
for key,name,preds,a,m,b in TASKS:
 assert a <= m <= b and a < b
 alpha, beta = 1+4*(m-a)/(b-a), 1+4*(b-m)/(b-a)
 duration = a+(b-a)*rng.beta(alpha,beta,N)
 start = np.maximum.reduce([finish[p] for p in preds]) if preds else np.zeros(N)
 finish[key] = start+duration
 expected_finish[key] = max([expected_finish[p] for p in preds],default=0)+(a+4*m+b)/6
x=finish['H']
assert len(x)==N and np.all(np.isfinite(x))
result={'runs':N,'seed':SEED,'expected_duration_network_weeks':expected_finish['H'], 'mean_weeks':float(x.mean()),'median_weeks':float(np.median(x)), 'p80_weeks':float(np.quantile(x,.8)), 'p90_weeks':float(np.quantile(x,.9)), 'probability_within_12_weeks':float(np.mean(x<=DEADLINE))}
out=Path(__file__).resolve().parent
(out/'D5_results.json').write_text(json.dumps(result,indent=2))
fig,ax=plt.subplots(figsize=(9,4.8))
ax.hist(x,bins=45,color='#337a9c',edgecolor='white',linewidth=.4,weights=np.ones(N)*100/N)
ax.axvline(DEADLINE,color='#ba3b46',lw=2,label='12-week deadline')
ax.axvline(np.quantile(x,.8),color='#d68a16',lw=2,ls='--',label=f'80th percentile: {np.quantile(x,.8):.2f} weeks')
ax.set(title='Project completion time: 10,000 simulated schedules',xlabel='Elapsed project duration (weeks)',ylabel='Simulation runs (%)')
ax.legend(frameon=False); ax.spines[['top','right']].set_visible(False)
fig.text(.5,.01,'Assumed durations • independent beta-PERT sampling • seed 4105 • not observed performance',ha='center',fontsize=9)
fig.tight_layout(rect=(0,.035,1,1)); fig.savefig(out/'D5_schedule_simulation.png',dpi=200)
print(json.dumps(result,indent=2))
