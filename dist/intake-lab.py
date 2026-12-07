"""Synthetic CCAR capstone starter. Run: python3 intake-lab.py"""
import sqlite3
RULES = {"safety": "human_review", "inspection": "inspection", "renewal": "service"}
def request(db, event, actor):
    if any(k not in event for k in ("tenant", "event_id", "category")):
        return {"state": "invalid"}
    if event["tenant"] not in actor["tenants"]:
        return {"state": "denied"}
    key=(event["tenant"],event["event_id"])
    with db:
        prior=db.execute("SELECT route FROM commits WHERE tenant=? AND event=?",key).fetchone()
        if prior:
            return {"state":"already_committed","route":prior[0]}
        if event.get("provider_unavailable"):
            return {"state":"retry_later"}
        category=event["category"]
        route=RULES.get(category)
        if not route or route=="human_review" or not event.get("evidence"):
            return {"state":"needs_review"}
        if not actor.get("commit_approved"):
            return {"state":"awaiting_approval","route":route}
        db.execute("INSERT INTO commits VALUES (?,?,?)",(*key,route))
        return {"state":"committed","route":route}
if __name__=="__main__":
    conn=sqlite3.connect(":memory:")
    conn.execute("CREATE TABLE commits(tenant TEXT,event TEXT,route TEXT,PRIMARY KEY(tenant,event))")
    ok={"tenants":{"synthetic-a"},"commit_approved":True}
    base={"tenant":"synthetic-a","event_id":"evt-1","category":"inspection","evidence":"page-1:field-2"}
    cases=[
        ("no approval",base,{**ok,"commit_approved":False},"awaiting_approval"),
        ("first write",base,ok,"committed"),("duplicate",base,ok,"already_committed"),
        ("cross tenant",{**base,"tenant":"synthetic-b"},ok,"denied"),
        ("unreadable",{**base,"event_id":"evt-2","evidence":None},ok,"needs_review"),
        ("outage",{**base,"event_id":"evt-3","provider_unavailable":True},ok,"retry_later"),
        ("critical",{**base,"event_id":"evt-4","category":"safety"},ok,"needs_review"),
        ("incomplete",{},ok,"invalid")
    ]
    for label, event, actor, want in cases:
        got=request(conn,event,actor)["state"]
        assert got==want,(label,got,want)
        print(f"PASS {label}: {got}")
    assert conn.execute("SELECT count(*) FROM commits").fetchone()[0]==1
