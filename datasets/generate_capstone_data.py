"""Ducks In Order capstone datasets. Python 3 standard library only.
Run: python generate_capstone_data.py
Creates CSV files in capstone_data/ beside this script.
All data are independently simulated, not real customer records.
"""
import csv, math, random
from pathlib import Path
from datetime import date, timedelta
rng=random.Random(42)
out=Path(__file__).resolve().parent/'capstone_data'
out.mkdir(exist_ok=True)
def write(name, fields, rows):
    with (out/name).open('w',newline='',encoding='utf-8') as f:
        w=csv.writer(f); w.writerow(fields); w.writerows(rows)
def customer(i,cohort=0):
    g=rng.randrange(3)
    rec=max(0,round(rng.gauss([12,45,85][g]+cohort*2,12)))
    orders=max(0,round(rng.gauss([12,5,2][g],3)))
    contrib=round(orders*max(5,rng.gauss([40,25,15][g],8)),2)
    tenure=max(1,round(rng.gauss([30,16,8][g],7)))
    tickets=max(0,round(rng.gauss(2,1.5)))
    return [i,rec,orders,contrib,tenure,tickets]
fields=['customer_id','recency_days','orders_90d','contribution_90d','tenure_months','support_tickets_90d']
write('customers.csv',fields,[customer(i) for i in range(1,1201)])
churn=[]; clv=[]
for i in range(2400):
    cohort=i//600
    row=customer(i+1,cohort)
    _,rec,orders,contrib,tenure,tickets=row
    z=-1.6+.025*rec-.12*orders+.15*tickets-.015*tenure+.1*cohort
    p=1/(1+math.exp(-z))
    churn.append([row[0],cohort,*row[1:],int(rng.random()<p)])
    future=round(max(0,contrib*4*(1-p)+rng.gauss(0,80)),2) if rng.random()>p*.6 else 0
    clv.append([row[0],cohort,*row[1:],future])
write('churn.csv',[fields[0],'cohort',*fields[1:],'churn_90d'],churn)
write('clv.csv',[fields[0],'cohort',*fields[1:],'future_contribution_12m'],clv)
arms=['A']*4000+['B']*4000; rng.shuffle(arms)
rows=[]
for i,arm in enumerate(arms,1):
    activity=rng.random()
    p=.08+.04*activity+(.015 if arm=='B' else 0)
    rows.append([i,arm,int(rng.random()<p),int(rng.random()<(.018 if arm=='B' else .01)),round(activity,4)])
write('experiment.csv',['user_id','assigned_arm','converted','error','preperiod_activity'],rows)
rows=[]
for i in range(208):
    holiday=int(i%52 in (0,47,51))
    demand=max(0,round(300+i*.8+40*math.sin(2*math.pi*i/52)+25*holiday+rng.gauss(0,15)))
    rows.append([(date(2022,1,3)+timedelta(weeks=i)).isoformat(),demand,holiday])
write('demand.csv',['week_start','demand','holiday'],rows)
rows=[customer(i,4) for i in range(3001,3301)]
for i in range(0,300,17): rows[i][3]=''
rows.append(rows[0][:])
write('score_input.csv',fields,rows)
print('Created six synthetic CSV datasets in',out)
