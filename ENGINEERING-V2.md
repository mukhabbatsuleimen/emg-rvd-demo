# ABAI engineering workspace v2

The default sign-in view is `#view=desk`. Existing B2 workflows and pack-off case remain accessible through the left navigation. People are displayed as surname + initial; stored actor IDs and full-name registry are unchanged.

The new desk provides object selection (Kenbay 204 / 117), five synchronized trend groups, a signal inspector, portfolio, process register and audit. Business milestones (10 B2 / 8 B3) are distinct from the original 19 BPMN task references in “Реестр БП”. The former chevron presentation is replaced with a compact current-step strip and details drawer.

Demo walkthrough:
1. Sign in as duty CIO; use next-frame controls to reach K-01 at 02:15.
2. Open K-01 and acknowledge. Advance to the final 09:30 frame.
3. Complete with a classification and reason. Confirmed K-01 records 64.8 scenario hours and 29.16 million KZT gross avoided cost once.
4. Open Portfolio to inspect the aggregate; the well remains blocked while K-02 is open.
5. For 117, switch demo profile to drilling master/supervisor, select 117, acknowledge R-05, record a stop, register a demo permit and close the signal.

The 29-entry catalogue is descriptive. Only flow/context checks are executable in the rule sandbox; event playback uses scripted evidence. Trends are sparse synthetic snapshots with independent parameter scales. Initial completed gates use explicitly labelled demo documents. SLA timers use scenario time, and escalation/notification records are local only. No WITSML, real ECP, equipment commands or server authorization are connected. All state remains in browser localStorage (`emg-cd-v4`, nested `deskV2`); resetting the v2 scenario preserves legacy workflow state.

Validation: `node --test tests/*.test.mjs` (45 tests). Browser smoke checks covered desktop and mobile layouts, acknowledgement, final classification, portfolio, process table and rule sandbox.
