import json
from pathlib import Path
import numpy as np
from sklearn.metrics import roc_auc_score,average_precision_score
from backend.analysis import lexical, vectors, cosine_similarity

data=json.loads(Path("data/pairs.json").read_text())
matrix=vectors([row[i] for i in (1,2) for row in data])
scores=cosine_similarity(matrix[:len(data)],matrix[len(data):]).flatten() if matrix is not None else [None]*len(data)**2
pairs=[dict(baseline=cosine_similarity(lexical([resume,jd]))[0,1],semantic=scores[i*len(data)+j]) for i,(_,resume,_) in enumerate(data) for j,(_,_,jd) in enumerate(data)]
n=len(data)
for key in ("baseline","semantic"):
    values=[p[key] for p in pairs]
    if None in values:
        print(key,"unavailable")
        continue
    y=np.eye(n).flatten()
    print(key,"top-1",np.mean(np.reshape(values,(n,n)).argmax(axis=1)==np.arange(n)),
          "ROC-AUC",roc_auc_score(y,values),"AP",average_precision_score(y,values))


