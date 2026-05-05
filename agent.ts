import { query } from "@anthropic-ai/claude-agent-sdk";

for await (const message of query({
  prompt: "Create a README.md documenting the functions in utils.py",
  options: {
    allowedTools: ["Read", "Edit", "Glob"],
    permissionMode: "acceptEdits",
    systemPrompt: "You are a senior Python developer. Always follow PEP 8 style guidelines."
  }
})) {
  switch (message.type) {

    // ── Claude's complete response for one turn ──────────────────────────────
    case "assistant": {
      console.log("[assistant]", message.error ?? "");
      for (const block of message.message.content) {
        if (block.type === "text") {
          console.log("  text:", block.text);
        } else if (block.type === "tool_use") {
          console.log(`  tool_use: ${block.name}`, JSON.stringify(block.input));
        } else {
          console.log("  block:", JSON.stringify(block));
        }
      }
      break;
    }

    // ── User / tool-result messages echoed back ──────────────────────────────
    case "user": {
      console.log("[user] isSynthetic:", message.isSynthetic, "origin:", message.origin?.kind);
      break;
    }

    // ── Raw streaming chunk (partial text / partial tool JSON) ───────────────
    case "stream_event": {
      const ev = message.event;
      if (ev.type === "content_block_delta") {
        const d = ev.delta;
        if (d.type === "text_delta")            console.log("[stream_event] text_delta:", d.text);
        else if (d.type === "input_json_delta") console.log("[stream_event] input_json_delta:", d.partial_json);
      } else {
        console.log("[stream_event]", ev.type, "ttft_ms:", message.ttft_ms ?? "-");
      }
      break;
    }

    // ── Tool running / in-progress ───────────────────────────────────────────
    case "tool_progress": {
      console.log(`[tool_progress] ${message.tool_name} elapsed: ${message.elapsed_time_seconds}s`);
      break;
    }

    // ── Collapsed summary of consecutive tool uses ───────────────────────────
    case "tool_use_summary": {
      console.log("[tool_use_summary]", message.summary);
      break;
    }

    // ── Auth / login flow ────────────────────────────────────────────────────
    case "auth_status": {
      console.log("[auth_status] authenticating:", message.isAuthenticating, message.output.join(" "), message.error ?? "");
      break;
    }

    // ── Rate limit info ──────────────────────────────────────────────────────
    case "rate_limit_event": {
      const rl = message.rate_limit_info;
      console.log("[rate_limit_event] status:", rl.status, "type:", rl.rateLimitType, "utilization:", rl.utilization);
      break;
    }

    // ── Predicted next prompt ────────────────────────────────────────────────
    case "prompt_suggestion": {
      console.log("[prompt_suggestion]", message.suggestion);
      break;
    }

    // ── Final result (success or error) ─────────────────────────────────────
    case "result": {
      if (message.subtype === "success") {
        console.log(`[result] success | turns: ${message.num_turns} | cost: $${message.total_cost_usd.toFixed(4)}`);
        console.log("  result:", message.result);
      } else {
        console.log(`[result] ${message.subtype} | errors:`, message.errors.join(", "));
      }
      break;
    }

    // ── All "system" subtypes ────────────────────────────────────────────────
    case "system": {
      switch (message.subtype) {

        case "init":
          console.log(`[system:init] model: ${message.model} | tools: ${message.tools.join(", ")} | permissionMode: ${message.permissionMode}`);
          break;

        case "status":
          console.log(`[system:status] status: ${message.status ?? "null"} | permissionMode: ${message.permissionMode ?? "-"}`);
          break;

        case "api_retry":
          console.log(`[system:api_retry] attempt ${message.attempt}/${message.max_retries} | error: ${message.error} | delay: ${message.retry_delay_ms}ms`);
          break;

        case "compact_boundary":
          console.log(`[system:compact_boundary] trigger: ${message.compact_metadata.trigger} | pre_tokens: ${message.compact_metadata.pre_tokens}`);
          break;

        case "elicitation_complete":
          console.log(`[system:elicitation_complete] server: ${message.mcp_server_name} | id: ${message.elicitation_id}`);
          break;

        case "files_persisted":
          console.log(`[system:files_persisted] files: ${message.files.map(f => f.filename).join(", ")} | failed: ${message.failed.map(f => f.filename).join(", ") || "none"}`);
          break;

        case "hook_started":
          console.log(`[system:hook_started] ${message.hook_name} (${message.hook_event})`);
          break;

        case "hook_progress":
          console.log(`[system:hook_progress] ${message.hook_name} stdout: ${message.stdout} stderr: ${message.stderr}`);
          break;

        case "hook_response":
          console.log(`[system:hook_response] ${message.hook_name} outcome: ${message.outcome} exit_code: ${message.exit_code ?? "-"}`);
          break;

        case "local_command_output":
          console.log("[system:local_command_output]", message.content);
          break;

        case "memory_recall":
          console.log(`[system:memory_recall] mode: ${message.mode} | files: ${message.memories.map(m => m.path).join(", ")}`);
          break;

        case "mirror_error":
          console.log("[system:mirror_error]", message.error);
          break;

        case "notification":
          console.log(`[system:notification] [${message.priority}] ${message.text}`);
          break;

        case "plugin_install":
          console.log(`[system:plugin_install] ${message.name ?? "?"} status: ${message.status}`, message.error ?? "");
          break;

        case "session_state_changed":
          console.log("[system:session_state_changed] state:", message.state);
          break;

        case "task_started":
          console.log(`[system:task_started] id: ${message.task_id} | desc: ${message.description}`);
          break;

        case "task_updated":
          console.log(`[system:task_updated] id: ${message.task_id} | patch:`, JSON.stringify(message.patch));
          break;

        case "task_progress":
          console.log(`[system:task_progress] id: ${message.task_id} | desc: ${message.description} | tokens: ${message.usage.total_tokens}`);
          break;

        case "task_notification":
          console.log(`[system:task_notification] id: ${message.task_id} | status: ${message.status} | summary: ${message.summary}`);
          break;

        default:
          console.log("[system:unknown]", JSON.stringify(message));
      }
      break;
    }

    default:
      console.log("[unknown]", JSON.stringify(message));
  }
}
