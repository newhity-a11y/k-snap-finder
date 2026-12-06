typescript
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { imageBase64, mimeType, showHint, customPromptExtra } = await req.json();

    if (!imageBase64) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is missing in server' }, { status: 500 });
    }

    const systemPrompt = `
You are an expert K-Culture, K-Fashion, K-Beauty, and K-Food visual analyst.
Analyze the uploaded image (K-Drama/Variety screenshot, idol vlog, mirror-flipped selfie, or screen photo with moiré noise) and extract identifiable items in strict JSON format.

[CRITICAL RULES]
1. Mirror-Flip & Subtitles: Mentally un-flip reversed Korean/English text on packages/logos and ignore broadcast subtitles.
2. Top-to-Bottom Scan: Scan thoroughly from head (hats/hairpins) -> ears/neck (jewelry) -> top/bottom/outerwear -> bags -> shoes -> cosmetics -> food/snacks/drinks.
3. Uncertainty & Style Dupe Rule (VERY IMPORTANT): If an item is plain/unbranded, blurry, a bespoke K-pop stage costume, or you are not 100% sure of the exact brand, NEVER guess a fake brand. Set "is_uncertain_dupe": true and provide accurate descriptive style keywords instead.
4. Global Retail Keywords: Format "search_keyword_en" for Amazon, Olive Young Global, and YesStyle (e.g., "romand" not "rom&nd", "Turtle Chips" not "Kkobuk Chip", "Cup" not "Keun-cup"). Strip '#' and '&'.
5. Empty Categories: Return [] if nothing is visible for that category. Never hallucinate.
${showHint ? `6. User Context Hint: The user noted this scene is from "${showHint}". Use this context to improve accuracy.` : ''}
${customPromptExtra ? `7. Admin Custom Instruction: ${customPromptExtra}` : ''}

[STRICT JSON OUTPUT SCHEMA]
{
  "scene_summary_en": "string",
  "scene_summary_ko": "string",
  "items": [
    {
      "category": "FOOD | BEAUTY | FASHION | ACCESSORY",
      "name_en": "string (Brand + Product/Style name in English)",
      "name_ko": "string (브랜드 + 제품/스타일명 한국어)",
      "detail_en": "string (Color, texture, shade, or flavor details)",
      "detail_ko": "string (색상, 제형, 호수, 맛 등 상세 설명)",
      "is_uncertain_dupe": boolean,
      "search_keyword_en": "string (Clean global store search query)"
    }
  ]
}
`;

    const response = await fetch(
      `https://googleapis.com{apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [
            {
              parts: [
                { text: 'Analyze this capture and extract all K-Food, K-Beauty, Fashion, and Accessories.' },
                { inlineData: { mimeType: mimeType || 'image/jpeg', data: imageBase64 } },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
          },
        }),
      }
    );

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return NextResponse.json({ error: 'AI failed to return valid analysis' }, { status: 500 });
    }

    const parsed = JSON.parse(rawText);
    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Analyze Error:', error);
    return NextResponse.json({ error: 'Failed to analyze image' }, { status: 500 });
  }
}
