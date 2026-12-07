"""EP36 Headroom measurement. Runs headroom-ai 0.45.0 locally/offline on the SAME inputs before/after.
Inputs: (1) planted-FATAL server log (generated, labelled), (2) real `npm ls --all` output, (3) real `git log` JSON-ish dump.
Nothing is sent over the network. Output: tests/headroom_result.json"""
import json, os, subprocess, random
os.environ["HEADROOM_OFFLINE"]="1"
from headroom import compress
import headroom
random.seed(7)
# 1) log with one planted FATAL line (generated for the demo)
lines=[]
for i in range(900):
    t=f"2026-12-07T10:{i//60:02d}:{i%60:02d}Z"
    lines.append(f"{t} INFO  worker-{i%8} request id={1000+i} route=/api/tasks status=200 ms={random.randint(11,48)}")
lines.insert(611,"2026-12-07T10:10:11Z FATAL worker-3 auth-service: JWT secret missing (AUTH_SECRET unset) - refusing to start session store")
log="\n".join(lines)
# 2) real npm ls output from the isolated Playwright-MCP install
npm=subprocess.run(["npm","ls","--all","--depth=6"],cwd="/tmp/t36/omni",capture_output=True,text=True).stdout[:60000]
# 3) real file inventory of the cloned Marketing Skills repo as a JSON array (repeated structure)
import pathlib
root=pathlib.Path("/tmp/repos36/marketingskills")
rows=[{"path":str(p.relative_to(root)),"bytes":p.stat().st_size,"kind":p.suffix or "none","dir":str(p.parent.relative_to(root))} for p in sorted(root.rglob("*")) if p.is_file() and ".git/" not in str(p)]
js=json.dumps(rows,indent=1)
cases=[("server log (planted FATAL)",log,["FATAL","AUTH_SECRET"]),("npm ls --all (real)",npm,["omniroute@"]),("repo file list JSON (real)",js,["skills/seo-audit/SKILL.md"])]
out=[]
for name,txt,must in cases:
    msgs=[{"role":"user","content":"Why does the worker crash? Find the cause."},
          {"role":"assistant","content":[{"type":"tool_use","id":"t1","name":"Bash","input":{"command":"cat output"}}]},
          {"role":"user","content":[{"type":"tool_result","tool_use_id":"t1","content":txt}]}]
    r=compress(msgs,model="claude-sonnet-4-5-20250929")
    flat=json.dumps(r.messages)
    kept={m:(m in flat) for m in must}
    out.append({"case":name,"tokens_before":r.tokens_before,"tokens_after":r.tokens_after,"saved":r.tokens_saved,"ratio":round(r.compression_ratio,4),"transforms":list(r.transforms_applied)[:6],"must_keep":kept,"chars_in":len(txt)})
    print(out[-1])
json.dump({"headroom_ai":headroom.__version__,"offline":True,"results":out},open("tests/headroom_result.json","w"),indent=1)
