#!/usr/bin/env python3
"""Read-only client for the BaseLinker (Base.com) API.

Only methods whose name starts with "get" are allowed, so this tool cannot
change anything in the account even though the API token has full rights.

Token: taken from the BASELINKER_TOKEN environment variable if set. Otherwise
no token is sent and the session's network proxy is expected to add the
X-BLToken header (a network secret saved for api.baselinker.com).

Usage:
  bl_read.py call <method> ['{"json": "params"}']
  bl_read.py snapshot <output_dir>     # account configuration only, no orders
"""

import json
import os
import sys
import time
import urllib.parse
import urllib.request

API_URL = "https://api.baselinker.com/connector.php"
# The API allows 100 requests per minute; stay well below it.
MIN_INTERVAL_S = 0.7

_last_call = 0.0


class BLError(Exception):
    pass


def call(method: str, params: dict | None = None) -> dict:
    global _last_call
    if not method.startswith("get"):
        raise BLError(f"refused: {method} is not a read-only (get*) method")

    wait = MIN_INTERVAL_S - (time.monotonic() - _last_call)
    if wait > 0:
        time.sleep(wait)
    _last_call = time.monotonic()

    body = urllib.parse.urlencode(
        {"method": method, "parameters": json.dumps(params or {})}
    ).encode()
    req = urllib.request.Request(API_URL, data=body, method="POST")
    req.add_header("Content-Type", "application/x-www-form-urlencoded")
    token = os.environ.get("BASELINKER_TOKEN")
    if token:
        req.add_header("X-BLToken", token)

    with urllib.request.urlopen(req, timeout=60) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    if data.get("status") != "SUCCESS":
        raise BLError(
            f"{method}: {data.get('error_code')} {data.get('error_message')}"
        )
    return data


# Account-wide configuration. Nothing here returns orders or customer data.
GLOBAL_METHODS = [
    "getOrderStatusGroups",
    "getOrderStatusList",
    "getOrderSources",
    "getOrderExtraFields",
    "getOrderPrintoutTemplates",
    "getOrderReturnStatusList",
    "getOrderReturnReasonsList",
    "getOrderReturnExtraFields",
    "getSeries",
    "getCouriersList",
    "getInventories",
    "getInventoryPriceGroups",
    "getInventoryWarehouses",
    "getInventoryIntegrations",
    "getInventoryExtraFields",
    "getInventoryManufacturers",
    "getInventoryTags",
    "getInventoryPrintoutTemplates",
    "getExternalStoragesList",
]

PER_INVENTORY_METHODS = [
    "getInventoryCategories",
    "getInventoryAvailableTextFieldKeys",
    "getInventoryShippingTemplates",
    "getInventoryPromotionsList",
]

PER_COURIER_METHODS = [
    "getCourierAccounts",
    "getCourierFields",
]


def _save(out_dir: str, name: str, data: dict) -> None:
    path = os.path.join(out_dir, f"{name}.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def snapshot(out_dir: str) -> None:
    os.makedirs(out_dir, exist_ok=True)
    results: dict[str, dict] = {}
    errors: dict[str, str] = {}

    def run(name: str, method: str, params: dict | None = None):
        try:
            data = call(method, params)
            results[name] = data
            _save(out_dir, name, data)
            print(f"ok    {name}")
            return data
        except Exception as e:  # keep going; record what failed
            errors[name] = str(e)
            print(f"FAIL  {name}: {e}")
            return None

    for m in GLOBAL_METHODS:
        run(m, m)

    inventories = (results.get("getInventories") or {}).get("inventories", [])
    for inv in inventories:
        inv_id = inv.get("inventory_id")
        for m in PER_INVENTORY_METHODS:
            run(f"{m}__inv{inv_id}", m, {"inventory_id": inv_id})
        # Product count only (first page), not a full export.
        run(
            f"getInventoryProductsList__inv{inv_id}__page1",
            "getInventoryProductsList",
            {"inventory_id": inv_id, "page": 1},
        )

    couriers = (results.get("getCouriersList") or {}).get("couriers", [])
    for c in couriers:
        code = c.get("code") if isinstance(c, dict) else None
        if not code:
            continue
        for m in PER_COURIER_METHODS:
            run(f"{m}__{code}", m, {"courier_code": code})

    _save(out_dir, "_errors", errors)
    print(f"\n{len(results)} ok, {len(errors)} failed -> {out_dir}")


def main(argv: list[str]) -> int:
    if len(argv) >= 2 and argv[0] == "call":
        params = json.loads(argv[2]) if len(argv) > 2 else {}
        print(json.dumps(call(argv[1], params), ensure_ascii=False, indent=2))
        return 0
    if len(argv) == 2 and argv[0] == "snapshot":
        snapshot(argv[1])
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    try:
        sys.exit(main(sys.argv[1:]))
    except BLError as e:
        print(f"error: {e}", file=sys.stderr)
        sys.exit(1)
