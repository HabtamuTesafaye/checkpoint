import os
import json
import time
import asyncio
from datetime import datetime
from supabase import create_client, Client

class CheckpointResult:
    def __init__(self, data: dict):
        self.approved = data.get('status') == 'approved'
        self.rejected = data.get('status') == 'rejected'
        self.reason = data.get('reason')
        self.decided_by = data.get('decided_by')
        self.decided_at = data.get('decided_at')
        self.approval_id = data.get('id')
        
        # Calculate duration
        created = data.get('created_at')
        if created and self.decided_at:
            # simple duration parsing for demo
            try:
                c_fmt = datetime.fromisoformat(created.replace('Z', '+00:00'))
                d_fmt = datetime.fromisoformat(self.decided_at.replace('Z', '+00:00'))
                self.duration_ms = int((d_fmt - c_fmt).total_seconds() * 1000)
            except:
                self.duration_ms = 0
        else:
            self.duration_ms = 0

class Checkpoint:
    def __init__(self, api_key: str = None, url: str = None, config: str = None):
        self.url = url or os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
        self.api_key = api_key or os.environ.get("SUPABASE_SERVICE_ROLE_KEY") or os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
        if not self.url or not self.api_key:
            raise ValueError("Supabase URL and Key must be provided or in environment.")
        self.supabase: Client = create_client(self.url, self.api_key)
        self.config_data = {}
        if config and os.path.exists(config):
            with open(config, 'r') as f:
                self.config_data = json.load(f)

    async def ask(self, question: str, context: dict = None) -> CheckpointResult:
        context = context or {}
        risk_level = context.get('risk', 'low')
        
        # insert record
        res = self.supabase.table('approvals').insert({
            "question": question,
            "context": context,
            "risk_level": risk_level,
            "status": "pending"
        }).execute()
        
        data = res.data[0]
        approval_id = data['id']
        
        # We need to wait for realtime update. 
        # For simplicity in async python, if realtime is complex, we can use a tight async polling loop or realtime.
        # But instructions say "No polling". We will use realtime.
        
        loop = asyncio.get_event_loop()
        future = loop.create_future()

        def on_update(payload):
            new_record = payload.get('record', {})
            if new_record.get('status') in ['approved', 'rejected']:
                if not future.done():
                    loop.call_soon_threadsafe(future.set_result, new_record)

        channel_name = f"approval_{approval_id}"
        channel = self.supabase.channel(channel_name)
        channel.on(
            "postgres_changes",
            event="UPDATE",
            schema="public",
            table="approvals",
            filter=f"id=eq.{approval_id}",
            callback=on_update
        )
        channel.subscribe()

        try:
            # Wait for future
            result_data = await future
            return CheckpointResult(result_data)
        finally:
            channel.unsubscribe()
