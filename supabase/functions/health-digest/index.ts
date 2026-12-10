// Supabase Edge Function: health-digest
// Lightweight workspace summary endpoint enforcing user JWT + RLS (never used for long agent runs).
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const url = new URL(req.url);
    const organizationId = url.searchParams.get('organizationId');
    if (!organizationId) {
      return new Response(JSON.stringify({ error: 'organizationId query parameter required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const [workflowsRes, approvalsRes, knowledgeRes] = await Promise.all([
      supabase
        .from('workflows')
        .select('id, status', { count: 'exact' })
        .eq('organization_id', organizationId),
      supabase
        .from('approvals')
        .select('id', { count: 'exact', head: true })
        .eq('organization_id', organizationId)
        .eq('status', 'pending'),
      supabase
        .from('knowledge_items')
        .select('id', { count: 'exact', head: true })
        .eq('organization_id', organizationId)
        .neq('status', 'archived'),
    ]);

    return new Response(
      JSON.stringify({
        organizationId,
        generatedAt: new Date().toISOString(),
        totalWorkflows: workflowsRes.count ?? 0,
        pendingApprovals: approvalsRes.count ?? 0,
        activeKnowledgeItems: knowledgeRes.count ?? 0,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected edge error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
