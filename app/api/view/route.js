import { NextResponse } from "next/server";
import { supabase } from "../../../lib/supabase";

export async function POST(request) {
  if (!supabase) {
    return NextResponse.json({ error: "Analytics are temporarily unavailable" }, { status: 503 });
  }

  try {
    const body = await request.json();
    const articleId = body?.articleId;

    if (!articleId) {
      return NextResponse.json({ error: "Missing articleId" }, { status: 400 });
    }

    const userAgent = request.headers.get("user-agent") || "";
    const visitorId = body?.visitorId || request.headers.get("x-visitor-id") || "anonymous";
    const referrer = body?.referrer || request.headers.get("referer") || request.headers.get("referrer") || null;
    const country = request.headers.get("x-country") || request.headers.get("x-vercel-ip-country") || request.headers.get("x-nf-country") || "Unknown";
    const city = request.headers.get("x-vercel-ip-city") || request.headers.get("x-nf-city") || "Unknown";

    let deviceType = /ipad|tablet/i.test(userAgent) ? "tablet" : (/mobile|android|iphone|ipod/i.test(userAgent) ? "mobile" : "desktop");
    let browser = /edg/i.test(userAgent) ? "Edge" : (/chrome/i.test(userAgent) ? "Chrome" : (/firefox/i.test(userAgent) ? "Firefox" : (/safari/i.test(userAgent) ? "Safari" : (/opera|opr/i.test(userAgent) ? "Opera" : "Unknown"))));
    let operatingSystem = /windows/i.test(userAgent) ? "Windows" : (/android/i.test(userAgent) ? "Android" : (/iphone|ipad|ipod/i.test(userAgent) ? "iOS" : (/mac os/i.test(userAgent) ? "macOS" : (/linux/i.test(userAgent) ? "Linux" : "Unknown"))));

    const { error } = await supabase.from("article_views").insert({
      article_id: articleId,
      visitor_id: visitorId,
      device_type: deviceType,
      browser,
      operating_system: operatingSystem,
      country,
      city,
      referrer,
      user_agent: userAgent,
    });

    if (error) {
      console.error("Article view insert error:", error);
      return NextResponse.json({ error: "Unable to record article view" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Article view API error:", error);
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
