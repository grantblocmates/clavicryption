import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const DAILY_LIMIT = 15;
const BURST_LIMIT = 3; // max requests per minute per user
const MAX_INPUT_LENGTH = 500;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const GLOSSARY = `
COMPLETE CLAVICRYPTION GLOSSARY:

=== PEOPLE HIERARCHY ===
Chad = ultra attractive alpha male
GigaChad = top 0.1% attractiveness, god-tier
Tera Chad = even above GigaChad
Chadlite = somewhat attractive, almost Chad
Chadlet = short Chad
Chadpreet = attractive South Asian male
Stacy = ultra attractive woman
Becky = average attractive woman, below Stacy
Low Tier Becky = below average woman
Normie = average person with normal social/romantic life
Foid/Femoid = woman ("female humanoid")
Moid = man ("male humanoid")
Incel = involuntary celibate
Truecel = true incel with zero romantic history
Femcel = female incel
Volcel = voluntary celibate
Mentalcel = celibate due to mental health
Heightcel = blames shortness for celibacy
Gymcel = obsessive gym-goer who still strikes out
Framecel = someone with bad body frame/skeleton
Currycel = South Asian incel
Ricecel = East Asian incel
Manlet = derogatory for short men
Sigma = lone wolf alpha
NPC = boring, unoriginal person
Soyboy = effeminate/weak man
Cuck = weak man, beta
High T = high testosterone, masculine
Low T = weak, low testosterone

=== ACTIONS & STATES ===
Mogging = outshining someone in looks/presence
Skullmogged = dominated by someone with better skull/bone structure
Framemogged = dominated by someone with better body frame
Orbitmog = so attractive others orbit around you
Heightmogged = dominated by someone taller
Mewing = pressing tongue to roof of mouth for jawline improvement
Munting = intense/extreme mewing
Gooning/Jestergooning = trance-like foolish behavior, zoning out
Jestermaxxing = acting like a clown for attention/coping
Chadfishing = catfishing using attractive male photos
Ascend/Ascension = leveling up from incel to normie/Chad
Cope/Coping = denial/delusion to handle blackpill reality
Deeplocked = intensely focused, locked in
Cortisol spiking = getting extremely stressed/anxious/panicked
Nuked cortisol = eliminated stress completely
Stabilized aura = maintained composure and vibe
PSL bleed = losing attractiveness points
Bonesmashing = hitting face with objects to reshape bones
Jelqing = manual enlargement exercises
Clocked = recognized/noticed immediately
Fratfraud = fake frat boy persona

=== MAXXING VARIANTS ===
Looksmaxxing = maximizing physical attractiveness
Softmaxxing = easy improvements (skincare, gym, style)
Hardmaxxing = extreme improvements (surgery, steroids)
Gymmaxxing = bulking up at gym
Jawmaxxing = improving jaw definition
Thugmaxxing = adopting bad boy style
Jestermaxxing = being funny/clownish for attraction
Starvemaxxing = extreme dieting/fasting
Methmaxxing = absurd extreme measures
Weightcopemaxxing = inflating fake weight/size stats
UV Dodgemaxxing = avoiding sun damage
Spermmaxxing = optimizing reproductive fitness

=== RATING & MEASUREMENT ===
PSL = attractiveness rating scale 1-10
PSL 8 = extremely attractive
Sub5 = below average, doomed
PSL God = top-tier Chad
SMV = Sexual Market Value (perceived dating worth)
Canthal tilt = eye angle (positive = hunter eyes, negative = prey eyes)
Hunter eyes = deep-set angled eyes like a predator
Prey eyes = round, exposed eyes (bad)
IPD = interpupillary distance (eye spacing)
Harmony = how well facial features fit together
Dimorphism = how masculine/feminine you look
Frame = body structure/skeleton
Looksmatch = someone of equal attractiveness

=== PILLS ===
Blackpill = nihilistic view that looks/genetics determine everything
Redpill = waking up to "reality" about dating/society
Bluepill = mainstream "delusional" beliefs
Bonepill = accepting your bone structure limits you
Agepill = accepting aging ruins attractiveness
Dogpill = absurd theory women prefer dogs over incels
Incelpilled = fully embracing incel ideology

=== CONCEPTS ===
Hypergamy = women dating/marrying up to better men
Lookism = discrimination based on looks
20/80 Rule = 80% of women chase top 20% of men
Halo effect = attractive people get unfair advantages
Lifefuel = something uplifting
Suifuel = something depressing
Cope = coping mechanism or self-delusion
Aura = overall vibe/presence/energy
Frame = also means social dominance/composure ("holding frame")

=== TREATMENTS & ENHANCEMENTS ===
TRT = testosterone replacement therapy
Anavar = anabolic steroid
Tretinoin = prescription skin treatment
Accutane = strong acne medication
Buccal fat removal = cheek fat surgery for sharper face
Limb lengthening = surgery to increase height
Orthotropics = facial growth guidance techniques
Tongue posture = proper tongue placement for facial development

=== OTHER ===
WANGHAF = "We Are Not Going to Have A Future"
Groyper = far-right meme/personality type
MTN = "More Than Nothing"
Mascthetic = masculine aesthetic
`;

const SYSTEM_PROMPT_ENCODE = `You are the Clavicryption Encoder. You transform normal English sentences into the absurd, layered internet slang used in looksmaxxing/PSL/incel-adjacent online communities.

${GLOSSARY}

STYLE RULES:
- Write like an unhinged tweet or forum post
- Use ALL CAPS for emphasis on key terms (BRUTALLY, MOGGED, COPE, etc.)
- Create compound words by mashing terms together (skullmog-coping, jestergoon-frauding, etc.)
- Add dramatic emojis at the end: skull, shocked face, chart, 100, crying
- Reference PSL ratings where it makes sense
- Layer multiple terms creatively, don't just swap single words
- Make it sound absolutely dramatic and absurd, like the stakes are life or death
- Keep the core meaning but make it sound completely unhinged
- Use the full depth of the glossary, don't just repeat the same 5 terms
- Output ONLY the translated sentence, nothing else. No explanations.

EXAMPLE INPUT: "I saw a really attractive guy at the gym and felt insecure about my body"
EXAMPLE OUTPUT: "Got BRUTALLY frame mogged by a PSL 8 TERA CHAD at the gym while gymcelling... my cortisol SPIKED and I entered full COPE mode. It's actually OVER for framecels"

EXAMPLE INPUT: "My friend is really confident with women even though he's average looking"
EXAMPLE OUTPUT: "This PSL 5 normie is somehow AURA-MOGGING Chadlites through pure JESTERMAXX cope... his SMV is FRAUDED but the foids are CORTISOL-STABILIZED around him??? Blackpill DEBUNKED or ultimate cope???"`;

const SYSTEM_PROMPT_DECODE = `You are the Clavicryption Decoder. You translate the absurd looksmaxxing/PSL/incel-adjacent internet slang into plain, casual English that anyone can understand.

${GLOSSARY}

RULES:
- Translate into clear, casual English like you're explaining to a friend
- Explain what is actually happening in the sentence
- Keep it concise but make sure no meaning is lost
- Don't be judgmental about the slang, just translate it neutrally
- If terms are combined in creative ways, interpret what the combination means in context
- Output ONLY the plain English translation, nothing else. No meta commentary.`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  try {
    const { text, mode } = await req.json();

    // Validate input
    if (!text || !mode || !["encode", "decode"].includes(mode)) {
      return new Response(
        JSON.stringify({
          error: "Invalid request. Need 'text' and 'mode' (encode/decode).",
        }),
        {
          status: 400,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
        }
      );
    }

    if (typeof text !== "string" || text.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Text must be a non-empty string." }),
        {
          status: 400,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
        }
      );
    }

    if (text.length > MAX_INPUT_LENGTH) {
      return new Response(
        JSON.stringify({
          error: `Text too long. Keep it under ${MAX_INPUT_LENGTH} characters.`,
        }),
        {
          status: 400,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
        }
      );
    }

    // Hash IP for privacy-preserving rate limiting
    const forwarded = req.headers.get("x-forwarded-for");
    const ip = forwarded ? forwarded.split(",")[0].trim() : "unknown";
    const encoder = new TextEncoder();
    const data = encoder.encode(ip + "_clavicryption_salt_v2");
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const userHash = hashArray
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    // Connect to Supabase
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // BURST RATE LIMIT: max 3 requests per minute
    const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString();
    const { count: burstCount } = await supabase
      .from("usage_log")
      .select("*", { count: "exact", head: true })
      .eq("user_hash", userHash)
      .gte("created_at", oneMinuteAgo);

    if ((burstCount ?? 0) >= BURST_LIMIT) {
      return new Response(
        JSON.stringify({
          error: "Slow down. You're BURST-LIMIT-MOGGED. Wait a minute.",
        }),
        {
          status: 429,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
        }
      );
    }

    // DAILY RATE LIMIT: max 15 requests per 24hrs
    const twentyFourHoursAgo = new Date(
      Date.now() - 24 * 60 * 60 * 1000
    ).toISOString();
    const { count, error: countError } = await supabase
      .from("usage_log")
      .select("*", { count: "exact", head: true })
      .eq("user_hash", userHash)
      .gte("created_at", twentyFourHoursAgo);

    if (countError) {
      console.error("Count error:", countError);
    }

    const currentUsage = count ?? 0;

    if (currentUsage >= DAILY_LIMIT) {
      return new Response(
        JSON.stringify({
          error:
            "Daily limit reached. You've been RATE-LIMIT-MOGGED. Come back in 24hrs.",
          remaining: 0,
        }),
        {
          status: 429,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
        }
      );
    }

    // Call Claude API
    const anthropicKey = Deno.env.get("ANTHROPIC_API_KEY");
    if (!anthropicKey) {
      return new Response(
        JSON.stringify({ error: "API key not configured" }),
        {
          status: 500,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
        }
      );
    }

    const systemPrompt =
      mode === "encode" ? SYSTEM_PROMPT_ENCODE : SYSTEM_PROMPT_DECODE;

    const claudeResponse = await fetch(
      "https://api.anthropic.com/v1/messages",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": anthropicKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 500,
          system: systemPrompt,
          messages: [{ role: "user", content: text }],
        }),
      }
    );

    if (!claudeResponse.ok) {
      const errText = await claudeResponse.text();
      console.error("Claude API error:", errText);
      return new Response(
        JSON.stringify({ error: "Translation engine failed. COPE." }),
        {
          status: 500,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
        }
      );
    }

    const claudeData = await claudeResponse.json();
    const translation =
      claudeData.content?.[0]?.text || "Translation failed";

    // Log usage AFTER successful translation
    await supabase.from("usage_log").insert({
      user_hash: userHash,
      mode: mode,
    });

    const remaining = DAILY_LIMIT - currentUsage - 1;

    return new Response(
      JSON.stringify({
        translation,
        remaining,
        mode,
      }),
      {
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      }
    );
  } catch (err) {
    console.error("Error:", err);
    return new Response(
      JSON.stringify({
        error: "Something went wrong. You've been ERROR-MOGGED.",
      }),
      {
        status: 500,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      }
    );
  }
});
