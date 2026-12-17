"""Add the owner's Kit DNS records without changing existing records."""
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request

TOKEN = os.environ.get("CLOUDFLARE_API_TOKEN", "")
BASE = "https://api.cloudflare.com/client/v4"
ZONE = "horoscopetools.com"
RECORDS = [
    ("CNAME", "ckespa", "spf.dm-b3aafa17ae4f8433.sg10.convertkit.com"),
    ("CNAME", "cka._domainkey", "dkim.dm-9058a3a985f98543.sg10.convertkit.com"),
    ("CNAME", "cka2._domainkey", "dkim2.dm-fe8fc0e098e8493a.sg10.convertkit.com"),
    ("TXT", "_dmarc", "v=DMARC1; p=none;"),
]

def request(method, path, body=None):
    if not TOKEN:
        raise RuntimeError("Cloudflare token is not configured.")
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(BASE + path, data=data, method=method,
        headers={"Authorization": "Bearer " + TOKEN, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as response:
            result = json.load(response)
    except urllib.error.HTTPError as exc:
        raise RuntimeError("Cloudflare API returned HTTP " + str(exc.code) +
            "; check token zone read and DNS edit permissions.") from None
    if not result.get("success"):
        raise RuntimeError("Cloudflare API rejected the request; check token permissions.")
    return result["result"]

def main():
    zones = request("GET", "/zones?" + urllib.parse.urlencode({"name": ZONE}))
    zones = [z for z in zones if z["name"] == ZONE]
    if len(zones) != 1:
        raise RuntimeError("Zone not uniquely accessible; token needs access to " + ZONE + ".")
    zone_id = zones[0]["id"]
    additions = []
    for typ, host, content in RECORDS:
        name = host + "." + ZONE
        rows = request("GET", "/zones/" + zone_id + "/dns_records?" +
                       urllib.parse.urlencode({"name": name, "per_page": 100}))
        if typ == "TXT":
            dmarc = [r for r in rows if r["type"] == "TXT" and
                     r["content"].strip('" ').lower().startswith("v=dmarc1")]
            if len(dmarc) > 1:
                raise RuntimeError("Multiple DMARC records at " + name + "; no changes made.")
            if dmarc:
                print("Preserving existing DMARC at " + name)
                continue
        else:
            matches = [r for r in rows if r["type"] == typ and
                       r["content"].rstrip(".").lower() == content.lower()]
            if matches:
                if any(r.get("proxied") for r in matches):
                    raise RuntimeError("Existing CNAME is proxied at " + name + "; review manually.")
                print("Already present: " + name)
                continue
            if rows:
                raise RuntimeError("Conflicting record at " + name + "; no overwrite performed.")
        additions.append({"type": typ, "name": name, "content": content, "ttl": 1,
                          **({"proxied": False} if typ == "CNAME" else {})})
    for record in additions:
        request("POST", "/zones/" + zone_id + "/dns_records", record)
        print("Added " + record["type"] + " " + record["name"])
    print("DNS configuration complete. Kit validation still requires its account dashboard.")

try:
    main()
except (RuntimeError, OSError, ValueError) as exc:
    print(str(exc), file=sys.stderr)
    sys.exit(1)
