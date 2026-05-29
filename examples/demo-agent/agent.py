"""
Checkpoint Demo Agent
Simulates an autonomous AI agent that finds a bug,
fixes it, and pauses before deploying to production.
"""

import asyncio
import os
import sys
import time

# Add SDK to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..', '..', 'packages', 'sdk-python'))

from checkpoint import Checkpoint


def print_slow(text, delay=0.03):
    """Print text character by character for dramatic effect."""
    for char in text:
        print(char, end='', flush=True)
        time.sleep(delay)
    print()


async def main():
    cp = Checkpoint()

    print()
    print_slow("🔍 Analyzing repository...")
    await asyncio.sleep(1.5)

    print_slow("🐛 Found: overflow bug in payments/processor.py line 312")
    await asyncio.sleep(1)

    print_slow("💡 Fix: replace float arithmetic with Decimal")
    await asyncio.sleep(0.8)

    print_slow("✅ Tests passed: 14/14")
    await asyncio.sleep(1)

    print_slow("⚠️  Preparing production deployment...")
    await asyncio.sleep(0.5)

    print()
    print_slow("⏸  CHECKPOINT: High-risk action requires approval")
    print_slow('    Question: "Deploy bug fix to production payments system?"')
    print_slow("    Risk:     CRITICAL")
    print_slow("    Environment: PRODUCTION")
    print_slow("    Reversible:  NO")
    print_slow("    📲 Notification sent...")
    print_slow("    ⏳ Agent paused. Waiting for your decision.")
    print()

    # ---- THIS IS THE REAL PAUSE ----
    result = await cp.ask(
        question="Deploy bug fix to production payments system?",
        context={
            "environment": "production",
            "risk": "critical",
            "reversible": False,
            "file": "payments/processor.py",
            "line": 312,
            "fix": "float → Decimal"
        }
    )

    if result.approved:
        print()
        print_slow(f"✅ Approved by {result.decided_by} — {result.duration_ms // 1000}s")
        await asyncio.sleep(0.5)
        print_slow("🚀 Deploying fix to production...")
        await asyncio.sleep(2)
        print_slow("✅ Deployment complete.")
        print_slow(f"📋 Audit log updated: approval_id: {result.approval_id[:12]}")
        print()
    else:
        print()
        print_slow(f"❌ Rejected by {result.decided_by}")
        if result.reason:
            print_slow(f"   Reason: {result.reason}")
        print_slow("🛑 Deployment cancelled. No changes made.")
        print()


if __name__ == "__main__":
    asyncio.run(main())
