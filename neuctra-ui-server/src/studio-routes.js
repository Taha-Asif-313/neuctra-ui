import { KINDS, SITES, briefFacts, kindOf, normalizeAny, normalizeAnyBrief } from "./studio.js";
import { readUserAI } from "./ai-client.js";
import { HTML_KINDS, cleanSection, fillMessages, issueTicket, matchMessages, normalizeBlocks, normalizeFill, normalizeHtmlSpec, normalizeMatch, normalizePlan, normalizeQuestions, normalizeRoute, normalizeTemplates, normalizeWords, templatePlan, parseJson, planMessages, questionMessages, routeMessages, sectionMessages, ticketAllows } from "./studio-html.js";
import { USAGE } from "./accounts.js";
import { withinLimit } from "./plans.js";

const MAX_SITES = 20;
const text = (value, max) => (typeof value === "string" && value.trim() && value.length <= max ? value.trim() : null);

/** Studio API: saved sites, plus AI generate/edit that spend the plan's monthly credits. */
export function registerStudioRoutes(app, { authix, accounts, ai, route, fail, signedIn, secret }) {
  // Studio users only. A request may carry the user's own AI key (from their browser's
  // Settings): it is used for that call and never stored or logged.
  const studioUser = route(async (req, res, next) => {
    if (!req.session.isVerified) return fail(res, 403, "Verify your email before using Studio.", "EMAIL_NOT_VERIFIED");
    const { plan } = await accounts.profile(req.session.id);
    if (plan.studioCredits === 0) return fail(res, 403, "Studio is part of the Pro plan.", "NEEDS_PRO");
    req.plan = plan;
    req.userAI = readUserAI(req.body?.ai);
    next();
  });
  // Calls on the shared key spend the plan's monthly credits; the answer carries the balance.
  // With their own key the user pays their provider, so no credit is spent.
  const withCredits = route(async (req, res, next) => {
    const { plan } = req;
    if (req.userAI) return next();
    req.creditsUsed = await accounts.getUsage(req.session.id, USAGE.studio);
    if (!withinLimit(req.creditsUsed, plan.studioCredits)) return fail(res, 429, `You have used all ${plan.studioCredits} Studio credits this month.`, "NO_CREDITS");
    next();
  });

  // The AI call runs first; a credit is spent only when it succeeds.
  const spend = async (req) => {
    if (req.userAI) return { used: req.creditsUsed ?? (await accounts.getUsage(req.session.id, USAGE.studio)), limit: req.plan.studioCredits };
    await accounts.useCall(req.session.id, req.plan.studioCredits, USAGE.studio);
    return { used: req.creditsUsed + 1, limit: req.plan.studioCredits };
  };

  app.get("/studio/credits", signedIn, route(async (req, res) => {
    const { plan } = await accounts.profile(req.session.id);
    res.json({ plan, credits: { used: await accounts.getUsage(req.session.id, USAGE.studio), limit: plan.studioCredits } });
  }));

  app.post("/studio/generate", signedIn, studioUser, withCredits, route(async (req, res) => {
    const kind = req.body?.kind ?? "site";
    if (!KINDS.includes(kind)) return fail(res, 400, "Unknown project type.");
    const brief = normalizeAnyBrief(req.body?.brief, kind);
    if (!brief.name || brief.offer.length < 20) return fail(res, 400, "Give it a name and describe what it does (at least a sentence).");
    const spec = await ai.generate(brief, kind, req.userAI);
    res.json({ spec, credits: await spend(req) });
  }));

  app.post("/studio/edit", signedIn, studioUser, withCredits, route(async (req, res) => {
    const instruction = text(req.body?.instruction, 600);
    if (!instruction || !req.body?.spec) return fail(res, 400, "Describe the change you want.");
    if (req.body.spec.format === "html") return fail(res, 400, "Edit this project through /studio/route.");
    const spec = await ai.edit(req.body.spec, instruction, req.userAI);
    res.json({ spec, credits: await spend(req) });
  }));

  // ---- HTML mode (websites and apps): questions → plan → one call per section ----

  const htmlKind = (req, res) => {
    const kind = req.body?.kind;
    if (!HTML_KINDS.includes(kind)) {
      fail(res, 400, "Unknown project type.");
      return null;
    }
    return kind;
  };
  const askJson = async (messages, req, maxTokens, reasoning, whole) => parseJson(await ai.chat(messages, { json: true, maxTokens, user: req.userAI, reasoning, whole }));
  // Groq counts the answer's limit against the minute, so a user's own Groq key gets the shared key's sizes.
  const roomy = (req) => Boolean(req.userAI) && req.userAI.provider !== "groq";

  // Follow-up questions are free: small, and they make the credit-spending plan better.
  app.post("/studio/questions", signedIn, studioUser, route(async (req, res) => {
    const kind = req.body?.kind;
    if (!KINDS.includes(kind)) return fail(res, 400, "Unknown project type.");
    const brief = normalizeAnyBrief(req.body?.brief, kind);
    const templates = normalizeTemplates(req.body?.templates);
    res.json(normalizeQuestions(await askJson(questionMessages(kind, briefFacts(brief), templates), req, 900), templates));
  }));

  app.post("/studio/plan", signedIn, studioUser, withCredits, route(async (req, res) => {
    const kind = htmlKind(req, res);
    if (!kind) return;
    const brief = normalizeAnyBrief(req.body?.brief, kind);
    if (!brief.name || brief.offer.length < 20) return fail(res, 400, "Give it a name and describe what it does (at least a sentence).");
    const plan = req.body?.template ? templatePlan(kind, req.body.template, brief) : normalizePlan(kind, await askJson(planMessages(kind, briefFacts(brief)), req, 3200, "medium"));
    if (!plan) return fail(res, 400, "That template has no sections.");
    plan.title = brief.name; // the name is the user's, never the model's
    res.json({ plan, ticket: issueTicket(secret, req.session.id, plan.sections.map((item) => item.id)), credits: await spend(req) });
  }));

  // Which ready-made block suits each planned section. Paid for by the ticket, like the code.
  app.post("/studio/match", signedIn, studioUser, route(async (req, res) => {
    const kind = htmlKind(req, res);
    if (!kind) return;
    const plan = normalizeHtmlSpec({ kind, ...req.body?.plan });
    const ids = Array.isArray(req.body?.ids) ? req.body.ids : [];
    const sections = plan.sections.filter((item) => ids.includes(item.id));
    const blocks = normalizeBlocks(req.body?.blocks, { shared: !roomy(req) });
    if (!sections.length || !blocks.length) return fail(res, 400, "Pass the sections and the blocks to choose from.");
    if (!req.userAI && !sections.every((item) => ticketAllows(secret, req.body?.ticket, req.session.id, item.id))) return fail(res, 403, "This build has expired. Start the change again.", "NO_TICKET");
    res.json({ match: normalizeMatch(await askJson(matchMessages({ kind, plan, sections, blocks }), req, 1200), sections, blocks) });
  }));

  // New words for ready-made blocks, several parts in one call. Paid for by the ticket, like the code.
  app.post("/studio/fill", signedIn, studioUser, route(async (req, res) => {
    const kind = htmlKind(req, res);
    if (!kind) return;
    const plan = normalizeHtmlSpec({ kind, ...req.body?.plan });
    const sections = normalizeWords(req.body?.sections, plan);
    if (!sections.length) return fail(res, 400, "Pass the sections and their words.");
    if (!req.userAI && !sections.every((item) => ticketAllows(secret, req.body?.ticket, req.session.id, item.id))) return fail(res, 403, "This build has expired. Start the change again.", "NO_TICKET");
    const change = text(req.body?.change, 600);
    const size = sections.reduce((sum, { words }) => sum + words.join("").length + words.length * 8, 0);
    const maxTokens = roomy(req) ? 9000 : Math.min(3200, 900 + Math.ceil(size / 2));
    const brief = normalizeAnyBrief(req.body?.brief, kind);
    const facts = briefFacts(brief);
    res.json({ words: normalizeFill(await askJson(fillMessages({ kind, facts, plan, sections, change }), req, maxTokens, "low", true), sections, { change, plan, phone: brief.phone, email: brief.email }) });
  }));

  // One section (or app screen) of code. Paid for by the plan or edit that issued the ticket.
  app.post("/studio/section", signedIn, studioUser, route(async (req, res) => {
    const kind = htmlKind(req, res);
    if (!kind) return;
    const project = normalizeHtmlSpec({ kind, ...req.body?.plan });
    const section = project.sections.find((item) => item.id === req.body?.section?.id);
    if (!section) return fail(res, 400, "That section is not in the plan.");
    if (!req.userAI && !ticketAllows(secret, req.body?.ticket, req.session.id, section.id)) return fail(res, 403, "This build has expired. Start the change again.", "NO_TICKET");
    const brief = normalizeAnyBrief(req.body?.brief, kind);
    const code = typeof req.body?.code === "string" ? req.body.code.slice(0, 16_000) : "";
    const change = typeof req.body?.change === "string" ? req.body.change.slice(0, 600) : "";
    // The shared free key has 8k tokens a minute: thinking there would crowd out the code.
    const reply = await ai.chat(sectionMessages({ kind, facts: briefFacts(brief), plan: project, section, code: change && code, change }),
      { user: req.userAI, whole: true, ...(roomy(req) ? { maxTokens: 9000, reasoning: "medium" } : { maxTokens: 4500 }) }); // whole: cut-off code never runs
    res.json({ section: { ...section, ...cleanSection(reply) } });
  }));

  // A change request: the AI says which sections to rewrite, add or remove; the client
  // then rewrites each through /studio/section with the ticket this returns.
  app.post("/studio/route", signedIn, studioUser, withCredits, route(async (req, res) => {
    const instruction = text(req.body?.instruction, 600);
    if (!instruction || req.body?.spec?.format !== "html") return fail(res, 400, "Describe the change you want.");
    const spec = normalizeHtmlSpec(req.body.spec);
    const plan = normalizeRoute(spec.kind, spec, await askJson(routeMessages({ kind: spec.kind, plan: spec, instruction }), req, 1200));
    const ids = [...plan.change.map((item) => item.id), ...plan.add.map((item) => item.id)];
    res.json({ route: plan, ticket: issueTicket(secret, req.session.id, ids), credits: await spend(req) });
  }));

  // ---- Saved sites (Authix user data, one record per site) ----

  // kind, accent and headline let the dashboard draw a thumbnail without loading every spec.
  const summary = ({ id, name, updatedAt, spec }) => {
    const kind = kindOf(spec);
    const headline = spec?.format === "html" ? spec.summary : kind === "app" ? spec?.app?.tagline : kind === "architecture" ? spec?.system?.summary : spec?.hero?.headline;
    return { id, name, updatedAt, kind, studio: kind !== "app" ? "site" : spec?.studio === "web" ? "web" : "app", accent: spec?.style?.color || spec?.style?.accent || null, headline: headline || null };
  };

  app.get("/studio/sites", signedIn, route(async (req, res) => {
    const { data = [] } = await authix.getUserData({ userId: req.session.id, category: SITES, limit: MAX_SITES });
    res.json({ sites: data.map(summary) });
  }));

  app.get("/studio/sites/:id", signedIn, route(async (req, res) => {
    const { data } = await authix.getSingleUserData({ userId: req.session.id, dataId: req.params.id });
    if (!data || data.dataCategory !== SITES) return fail(res, 404, "No such site.");
    res.json({ site: { id: data.id, name: data.name, updatedAt: data.updatedAt, spec: normalizeAny(data.spec) } });
  }));

  app.post("/studio/sites", signedIn, route(async (req, res) => {
    const name = text(req.body?.name, 80);
    if (!name || !req.body?.spec) return fail(res, 400, "Pass a name and the site.");
    const { data: existing = [] } = await authix.getUserData({ userId: req.session.id, category: SITES, limit: MAX_SITES });
    if (existing.length >= MAX_SITES) return fail(res, 409, `You can keep up to ${MAX_SITES} sites. Delete one first.`);
    const { data } = await authix.addUserData({ userId: req.session.id, dataCategory: SITES, data: { name, spec: normalizeAny(req.body.spec) } });
    res.status(201).json({ site: summary(data) });
  }));

  app.put("/studio/sites/:id", signedIn, route(async (req, res) => {
    const name = text(req.body?.name, 80);
    if (!name || !req.body?.spec) return fail(res, 400, "Pass a name and the site.");
    const { data: current } = await authix.getSingleUserData({ userId: req.session.id, dataId: req.params.id });
    if (!current || current.dataCategory !== SITES) return fail(res, 404, "No such site.");
    const { data } = await authix.updateUserData({ userId: req.session.id, dataId: req.params.id, data: { name, spec: normalizeAny(req.body.spec) } });
    res.json({ site: summary(data) });
  }));

  app.delete("/studio/sites/:id", signedIn, route(async (req, res) => {
    const { data: current } = await authix.getSingleUserData({ userId: req.session.id, dataId: req.params.id });
    if (!current || current.dataCategory !== SITES) return fail(res, 404, "No such site.");
    await authix.deleteUserData({ userId: req.session.id, dataId: req.params.id });
    res.json({ ok: true });
  }));
}
